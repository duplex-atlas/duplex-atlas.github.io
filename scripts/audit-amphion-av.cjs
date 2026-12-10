"use strict";

// Recompute diagnostic projections from the published source rows.
const assert = require("node:assert/strict");
require("../atlas-data.js");
require("../atlas-conditions.js");
require("../atlas-transfer.js");

const data = globalThis.DUPLEX_ATLAS;
const runs = new Map(data.runs.map(run => [run.id, run]));
const turn = runs.get("amphion-fdb1");
const overlap = runs.get("amphion-fdb15");
const target = runs.get("avduplex-main");
const candidate = "amphionLive9b";
const anchors = ["gander", "mini"];

function measured(run, model, metric) {
  return run.rows.find(row => row.model === model)?.values[run.metrics.indexOf(metric)] ?? null;
}

for (const run of [turn, overlap]) {
  const shared = run.rows.map(row => row.model).filter(id => target.rows.some(row => row.model === id));
  assert.deepEqual(shared.sort(), anchors, "Review the exact versions when the shared model set changes.");
}

const comparisons = [
  [turn, "amphSyntheticPause", "avPauseBir", "Synthetic pause takeover → hesitation barge-in"],
  [turn, "amphCandorPause", "avPauseBir", "Natural pause takeover → hesitation barge-in (sensitivity)"],
  [turn, "amphTimelyTake", "avTurnTtr", "Completed turn → response to a normal turn"],
  [overlap, "interrupt", "avAudioNqrr", "Respond to a new intent → answer a second question"],
  [overlap, "f15BcRespond", "avBcSrr", "Answer an acknowledgment → spurious reply"]
];

function evaluate([run, sourceMetric, targetMetric, label]) {
  const source = {runId: run.id, metricId: sourceMetric, datasetId: run.id};
  const destination = {runId: target.id, metricId: targetMetric, datasetId: target.id};
  const pairs = anchors.map(id => ({
    id, source: measured(run, id, sourceMetric), target: measured(target, id, targetMetric),
    sourceConfig: atlasConditions.configFor(run, id, sourceMetric),
    targetConfig: atlasConditions.configFor(target, id, targetMetric)
  }));
  const fits = ["mean-offset", "local-median"].map(estimator => {
    const spec = {
      id: sourceMetric + "-" + targetMetric, estimator, source, target: destination,
      anchorIds: anchors, eligibleIds: [candidate]
    };
    const {diagnostics: [diagnostic], rows} = buildAtlasTransfers(data, [spec]);
    const v = diagnostic.validation;
    return {
      estimator, value: rows[0]?.value ?? null,
      withheld: diagnostic.reason || (rows.length ? null : "candidate support or output bounds"),
      modelHoldout: v && {folds: v.folds.length, mae: v.mae, copy: v.identityMae, mean: v.baselineMae},
      providerHoldout: v && {
        folds: v.familyFolds.length, mae: v.familyMae, copy: v.familyIdentityMae, mean: v.familyBaselineMae
      }
    };
  });
  const values = pairs.map(pair => pair.source);
  return {label, sourceMetric, targetMetric, sourceValue: measured(run, candidate, sourceMetric),
    range: [Math.min(...values), Math.max(...values)], pairs, fits};
}

const results = comparisons.map(evaluate);
for (const [result, expected] of [[results[0], 60.7], [results[1], 78.1]]) {
  assert.ok(Math.abs(result.fits[0].value - expected) < 1e-8, result.label);
}
assert.ok(results.slice(2).every(result => result.fits.every(fit => fit.value === null)));

const background = [...anchors, candidate].map(id => ({
  id, source: measured(overlap, id, "f15BgRespond"), target: measured(target, id, "avBgSrr")
}));
const notes = [
  "Both reports identify Gander and MiniCPM-o 4.5 by name. Matching hashes, inference precision and runtime workloads are unconfirmed.",
  "The 83 audiovisual hesitation trials measure premature speech. Estimating an audio-only run assumes removing video has no effect. Both anchors come from one target report, with no audio-only controls.",
  "Semantic continuation after a distracting voice, cutting short an answer, giving a spurious reply and stop latency are distinct outcomes. The side-talk behavior has no corresponding target in this report.",
  "The source tables and leaderboard retain their measured values. These diagnostics can be reproduced without registering a transfer."
];
console.log(JSON.stringify({revision: data.revision, candidate, results, background, notes}, null, 2));
