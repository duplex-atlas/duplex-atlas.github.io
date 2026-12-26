"use strict";

const assert = require("node:assert/strict");
const path = require("node:path");
// The same skill can run from the checkout or an installed copy.
const fs = require("node:fs");
const bundled = path.resolve(__dirname, "../../../..");
const root = [bundled, process.cwd()].find(dir => ["atlas-data.js", "atlas-ranking.js", "atlas-transfer.js"].every(f => fs.existsSync(path.join(dir, f))));
assert.ok(root, "Run this audit from the Duplex Atlas repository root.");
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
const {gapReview} = require("./audit-gaps.cjs");
const {sortedGroups} = require(path.join(root, ".agents/skills/duplex-atlas-scoring/scripts/audit-coverage.cjs"));
const engine = buildAtlasRanking(data);
const leaders = sortedGroups(engine.atlasBoard());
const usedBy = row => leaders.filter(g => g.leader.model.id === row.modelId &&
  g.leader.inputs.some(i => i.kind === "estimated" && i.estimateId === row.id));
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

// Independently check the conditions behind a positive eligibility flag.
// A diagnostic prediction and a production score have different requirements.
const protocol = atlasTransferProtocol(data);
const unique = xs => new Set(xs).size;
const better = group => group && [group.mae, group.copy, group.targetMean].every(Number.isFinite)
  && group.mae < Math.min(group.copy, group.targetMean);
function checkAdmission(row, spec) {
  const t = row.transfer;
  const label = row.id + "/" + row.modelId;
  if (!t.rankEligible) return;
  assert.ok(!spec.allowSingle && t.estimator === "local-median" && t.mode === "multi-anchor", label);
  const all = t.calibrationAnchors;
  const families = all.map(a => protocol.lineage(a.modelId));
  assert.ok(t.anchorCount >= 4 && all.length === t.anchorCount && families.every(Boolean) &&
    unique(families) === t.anchorCount && !families.includes(protocol.lineage(row.modelId)), label);
  assert.ok(all.every((a,i) => a.family === families[i]), label);
  assert.ok(t.sourceValue >= Math.min(...all.map(a => a.source)) && t.sourceValue <= Math.max(...all.map(a => a.source)), label);
  const threshold = all.map(a => Math.abs(a.source - t.sourceValue)).sort((x,y) => x-y)[2];
  const local = all.filter(a => Math.abs(a.source - t.sourceValue) <= threshold + 1e-9);
  assert.deepEqual(new Set(t.anchors.map(a => a.modelId)), new Set(local.map(a => a.modelId)), label);
  const offsets = local.map(a => a.target - a.source).sort((x,y) => x-y);
  const middle = (offsets[Math.floor((local.length-1)/2)] + offsets[Math.floor(local.length/2)]) / 2;
  assert.ok(Math.abs(t.offset-middle) < 1e-8, label + " median");
  for (const folds of [t.validation.folds, t.validation.familyFolds]) {
    assert.equal(folds.length, all.length, label);
    assert.deepEqual(new Set(folds.map(f => f.modelId)), new Set(all.map(a => a.modelId)), label);
    for (const f of folds) {
      assert.ok(f.neighborIds.length >= 3 && !f.neighborIds.some(id => protocol.lineage(id) === protocol.lineage(f.modelId)), label);
    }
    // Retain unsupported boundary folds when measuring historical errors.
    for (const block of [folds, folds.filter(f => local.some(a => a.modelId === f.modelId))]) {
      const loss = key => block.reduce((s,f) => s + Math.abs(f[key] - f.target), 0) / block.length;
      assert.ok(better({mae:loss("predicted"),copy:loss("identity"),targetMean:loss("baseline")}), label + " holdout");
    }
  }
  const ext = t.external;
  assert.ok(ext?.passed && !ext.rejected.length && better(ext) && better(t.localValidation?.model)
    && better(t.localValidation?.provider), label + " external and local performance");
  assert.ok(unique(ext.tests.map(r => r.study)) >= 2 && unique(ext.tests.map(r => r.lineage)) >= 2, label);
  const studies = new Set(all.flatMap(a => [
    protocol.original(a.sourceRunId,a.modelId,t.source.metricId)?.study,
    protocol.original(a.targetRunId,a.modelId,t.target.metricId)?.study
  ]));
  assert.ok(!studies.has(undefined), label);
  for (const test of ext.tests) {
    assert.ok(test.studies.length && !test.studies.some(s => studies.has(s)), label + " reused study");
    assert.ok(test.neighbors.length >= 3 && test.neighbors.every(id => protocol.lineage(id) !== test.lineage), label);
  }
  const independent = ext.tests.map(x => x.source);
  assert.ok(t.sourceValue >= Math.min(...independent) && t.sourceValue <= Math.max(...independent), label + " outside external support");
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
    checkAdmission(prediction, spec);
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
  const external = diagnostic.external;
  if (external) console.log(`  External validation | ${external.studies} studies, ${external.lineages} lineages | MAE ${fmt(external.mae)} pp (copy ${fmt(external.copy)}, training target mean ${fmt(external.targetMean)}) | rejected ${external.rejected.length}`);
  console.log(`  Displayed estimates, including diagnostics | ${diagnostic.published.length}`);
  for (const row of rows.filter(item => item.id === spec.id)) {
    const t = row.transfer;
    const active = usedBy(row);
    if (active.length) assert.ok(t.rankEligible, "unqualified transfer on a release leader");
    const eligibility = active.length ? "mixed/mean representative " + active.map(g => g.leader.id).join(", ") :
      t.rankEligible ? "calibrated, absent from mixed/mean leaders" : "diagnostic only";
    const exploratory = t.mode === "single-anchor" ? ` | exploratory display ≈${Math.round(row.value)}%` : "";
    console.log(`    ${row.modelId} | ${t.source.runId}/${t.source.metricId} -> ${t.target.runId}/${t.target.metricId} | ${row.formula}${exploratory} | ${eligibility}`);
    if (id !== undefined) console.log(`      Selected anchors | ${t.anchors.map(a => a.modelId).join(", ")}`);
  }
}
if (!id) {
  const report = gapReview(engine);
  const all = gapReview(engine, {configurations:true});
  const ranked=groupAtlasVariants(engine.atlasBoard(),engine.atlasBoard());
  assert.equal(report.records,ranked.length);
  const covered=[...ranked.flatMap(g=>g.members.map(r=>r.id)),...all.awaiting.flatMap(g=>g.records),
    ...all.verification.flatMap(g=>g.records)];
  assert.equal(all.records,covered.length);
  assert.deepEqual(covered.sort(),engine.atlasBoard().filter(r=>atlasRecordTrack(r.model)==="release"&&Number.isFinite(r.score))
    .map(r=>r.id).sort(),"Review every setting including provisional calculations");
  for (const r of [report, all]) {
    for(const link of r.versionOnly){
      assert.equal(link.credit,0);
      assert.ok(!r.gaps.some(g=>g.record===link.record && g.axis===link.axis));
    }
    for (const gap of r.gaps) for (const pair of gap.overlaps) {
      // A direct target, even zero, blocks prediction across its registered family.
      const [targetId, targetMetric] = pair.target.split(":");
      assert.ok(!gap.observedTargets.some(v => v.metric === targetMetric && runs.get(v.run).family === runs.get(targetId).family));
      const panels = pair.panels;
      assert.equal(pair.maxLineages, Math.max(...panels.map(p => new Set(p.eligible.map(protocol.lineage)).size)));
      assert.equal(pair.rangeSupported, panels.some(p => p.sourceMatched && p.lineages.length >= 4 && p.range &&
        p.range[0] <= pair.raw && pair.raw <= p.range[1]));
      assert.ok(panels.every(p => p.sourceMatched || (p.eligible.length === 0 && !p.inRange)));
    }
  }
  if (data.revision === "2026.12.12.4") {
    // Freeze the two near misses that motivated the new screen. These are
    // diagnostics for this cut only, never permanent exclusions by model.
    const mini = report.gaps.filter(g => g.record === "mini").flatMap(g => g.overlaps);
    const memory = mini.find(p => p.source === "ledger-memory:ledgerLatest" && p.target === "interaction:ground");
    assert.equal(memory.maxLineages, 2);
    assert.deepEqual(memory.panels[0].range, [5.85,11.61]);
    assert.ok(!memory.panels[0].inRange);
    const tools = mini.find(p => p.source === "amphion-tau-voice:amphTauOverall" && p.target === "amphion-fdb3:pass");
    assert.deepEqual([tools.rawLineages, tools.maxLineages, tools.rangeSupported, tools.decision], [4,3,false,"taskScope"]);
    assert.equal(report.measuredTargetReview, 7);
    assert.equal(report.inRange, 3);
    assert.deepEqual(new Set(report.gaps.flatMap(g => g.overlaps.filter(o => o.rangeSupported).map(o => o.decision))),
      new Set(["silence","onset"]));
  }
  for (const gap of all.gaps) for (const pair of gap.overlaps) {
    if (pair.rangeSupported) assert.ok(pair.decision, "review " + pair.source + "/" + pair.target);
  }
  console.log(`Credit-only cells | ${report.creditOnly} on representatives, ${all.creditOnly} across release configurations`);
  console.log(`Review on representatives | ${report.measuredTargetReview} with a target result to inspect, ${report.inRange} with four in-scope lineages and source support before semantic review`);
}
