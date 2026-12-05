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

// Fixed conditions per behavior. Equivalent native routes compete for a single condition.
const testsPerBehavior = {
  interrupt: {newRequest: 1, selectiveYield: 1},
  continuation: {acknowledgment: 1, sideTalk: 1, backgroundSpeech: 1},
  turn: {replyWindow: 1, naturalPause: 1, naturalEnding: 1, scriptedPause: 1, groupStart: 1},
  dialogue: {grounding: 1, spokenResult: 1},
  tools: {strictCalls: 1, multiTool: 1, changedRequest: 1, endToEndTask: 1},
  control: {instructedSilence: 2, proactiveStart: 1, listenerFeedback: 1},
};

function auditRow(row, basis) {
  const label = `${basis}/${row.id}`;
  const sourceKeys = new Set(), sourceFamilies = new Set();
  let measured = 0, estimated = 0, axesUsed = 0, measuredAxes = 0;
  let measuredWeight = 0, estimatedWeight = 0, measuredPerformance = 0, estimatedPerformance = 0;
  for (const [id, counts] of Object.entries(testsPerBehavior)) {
    const axis = row.abilities[id];
    const numBehaviors = Object.keys(counts).length;
    const behaviorWeight = 1 / (6 * numBehaviors);
    assert.deepEqual(axis.scenarios.map(s => s.id), Object.keys(counts), label);
    const evidenceKeys = new Set();
    for (const witness of axis.measuredEvidence) {
      const run = runs.get(witness.runId);
      assert.ok(run && data.sources[run.citation]?.url, `${label} lacks public endorsement source`);
      assert.equal(ranking.endorsementAxes.get(run.family + "/" + witness.metricId), id, label);
      const key = JSON.stringify([witness.runId, witness.metricId]);
      assert.ok(!evidenceKeys.has(key), `${label} repeats endorsement ${key}`);
      evidenceKeys.add(key);
      close(witness.raw, observed(row.id, witness.runId, witness.metricId), label);
      sourceFamilies.add(run.family);
    }
    const credited = evidenceKeys.size > 0;
    const axisCredit = credited ? 10 / 6 : 0;
    if (credited) measuredAxes++;
    close(axis.coverageCredit, axisCredit, label);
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
        if (input.kind === "observed") {
          measured++;
          measuredWeight += weight;
          measuredPerformance += performance;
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
        close(input.coveragePoints, 0, label);
        close(input.performancePoints, performance, label);
        close(input.contribution, performance, label);
        points += performance;
      }
      close(scenario.score, points / (0.9 * behaviorWeight), label);
      axisPoints += points;
    }
    assert.equal(axis.coveredScenarios, used, label);
    close(axis.performancePoints, axisPoints, label);
    if (used || credited) {
      axesUsed++;
      close(axis.score, 6 * (axisPoints + axisCredit), label);
    } else {
      assert.equal(axis.score, null, label);
    }
  }
  assert.equal(row.axisCount, axesUsed, label);
  assert.equal(row.measuredAxisCount, measuredAxes, label);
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
  const coverageCredit = 10 * measuredAxes / 6;
  close(row.coverageCredit, coverageCredit, label);
  if (!axesUsed || row.configurationConflict) {
    assert.equal(row.tier, "unscored", label);
    assert.equal(row.score, null, label);
    assert.equal(row.rank, null, label);
    assert.equal(row.fullCoverageRange, null, label);
    return;
  }
  assert.equal(row.tier, "composite", label);
  const total = measuredPerformance + estimatedPerformance + coverageCredit;
  close(row.score, total, label);
  close(row.fullCoverageRange[0], total, label);
  close(row.fullCoverageRange[1], Math.min(100, total + 90 * unknownWeight + 10 - coverageCredit), label);
}

// Use one published run at a time so later independent measurements cannot fill the same slot.
function isolatedRow(modelId, runId, values) {
  const copy = structuredClone(data);
  const run = copy.runs.find(r => r.id === runId);
  const model = run.rows.find(r => r.model === modelId);
  model.values = run.metrics.map(metric => values[metric] ?? null);
  copy.runs = [run];
  copy.transferSpecs = [];
  // Retain the verified original FDB partition even though this fixture contains a single run.
  const subsetOnly = {rows: [], byModel: new Map(), fdbSingleStepShare: estimates.fdbSingleStepShare};
  return globalThis.buildAtlasRanking(copy, subsetOnly).atlasBoard("measured").find(r => r.id === modelId);
}

function auditEndorsements() {
  const first = isolatedRow("mini", "act", {initN: 0});
  close(first.score, 10 / 6, "first direct zero");
  close(first.measuredPerformance, 0, "zero-success performance");
  assert.equal(first.measuredAxisCount, 1);
  assert.equal(isolatedRow("mini", "act", {}).score, null);

  // A second direct test of the same ability improves the evidence without repeating the credit.
  const silent = observed("mini", "act", "silentP");
  const once = isolatedRow("mini", "act", {silentP: silent});
  const twice = isolatedRow("mini", "act", {silentP: silent, initN: 0});
  assert.equal(twice.abilities.control.measuredEvidence.length, 2);
  close(twice.score, once.score, "additional zero in an already tested ability");
  close(twice.coverageCredit, 10 / 6, "one credit for both tests");

  const englishOnly = isolatedRow("vita15", "act", {silentP: 100});
  assert.equal(englishOnly.inputs.length, 0, "English-only silence cannot fill the bilingual performance slot");
  close(englishOnly.coverageCredit, 10 / 6, "English-only silence establishes control");
  const contentAndTiming = isolatedRow("vita15", "act-content-timing", {actUserContent: 3, actUserLatency: 2});
  assert.equal(contentAndTiming.inputs.length, 0);
  close(contentAndTiming.score, 10 / 6, "native content establishes dialogue quality");
  assert.equal(contentAndTiming.abilities.dialogue.measuredEvidence[0].metricId, "actUserContent");

  const other = isolatedRow("qao30", "f15-qwen", {bc: 98, side: 82});
  const weak = isolatedRow("qao30", "f15-qwen", {bc: 98, side: 82, bg: 26});
  close(weak.coverageCredit, other.coverageCredit, "same continuation credit");
  close(weak.score - other.score, 0.9 * 26 / 18, "weak result adds performance");
  close(weak.measuredPerformance, 10.3, "98%, 82%, 26% fill all three continuation behaviors");

  const rawOnly = isolatedRow("grok3", "joi-tools", {joiPassSingle: 96.67});
  assert.equal(rawOnly.inputs.length, 0, "Joi single tool is outside the fixed performance grid");
  close(rawOnly.measuredWeight, 0, "raw-only evidence");
  close(rawOnly.score, 10 / 6, "raw-only tool result establishes the ability");
  assert.equal(rawOnly.abilities.tools.measuredEvidence[0].metricId, "joiPassSingle");

  const tau = isolatedRow("gem4", "tau", {tau: 79.6});
  assert.equal(tau.inputs.length, 1, "one native end-to-end performance result");
  assert.equal(tau.abilities.tools.measuredEvidence[0].metricId, "tau");
  assert.equal(tau.inputs[0].scenarioId, "endToEndTask");
  close(tau.measuredPerformance, 2.985, "79.6% earns its share of the 3.75 end-to-end task points");
  close(tau.coverageCredit, 10 / 6, "one task-execution credit");
  close(tau.score, 2.985 + 10 / 6, "Tau native task performance and ability credit");

  const easy = isolatedRow("rt15", "f3-difficulty", {f3EasyPass: 75});
  close(easy.measuredWeight, 0.36 / 24, "36 of 100 original FDB cases");
  close(easy.measuredPerformance, 0.9 * 75 * 0.36 / 24, "single-step performance scope");
  close(easy.coverageCredit, 10 / 6, "full task-execution credit from one direct subset");
  assert.equal(isolatedRow("qao30", "f15-qwen", {stop: 0.5}).score, null, "timing alone");

  const mixed = ranking.atlasBoard("mixed");
  for (const measured of ranking.atlasBoard("measured")) {
    const counterpart = mixed.find(r => r.id === measured.id);
    assert.equal(counterpart.measuredAxisCount, measured.measuredAxisCount, measured.id);
    close(counterpart.coverageCredit, measured.coverageCredit, measured.id);
    for (const axis of ranking.boardScoreAxes) {
      assert.deepEqual(counterpart.abilities[axis].measuredEvidence, measured.abilities[axis].measuredEvidence, measured.id);
    }
  }
}

function auditNativeRoutes() {
  const copy = structuredClone(data);
  const primary = copy.runs.find(run => run.id === "f15-orig");
  const secondary = copy.runs.find(run => run.id === "interaction-timing");
  copy.runs = [primary, secondary];
  copy.transferSpecs = [];
  for (const run of copy.runs) {
    run.rows = run.rows.filter(row => row.model === "freeze");
    run.rows[0].values.fill(null);
  }
  const set = (run, id, value) => { run.rows[0].values[run.metrics.indexOf(id)] = value; };
  const select = (mode = "measured", prediction) => globalThis.buildAtlasRanking(copy, prediction)
    .atlasBoard(mode).find(row => row.id === "freeze");
  for (const [metricId, otherMetric, weight] of [
    ["interrupt", "ibInterruptPass", 1 / 12], ["bc", "ibUserBcPass", 1 / 18]
  ]) {
    set(primary, metricId, 0);
    set(secondary, otherMetric, 95);
    const both = select();
    assert.equal(both.inputs.length, 1, "two reports fill one behavior");
    assert.equal(both.inputs[0].metricId, metricId, "registered primary wins even at zero");
    close(both.inputs[0].weight, weight, "full behavior share");
    close(both.measuredPerformance, 0, "zero remains visible");
    assert.equal(both.inputs[0].alternateRoutes[0].metricId, otherMetric);
    close(both.inputs[0].alternateRoutes[0].raw, 95, "secondary result stays inspectable");
    set(primary, metricId, null);
    const alternate = select();
    assert.equal(alternate.inputs[0].metricId, otherMetric, "secondary alone supplies the native result");
    close(alternate.measuredPerformance, 0.9 * 95 * weight, "no penalty for absent primary");
    close(alternate.coverageCredit, both.coverageCredit, "duplicate reports do not raise endorsement");
    const transfer = {id: "audit-only", value: 99, transfer: {
      source: {runId: secondary.id, metricId: otherMetric}, target: {runId: primary.id, metricId}
    }};
    const prediction = {rows: [transfer], byModel: new Map([["freeze", [transfer]]])};
    assert.equal(select("mixed", prediction).inputs[0].metricId, otherMetric, "direct secondary precedes estimated primary");
    set(secondary, otherMetric, null);
  }
  set(primary, "bc", 34);
  const repeat = structuredClone(primary);
  repeat.id = "audit-repeat";
  repeat.rows[0].values[repeat.metrics.indexOf("bc")] = 88;
  copy.runs.push(repeat);
  assert.equal(select().inputs.length, 0, "conflicting independent repeats do not yield a best-of result");
  repeat.rows[0].values[repeat.metrics.indexOf("bc")] = 34;
  repeat.rows[0].citedFromRun = primary.id;
  assert.equal(select().inputs.length, 1, "an explicitly attributed copy does not occupy another route");
  const pre = isolatedRow("mini", "act", {silentP: 100});
  const preAndIn = isolatedRow("mini", "act", {silentP: 100, silentI: 100});
  close(pre.measuredPerformance, 2.5, "pre-session silence is one of two distinct conditions");
  close(preAndIn.measuredPerformance, 5, "both distinct silence conditions fill the behavior");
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
    console.log(`Performance: ${fmt(row.measuredPerformance)} measured + ${fmt(row.estimatedPerformance)} estimated; ability credit: ${fmt(row.coverageCredit)} points (${row.measuredAxisCount}/6 directly evidenced)`);
    console.log(`Fixed performance-test weight: ${fmt(100 * row.measuredWeight)}% measured, ${fmt(100 * row.estimatedWeight)}% estimated, ${fmt(100 * row.unknownWeight)}% unknown`);
    console.log("Current total to perfect results on unknown tests and evidence for every remaining ability:", row.fullCoverageRange.map(fmt).join(" to "));
  }
  for (const axis of ranking.boardScoreAxes) {
    const ability = row.abilities[axis];
    console.log(`  ${axis} ${fmt(ability.score)} (${ability.coveredScenarios}/${ability.scenarios.length} behaviors)`);
    for (const witness of ability.measuredEvidence) console.log(`    direct ability evidence · ${witness.runId}/${witness.metricId} · raw ${witness.raw}`);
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
auditEndorsements();
console.log("Verified first direct zero, same-ability repeats, weak measurements, off-grid evidence and identical credit on both boards.");
auditNativeRoutes();
console.log("Verified native route precedence, held-out reports, estimates, conflicting repeats, silence conditions and end-to-end task points.");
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
