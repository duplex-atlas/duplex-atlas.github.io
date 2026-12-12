"use strict";

// Reproduce the AmphionLive v1 paper audit from Atlas's public observations.
// Usage: node scripts/audit-amphion-calibration.cjs [--json]
const assert = require("node:assert/strict");
for (const name of ["atlas-data", "atlas-conditions", "atlas-transfer"]) require("../" + name + ".js");
const data = globalThis.DUPLEX_ATLAS;
const historicalPanel = require("./amphion-diagnostics.cjs");
const runs = new Map(data.runs.map(run => [run.id, run]));
const candidate = "amphionLive9b";

// One named common version gets one vote. The same version on different
// protocols need not have identical precision or decoding settings.
const overlap = {mos:"f15-lychee", freeze:"f15-lychee", mini:"f15-venus", va:"f15-venus"};
const originalOverlap = {...overlap, mos:"f15-orig", freeze:"f15-orig"};
const pause = {mos:"f10-original", freeze:"f10-original", pers:"f10-personaplex-release", nem11:"f10-nemotron"};
const ending = {...pause, freeze:"f10-lychee", mos:"f10-lychee", mini:"f10-d2"};
const interaction = {freeze:"interaction-timing", pers:"interaction-timing"};
const comparisons = [
  ["interruption", "amphion-fdb15", "interrupt", "interrupt", overlap, originalOverlap],
  ["listener acknowledgment", "amphion-fdb15", "bc", "bc", {...overlap,nem11:"f15-nemotron"}, {...originalOverlap,nem11:"f15-nemotron"}],
  ["side conversation", "amphion-fdb15", "side", "side", originalOverlap],
  ["background speech", "amphion-fdb15", "bg", "bg", originalOverlap],
  ["recorded CANDOR pause", "amphion-fdb1", "amphCandorPause", "pauseCandorTOR", pause],
  ["completed CANDOR ending", "amphion-fdb1", "amphTimelyTake", "smoothTOR", ending, {...ending, mos:"f10-original",freeze:"f10-original"}],
  ["interruption / InteractionBench", "amphion-fdb15", "interrupt", "ibInterruptPass", interaction],
  ["acknowledgment / InteractionBench", "amphion-fdb15", "bc", "ibUserBcPass", interaction]
];
// The candidate's timely take does not define InteractionBench's precise
// post-word reply window. A generic takeover on a pause does not prove the
// model waited, then answered the completed utterance. No fit for either.

function specFor(sourceRun, sourceMetric, targetMetric, pairs, estimator) {
  const targetIds = [...new Set(Object.values(pairs))];
  const spec = {
    id:sourceMetric + "-" + targetMetric, estimator,
    source:{runId:sourceRun, metricId:sourceMetric, datasetId:sourceRun},
    target:{runIds:targetIds, metricId:targetMetric, datasetId:runs.get(targetIds[0]).family},
    anchorIds:Object.keys(pairs), eligibleIds:[candidate],
    anchorRuns:Object.fromEntries(Object.entries(pairs).map(([id,target]) => [id,{target}]))
  };
  assert.ok(targetIds.every(id => runs.get(id).family === spec.target.datasetId));
  return spec;
}

function studySensitivity(spec, anchors, sourceValue) {
  const reports = [...new Set(anchors.map(a => a.targetRunId))];
  return reports.map(report => {
    const retained = anchors.filter(a => a.targetRunId !== report);
    if (!retained.length) return {excluded:report, retained:0, supported:false};
    const pairs = Object.fromEntries(retained.map(a => [a.modelId, a.targetRunId]));
    const reduced = specFor(spec.source.runId, spec.source.metricId, spec.target.metricId, pairs, spec.estimator);
    const test = historicalPanel(data,reduced);
    const offset = retained.reduce((sum,a) => sum+a.offset,0)/retained.length;
    const supported = retained.some(a => a.source <= sourceValue) && retained.some(a => a.source >= sourceValue);
    // The ungated arithmetic is shown only for sensitivity of the mean,
    // separately from the pinned holdout and range checks.
    return {excluded:report, retained:retained.length, supported,
      ...(spec.estimator === "mean-offset" ? {ungatedMean:sourceValue+offset}:{}),
      historicalProjection:test.projected,reason:test.decision,current:test.current};
  });
}

function evaluate(label, sourceRun, sourceMetric, targetMetric, pairs, variant) {
  const sourceTable = runs.get(sourceRun);
  const sourceValue = sourceTable.rows.find(r => r.model === candidate).values[sourceTable.metrics.indexOf(sourceMetric)];
  return ["mean-offset","local-median"].map(estimator => {
    const spec = specFor(sourceRun, sourceMetric, targetMetric, pairs, estimator);
    const h=historicalPanel(data,spec);
    return {label,variant,estimator,sourceRun,sourceMetric,targetMetric,candidate,sourceValue,
      anchors:h.anchors,range:h.range,projected:h.projected,decision:h.decision,current:h.current,
      modelHoldout:h.model,providerHoldout:h.provider,lineageHoldout:h.lineage,targetStudyHoldout:h.study,
      studySensitivity:studySensitivity(spec,h.anchors,sourceValue)};
  });
}

const results = [];
for (const [label,rid,s,t,pairs,earlier] of comparisons) {
  results.push(...evaluate(label,rid,s,t,pairs,"reference"));
  if (earlier) results.push(...evaluate(label,rid,s,t,earlier,"earlier independent repeats"));
  // D2 does not identify a rerun for every comparison row. Remove the
  // only unique D2 observation to test its influence on the turn range.
  if (s === "amphTimelyTake") {
    const {mini, ...namedPrimary} = pairs;
    results.push(...evaluate(label,rid,s,t,namedPrimary,"omit D2 comparator"));
  }
  // Amphion names Moshi without pinning a checkpoint. It is independent of
  // the Moshika configuration in InteractionBench. Test the named-model
  // match without it as well as with it.
  if ("mos" in pairs) {
    const {mos, ...rest} = pairs;
    results.push(...evaluate(label,rid,s,t,rest,"omit unpinned Moshi"));
  }
}

// The two mean-offset diagnostics on the pinned v1 inputs are easy to
// invert accidentally: background is continuation, pause is takeover.
const expected = [
  ["background speech", 13, 33, 26, 40],
  ["recorded CANDOR pause", 39.8, 32.25, 11, 21]
];
for (const [label, source, projection, copyMae, reportMae] of expected) {
  const r = results.find(row => row.label === label && row.variant === "reference" && row.estimator === "mean-offset");
  assert.equal(r.sourceValue, source, label);
  const pairs = [[r.modelHoldout.copy,copyMae],[r.targetStudyHoldout.mae,reportMae]];
  assert.equal(r.current.rankEligible,false);
  assert.ok(Number.isFinite(r.projected),label);
  pairs.push([r.projected,projection]);
  for (const [actual, reference] of pairs) {
    assert.ok(Math.abs(actual-reference) < 1e-7, "Review changed public calibration for " + label);
  }
}

const notes = [
  "These historical arithmetic checks use the December 10 comparison pairs. The current field applies live deployment and validation rules. A repeated report never creates another anchor.",
  "Exclude copied values and distinct unpaired configurations: experimental PersonaPlex versus released PersonaPlex, Moshi versus Moshika, SeedDuplex 3.0 versus 1.2.6.1, and Qwen 3.1 Plus versus unsuffixed Realtime. GPT-Live-1 has no component target in its vendor FDB panel. InteractionBench specifies a GPT-5.5 backend that the Amphion overlap table does not establish. D2, the author leaderboard and Diffuplex reprints do not get additional votes.",
  "The FDB matched-panel preference in Atlas applies specifically to strict Pass@1 and spoken result quality. None of these six source-to-FDB behavior pairs uses either endpoint. Independent latest overlap readings can therefore be used for target sensitivity without importing another tool cohort.",
  "The report-specific classifiers and audio paths can change outcomes on the same recordings. Retain the additional shared-target-study holdout and candidate range alongside provider folds. Missing build and precision details remain assumptions. Fold averages with fewer predictions than anchors do not pass validation.",
  "A historical projection is on the target protocol only. Each native behavior keeps one performance slot. A source observation used directly and an estimate based on that observation cannot fill two slots. Seconds, an 80 ms decision interval, cut-ins and no-response rates are outside this calibration."
];

if (process.argv.includes("--json")) {
  console.log(JSON.stringify({revision:data.revision, notes, results},null,2));
} else {
  console.log("AmphionLive protocol calibration | Atlas " + data.revision);
  const fmt = value => value===null||value===undefined ? "—" : value.toFixed(2);
  for (const r of results.filter(r=>r.variant==="reference")) {
    console.log("\n" + r.label + " | " + r.estimator + " | " + r.anchors.length + " anchors | candidate " + r.sourceValue + "% | support " + r.range.join("–") + "%");
    for (const [kind,fold] of [["model",r.modelHoldout],["provider",r.providerHoldout],["lineage",r.lineageHoldout],["target report",r.targetStudyHoldout]]) {
      console.log("  "+kind+" holdout "+fold.n+"/"+r.anchors.length+"; MAE / source-copy / training-target mean: "+[fold.mae,fold.copy,fold.targetMean].map(fmt).join(" / "));
    }
    console.log("  "+r.decision+" · "+fmt(r.projected)+" · current exclusion "+r.current.reason);
  }
  console.log("\n--json includes each anchor, alternate target reports and leave-one-target-report sensitivity.");
  for (const note of notes) console.log(note);
}
