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

// Published definitions for the fixed board, including tests missing from every model.
const testsPerBehavior = {
  interrupt: {newRequest: 2, selectiveYield: 1},
  continuation: {acknowledgment: 2, sideTalk: 1, backgroundSpeech: 1},
  turn: {replyWindow: 1, naturalPause: 1, naturalEnding: 1, scriptedPause: 1, groupStart: 1},
  dialogue: {grounding: 1, spokenResult: 1},
  tools: {strictCalls: 1, multiTool: 1, changedRequest: 1},
  control: {instructedSilence: 2, proactiveStart: 1, listenerFeedback: 1},
};

function auditRow(row, basis) {
  const label = `${basis}/${row.id}`;
  const sourceKeys = new Set(), sourceFamilies = new Set();
  let measured = 0, estimated = 0, axesUsed = 0;
  let measuredWeight = 0, estimatedWeight = 0, measuredPerformance = 0, estimatedPerformance = 0;
  for (const [id, counts] of Object.entries(testsPerBehavior)) {
    const axis = row.abilities[id];
    const numBehaviors = Object.keys(counts).length;
    const behaviorWeight = 1 / (6 * numBehaviors);
    assert.deepEqual(axis.scenarios.map(s => s.id), Object.keys(counts), label);
    let used = 0, axisPoints = 0;
    for (const scenario of axis.scenarios) {
      const testCount = counts[scenario.id];
      assert.equal(scenario.testCount, testCount, label);
      assert.ok(scenario.inputs.length <= testCount, label);
      if (!scenario.inputs.length) {
        assert.equal(scenario.score, null, label);
        continue;
      }
      used++;
      let points = 0;
      for (const input of scenario.inputs) {
        const key = JSON.stringify([input.sourceRunId, input.sourceMetricId]);
        assert.ok(!sourceKeys.has(key), `${label} repeats source ${key}`);
        sourceKeys.add(key);
        sourceFamilies.add(runs.get(input.sourceRunId).family);
        const source = observed(row.id, input.sourceRunId, input.sourceMetricId);
        assert.ok(Number.isFinite(source), `${label} lacks source ${key}`);
        // Tables 2 and 4 of the original FDB v3 report uniquely determine 36 single-step cases out of 100.
        const scope = input.metricId === "f3EasyPass" ? 36 / 100 : 1;
        const weight = scope * behaviorWeight / testCount;
        const score = data.metrics[input.metricId].direction === "down" ? 100 - input.raw : input.raw;
        close(input.score, score, label);
        close(input.weight, weight, label);
        const performance = 0.9 * score * weight;
        let credit = 0;
        if (input.kind === "observed") {
          measured++;
          measuredWeight += weight;
          measuredPerformance += performance;
          credit = 10 * weight;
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
          estimatedWeight += weight;
          estimatedPerformance += performance;
        }
        close(input.coveragePoints, credit, label);
        close(input.performancePoints, performance, label);
        close(input.contribution, performance + credit, label);
        points += performance + credit;
      }
      close(scenario.score, points / behaviorWeight, label);
      axisPoints += points;
    }
    assert.equal(axis.coveredScenarios, used, label);
    if (used) {
      axesUsed++;
      close(axis.score, 6 * axisPoints, label);
    } else {
      assert.equal(axis.score, null, label);
    }
  }
  assert.equal(row.axisCount, axesUsed, label);
  assert.equal(row.observedCount, measured, label);
  assert.equal(row.estimatedCount, estimated, label);
  assert.deepEqual(new Set(row.sourceFamilies), sourceFamilies, label);
  close(row.measuredWeight, measuredWeight, label);
  close(row.estimatedWeight, estimatedWeight, label);
  const unknownWeight = 1 - measuredWeight - estimatedWeight;
  close(row.unknownWeight, unknownWeight, label);
  assert.ok(unknownWeight >= -1e-8, label);
  close(row.measuredPerformance, measuredPerformance, label);
  close(row.estimatedPerformance, estimatedPerformance, label);
  close(row.coverageCredit, 10 * measuredWeight, label);
  if (!axesUsed || row.configurationConflict) {
    assert.equal(row.tier, "unscored", label);
    assert.equal(row.score, null, label);
    assert.equal(row.rank, null, label);
    assert.equal(row.fullCoverageRange, null, label);
    return;
  }
  assert.equal(row.tier, "composite", label);
  const total = measuredPerformance + estimatedPerformance + 10 * measuredWeight;
  close(row.score, total, label);
  close(row.fullCoverageRange[0], total, label);
  close(row.fullCoverageRange[1], total + 100 * unknownWeight, label);
}

// Drop one known result while preserving every other input to the model.
function auditWithheldObservation(modelId, runId, metricId, raw, weight) {
  const copy = structuredClone(data);
  const run = copy.runs.find(r => r.id === runId);
  const model = run.rows.find(r => r.model === modelId);
  const index = run.metrics.indexOf(metricId);
  assert.ok(index >= 0, metricId);
  // Isolate this report from future repeat studies that could substitute another reading.
  copy.runs = [run];
  copy.transferSpecs = [];
  const rowWith = value => {
    model.values[index] = value;
    return globalThis.buildAtlasRanking(copy).atlasBoard("measured").find(r => r.id === modelId);
  };
  const published = rowWith(raw), withheld = rowWith(null);
  const label = `withheld/${modelId}/${metricId}`;
  close(published.measuredWeight - withheld.measuredWeight, weight, label);
  close(published.score - withheld.score, weight * (0.9 * raw + 10), label);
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
  if (row.fullCoverageRange) {
    console.log(`Performance: ${fmt(row.measuredPerformance)} measured + ${fmt(row.estimatedPerformance)} estimated; coverage credit: ${fmt(row.coverageCredit)} points`);
    console.log(`Fixed test weight: ${fmt(100 * row.measuredWeight)}% measured, ${fmt(100 * row.estimatedWeight)}% estimated, ${fmt(100 * row.unknownWeight)}% unknown`);
    console.log("Current total to perfect direct results on all remaining tests:", row.fullCoverageRange.map(fmt).join(" to "));
  }
  for (const axis of ranking.boardScoreAxes) {
    const ability = row.abilities[axis];
    console.log(`  ${axis} ${fmt(ability.score)} (${ability.coveredScenarios}/${ability.scenarios.length} behaviors)`);
    for (const item of ability.inputs) {
      const source = item.estimateId ? ` from ${item.sourceRunId}/${item.sourceMetricId} via ${item.estimateId}` : "";
      console.log(`    ${item.scenarioId} · ${item.runId}/${item.metricId} · ${item.kind}${source} · raw ${item.raw} · score ${fmt(item.score)} · weight ${(100 * item.weight).toFixed(2)}% · points ${item.contribution.toFixed(3)}`);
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
  auditRanks(rows.filter(row => row.tier === "composite"));
  if (args.length) explain(rows.find(row => row.id === args[0]), basis);
  console.log(`Verified ${rows.length} ${basis} board rows.`);
}
auditWithheldObservation("mini", "act", "initN", 0, 1/18);
auditWithheldObservation("qao30", "f15-qwen", "bg", 26, 1/18);
console.log("Verified withholding a measured zero or a weak result removes its fixed points.");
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
