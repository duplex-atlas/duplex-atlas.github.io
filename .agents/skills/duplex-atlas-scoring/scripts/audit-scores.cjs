"use strict";

// Inspect the same source selection as the site, then check its arithmetic from the selected inputs.
const assert = require("node:assert/strict");
const path = require("node:path");
const root = path.resolve(__dirname, "../../../..");
for (const file of ["atlas-data.js", "atlas-conditions.js", "atlas-transfer.js", "atlas-estimates.js", "atlas-ranking.js"]) {
  require(path.join(root, file));
}
const data = globalThis.DUPLEX_ATLAS;
const estimates = globalThis.buildAtlasEstimates(data);
const ranking = globalThis.buildAtlasRanking(data, estimates);
const runs = new Map(data.runs.map(run => [run.id, run]));
const mean = values => values.reduce((a, b) => a + b, 0) / values.length;
const fmt = value => Number.isFinite(value) ? value.toFixed(1) : "—";

function close(actual, expected, label) {
  assert.ok(Number.isFinite(actual) && Math.abs(actual - expected) < 1e-8,
    `${label}: got ${actual}, expected ${expected}`);
}

function observed(model, runId, metricId) {
  const run = runs.get(runId);
  return run?.rows.find(row => row.model === model)?.values[run.metrics.indexOf(metricId)];
}

function auditRow(row, basis) {
  const axes = ranking.boardScoreAxes.map(key => row.abilities[key]);
  const covered = axes.filter(axis => axis.scenarios.some(s => s.inputs.length));
  const scores = [], lows = [], highs = [], sourceKeys = new Set(), sourceFamilies = new Set();
  const label = `${basis}/${row.id}`;
  let measured = 0, estimated = 0;
  for (const axis of axes) {
    const used = axis.scenarios.filter(s => s.inputs.length);
    const behaviors = [];
    for (const scenario of axis.scenarios) {
      if (!scenario.inputs.length) {
        assert.equal(scenario.score, null, label);
        continue;
      }
      const readings = [];
      for (const input of scenario.inputs) {
        const key = JSON.stringify([input.sourceRunId, input.sourceMetricId]);
        assert.ok(!sourceKeys.has(key), `${label} repeats source ${key}`);
        sourceKeys.add(key);
        sourceFamilies.add(runs.get(input.sourceRunId).family);
        const source = observed(row.id, input.sourceRunId, input.sourceMetricId);
        assert.ok(Number.isFinite(source), `${label} lacks source ${key}`);
        if (input.kind === "observed") {
          measured++;
          close(input.raw, source, label);
        } else {
          assert.equal(input.kind, "estimated", label);
          assert.equal(basis, "mixed", label);
          const candidates = (estimates.byModel.get(row.id) || []).filter(e => e.id === input.estimateId &&
            e.transfer?.target.metricId === input.metricId && e.transfer.target.runId === input.runId);
          assert.equal(candidates.length, 1, label);
          close(candidates[0].transfer.sourceValue, source, label);
          close(input.raw, candidates[0].value, label);
          estimated++;
        }
        const score = data.metrics[input.metricId].direction === "down" ? 100 - input.raw : input.raw;
        close(input.score, score, label);
        readings.push(score);
        const weight = row.configurationConflict ? 0 : 1 / (covered.length * used.length * scenario.inputs.length);
        close(input.weight, weight, label);
      }
      const value = mean(readings);
      close(scenario.score, value, label);
      behaviors.push(value);
    }
    assert.equal(axis.coveredScenarios, behaviors.length, label);
    if (behaviors.length) {
      const value = mean(behaviors);
      close(axis.score, value, label);
      scores.push(value);
    } else {
      assert.equal(axis.score, null, label);
    }
    const sum = behaviors.reduce((a, b) => a + b, 0);
    const total = axis.scenarios.length;
    lows.push(sum / total);
    highs.push((sum + 100 * (total - behaviors.length)) / total);
  }
  assert.equal(row.axisCount, scores.length, label);
  assert.equal(row.observedCount, measured, label);
  assert.equal(row.estimatedCount, estimated, label);
  assert.deepEqual(new Set(row.sourceFamilies), sourceFamilies, label);
  if (!scores.length || row.configurationConflict) {
    assert.equal(row.tier, "unscored", label);
    assert.equal(row.score, null, label);
    assert.equal(row.rank, null, label);
    assert.equal(row.fullCoverageRange, null, label);
    return;
  }
  assert.equal(row.tier, scores.length >= 3 && sourceFamilies.size >= 2 ? "composite" : "partial", label);
  close(row.score, mean(scores), label);
  close(row.fullCoverageRange[0], mean(lows), label);
  close(row.fullCoverageRange[1], mean(highs), label);
}

function auditRanks(rows) {
  const expected = [...rows].sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
  let rank;
  expected.forEach((row, index) => {
    if (!index || fmt(row.score) !== fmt(expected[index - 1].score)) rank = index + 1;
    assert.equal(row.rank, rank, row.id);
    assert.equal(rows[index].id, row.id);
  });
}

function auditFdb() {
  for (const model of ranking.models) for (const panel of model.panels) {
    const get = metric => observed(model.id, panel.overlapRunId, metric);
    const overlap = runs.get(panel.overlapRunId)?.rows.find(row => row.model === model.id);
    const tool = runs.get(panel.toolRunId)?.rows.find(row => row.model === model.id);
    const interrupt = get("interrupt"), continuation = ["bc", "side", "bg"].map(get);
    const pass = observed(model.id, panel.toolRunId, "pass");
    if ([interrupt, ...continuation, pass].every(Number.isFinite) && (overlap.cohort || "") === (tool.cohort || "")) {
      close(panel.overall, mean([interrupt, mean(continuation), pass]), `FDB/${model.id}/${panel.report}`);
    } else {
      assert.equal(panel.overall, null, model.id);
    }
  }
  auditRanks(ranking.ranked());
  for (const report of ranking.reports) auditRanks(ranking.ranked("overall", report));
}

function explain(row, basis) {
  console.log(`\n${row.model.name} (${row.id}) · ${basis}: ${fmt(row.score)} · ${row.tier} · rank ${row.rank ?? "—"}`);
  console.log(`Sources: ${row.observedCount} observed, ${row.estimatedCount} estimated; tested protocols: ${row.sourceFamilies.join(", ") || "—"}`);
  if (row.configurationConflict) console.log("Conflicting reported configurations suppress the composite.");
  if (row.fullCoverageRange) console.log("Missing-behavior sensitivity:", row.fullCoverageRange.map(fmt).join(" to "));
  for (const axis of ranking.boardScoreAxes) {
    const ability = row.abilities[axis];
    console.log(`  ${axis} ${fmt(ability.score)} (${ability.coveredScenarios}/${ability.scenarios.length} behaviors)`);
    for (const item of ability.inputs) {
      const source = item.estimateId ? ` from ${item.sourceRunId}/${item.sourceMetricId} via ${item.estimateId}` : "";
      console.log(`    ${item.scenarioId} · ${item.runId}/${item.metricId} · ${item.kind}${source} · raw ${item.raw} · score ${fmt(item.score)} · weight ${(100 * item.weight).toFixed(2)}%`);
    }
  }
}

const args = process.argv.slice(2);
if (args.length > 1 || (args.length && !ranking.models.some(model => model.id === args[0]))) {
  console.error("Usage: node audit-scores.cjs [model-id]\nModel IDs:", ranking.models.map(m => m.id).join(", "));
  process.exit(2);
}
for (const basis of ["mixed", "measured"]) {
  const rows = ranking.atlasBoard(basis);
  assert.deepEqual(new Set(rows.map(row => row.id)), new Set(ranking.models.map(model => model.id)));
  assert.equal(rows.length, ranking.models.length);
  for (const row of rows) auditRow(row, basis);
  for (const tier of ["composite", "partial"]) auditRanks(rows.filter(row => row.tier === tier));
  if (args.length) explain(rows.find(row => row.id === args[0]), basis);
  console.log(`Verified ${rows.length} ${basis} board rows.`);
}
auditFdb();
if (args.length) {
  const item = ranking.ranked().find(entry => entry.id === args[0]);
  if (item) {
    const {overlapRunId, interrupt, tools, report} = item.panel;
    const rates = ["bc", "side", "bg"].map(key => observed(item.id, overlapRunId, key));
    console.log(`FDB three-part score: (${interrupt} + (${rates.join(" + ")}) / 3 + ${tools}) / 3 ≈ ${fmt(item.score)} · ${report} · rank ${item.rank}`);
  } else {
    console.log("FDB three-part score: —");
  }
}
console.log(`Verified FDB report panels and ranks for snapshot ${data.revision}.`);
