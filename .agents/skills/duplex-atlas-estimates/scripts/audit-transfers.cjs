"use strict";

const assert = require("node:assert/strict");
const path = require("node:path");
const root = path.resolve(__dirname, "../../../..");
for (const file of ["atlas-data.js", "atlas-conditions.js", "atlas-transfer.js"]) {
  require(path.join(root, file));
}

const data = globalThis.DUPLEX_ATLAS;
const specs = data.transferSpecs || [];
const args = process.argv.slice(2);
const usage = "Usage: node audit-transfers.cjs [spec-id]";
if (args.length === 1 && ["--help", "-h"].includes(args[0])) {
  console.log(usage);
  process.exit(0);
}
const [id] = args;
const selected = id === undefined ? specs : specs.filter(spec => spec.id === id);
if (args.length > 1 || (id !== undefined && !selected.length)) {
  console.error(`${usage}\nRegistered IDs: ${specs.map(spec => spec.id).join(", ")}`);
  process.exit(1);
}

const fmt = value => Number.isFinite(value) ? String(Number(value.toFixed(3))) : "unavailable";
const runs = new Map(data.runs.map(run => [run.id, run]));
const {rows, diagnostics} = globalThis.buildAtlasTransfers(data, selected);
console.log(`Atlas ${data.revision} | ${selected.length} transfer specification(s)`);

// A newly observed target, including zero, retires its prediction in the same
// configuration. Use a copy so the published data and other candidates are unchanged.
function auditMeasuredReplacement(prediction, spec) {
  const copy = structuredClone(data);
  const target = copy.runs.find(run => run.id === prediction.transfer.target.runId);
  const metricIndex = target.metrics.indexOf(prediction.transfer.target.metricId);
  assert.ok(metricIndex >= 0, spec.id);
  let row = target.rows.find(row => row.model === prediction.modelId);
  if (!row) {
    row = {model: prediction.modelId, values: Array(target.metrics.length).fill(null)};
    target.rows.push(row);
  }
  assert.ok(row.values[metricIndex] == null, "published target still missing before replacement");
  row.values[metricIndex] = 0;
  const replay = globalThis.buildAtlasTransfers(copy, [spec]);
  assert.ok(!replay.rows.some(result => result.modelId === prediction.modelId), "observed target zero suppresses transfer");
}

function printFolds(label, folds, mae, copyMae, meanMae) {
  if (!folds.length) {
    console.log(`  ${label} | no holdout prediction | error unknown`);
    return;
  }
  const worst = Math.max(...folds.map(fold => fold.absError));
  console.log(`  ${label} | ${folds.length} predictions | MAE ${fmt(mae)} pp (copy ${fmt(copyMae)}, training target mean ${fmt(meanMae)}) | largest error ${fmt(worst)} pp`);
  if (id === undefined) return;
  for (const fold of folds) {
    const support = fold.inSupport ? "within" : "outside";
    console.log(`    ${fold.modelId} [${fold.group}] | target ${fmt(fold.target)}%, predicted ${fmt(fold.predicted)}%, error ${fmt(fold.absError)} pp | copy ${fmt(fold.identity)}%, train mean ${fmt(fold.baseline)}% | ${support} training range`);
  }
}

for (const [index, spec] of selected.entries()) {
  const diagnostic = diagnostics[index];
  for (const prediction of rows.filter(row => row.id === spec.id)) {
    const t = prediction.transfer;
    assert.ok(Number.isFinite(t.offset) && Number.isFinite(t.sourceValue), spec.id);
    assert.ok(Math.abs(prediction.value - (t.sourceValue + t.offset)) < 1e-9, "report the fitted point prediction on its native scale");
    assert.ok(prediction.value >= 0 && prediction.value <= 100, spec.id);
    assert.equal(data.metrics[t.source.metricId]?.unit, "%", spec.id);
    assert.equal(data.metrics[t.target.metricId]?.unit, "%", spec.id);
    assert.equal(data.metrics[t.source.metricId]?.direction, data.metrics[t.target.metricId]?.direction, spec.id);
    auditMeasuredReplacement(prediction, spec);
  }
  console.log(`\n${spec.id} | ${spec.estimator || "mean-offset"}`);
  console.log(`  ${spec.source.datasetId}/${spec.source.metricId} -> ${spec.target.datasetId}/${spec.target.metricId}`);
  if (diagnostic.reason) console.log(`  Specification withheld | ${diagnostic.reason}`);
  if (diagnostic.excludedAnchors.length) console.log(`  Excluded anchors | ${diagnostic.excludedAnchors.join(", ")}`);
  if (diagnostic.withheld.length) console.log(`  Withheld by distance, support or output range | ${diagnostic.withheld.join(", ")}`);
  if (diagnostic.anchors) console.log(`  Calibration anchors | ${diagnostic.anchors.map(a => a.modelId).join(", ") || "none"}`);
  if (id !== undefined) {
    for (const anchor of diagnostic.anchors || []) {
      console.log(`    ${anchor.modelId} [${anchor.family}] | ${anchor.sourceRunId} ${fmt(anchor.source)}% -> ${anchor.targetRunId} ${fmt(anchor.target)}% | offset ${fmt(anchor.offset)} pp`);
    }
    const tables = [spec.source, spec.target].flatMap(endpoint => endpoint.runIds || [endpoint.runId]);
    const sources = new Set([...tables.map(table => runs.get(table)?.citation), ...(spec.sourceIds || [])]);
    for (const citation of sources) console.log(`  Source ${citation} | ${data.sources[citation]?.url || "unavailable"}`);
    if (spec.note) console.log(`  Assumptions | ${spec.note[0]}`);
  }
  const v = diagnostic.validation;
  if (v) {
    printFolds("Leave one model out", v.folds, v.mae, v.identityMae, v.baselineMae);
    printFolds(`Leave one ${v.groupLabel} out`, v.familyFolds, v.familyMae, v.familyIdentityMae, v.familyBaselineMae);
  }
  console.log(`  Published predictions | ${diagnostic.published.length}`);
  for (const row of rows.filter(item => item.id === spec.id)) {
    const t = row.transfer;
    const exploratory = t.mode === "single-anchor" ? ` | exploratory display ≈${Math.round(row.value)}%` : "";
    console.log(`    ${row.modelId} | ${t.source.runId}/${t.source.metricId} -> ${t.target.runId}/${t.target.metricId} | ${row.formula}${exploratory}`);
    if (id !== undefined) console.log(`      Selected anchors | ${t.anchors.map(a => a.modelId).join(", ")}`);
  }
}
