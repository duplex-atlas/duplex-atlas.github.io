"use strict";

// Run from the repository: node scripts/audit-board-transfers.cjs [--json]
// All inputs come from the joined public observations or original source tables.
const assert = require("node:assert/strict");
for (const name of ["atlas-data","atlas-conditions","atlas-transfer"]) require("../"+name+".js");
const data = globalThis.DUPLEX_ATLAS;
const runs = new Map(data.runs.map(run=>[run.id,run]));
const tables = new Map(data.publishedTables.map(table=>[table.id,table]));
const mean = values=>values.reduce((sum,value)=>sum+value,0)/values.length;
function raw(runId,model,metric) {
  const run = runs.get(runId);
  const value = run.rows.find(row=>row.model===model)?.values[run.metrics.indexOf(metric)];
  assert.ok(Number.isFinite(value),[runId,model,metric].join("/"));
  return value;
}
function nnMedian(source, train) {
  if (train.length<3) return null;
  const sorted = train.map(a=>({...a,dist:Math.abs(a.source-source)})).sort((a,b)=>a.dist-b.dist);
  const offsets = sorted.filter(a=>a.dist<=sorted[2].dist+1e-9).map(a=>a.target-a.source).sort((a,b)=>a-b);
  return source + (offsets[Math.floor((offsets.length-1)/2)]+offsets[Math.floor(offsets.length/2)])/2;
}
function summarizeFolds(anchors, group, estimator) {
  const folds = [];
  for (const a of anchors) {
    const train = anchors.filter(b=>a[group]!==b[group]);
    if (!train.length) continue;
    const predicted = estimator==="nearest" ? nnMedian(a.source,train) :
      a.source + mean(train.map(b=>b.target-b.source));
    if (predicted===null) continue;
    folds.push({model:a.model, predicted, target:a.target, copy:a.source, targetMean:mean(train.map(b=>b.target))});
  }
  const mae = key=>folds.length ? mean(folds.map(f=>Math.abs(f[key]-f.target))) : null;
  return {n:folds.length,mae:mae("predicted"),copy:mae("copy"),targetMean:mae("targetMean"),folds};
}
function screen(name, anchors, decision) {
  const performance = ["mean","nearest"].map(estimator=>{
    const model=summarizeFolds(anchors,"model",estimator), provider=summarizeFolds(anchors,"provider",estimator);
    const passed=[model,provider].every(f=>f.n===anchors.length && f.n>0 && f.mae<f.copy && f.mae<f.targetMean);
    return {estimator,model,provider,passed};
  });
  return {name,anchors,decision,performance};
}
function paired(source,srcMetric,target,tgtMetric) {
  return Object.entries(target).map(([model,targetRun])=>({model,provider:data.models[model].provider,
    source:raw(source,model,srcMetric),target:raw(targetRun,model,tgtMetric),sourceRun:source,targetRun}));
}
const {rows,diagnostics} = buildAtlasTransfers(data);
const pause = diagnostics.find(d=>d.id==="transferCandorFromSynthetic");
const predictions = rows.filter(row=>row.id===pause.id).map(r=>{
  const o=r.transfer.sourceObservation;
  if (o) assert.ok(Math.abs(raw(o.runId,r.modelId,o.metricId)+r.transfer.sourceValue-100)<1e-8);
  return {model:r.modelId,reported:o?.value??r.transfer.sourceValue,source:r.transfer.sourceValue,
    target:r.value,rankEligible:r.transfer.rankEligible,unverifiedProvider:r.transfer.unverifiedProvider,local:r.transfer.localValidation,
    formula:r.formula,sourceUrl:data.sources[runs.get(r.runId).citation].url};
});
const validation=pause.validation;
const expected = {lychee:19.7,bayling:37.5,d2Q80:78.2,d2Q160:80.5,d2Q320:74.0,
  d2Q640:50.4,d2Q1040:48.1,d2L100:35.2,d2L200:31.5,d2L400:40.3,d2L800:38.9};
for (const [model,reference] of Object.entries(expected)) {
  const row=predictions.find(p=>p.model===model);
  const nativeTarget=data.runs.some(run=>run.family==="f10" && run.metrics.includes("pauseCandorTOR") &&
    Number.isFinite(run.rows.find(r=>r.model===model)?.values[run.metrics.indexOf("pauseCandorTOR")]));
  if (nativeTarget) { assert.ok(!row,"Direct target must retire the estimate for "+model); continue; }
  assert.ok(row && Math.abs(row.target-reference)<1e-7,"Review changed evidence for "+model);
  assert.equal(row.unverifiedProvider,model==="lychee","Review provider lineage for "+model);
  assert.equal(row.rankEligible,!row.unverifiedProvider && !["d2Q80","d2Q160","d2Q320"].includes(model),
    "Review input verification and local holdouts for "+model);
}
assert.ok(rows.filter(r=>r.transfer.mode==="single-anchor").every(r=>r.transfer.rankEligible===false));
assert.ok(validation.folds.length===pause.anchors.length && validation.familyFolds.length===pause.anchors.length);
assert.ok(validation.mae<validation.identityMae && validation.mae<validation.baselineMae);
assert.ok(validation.familyMae<validation.familyIdentityMae && validation.familyMae<validation.familyBaselineMae);

// Test the frozen rule on independent pairs. The two settings of the same
// Gemini endpoint count as two tested configurations, not independent models.
const spec=data.transferSpecs.find(s=>s.id===pause.id);
const heldoutRuns=spec.externalChecks.runs;
const lineage=atlasTransferProtocol(data).lineage;
const holdoutFit=(model,source,line=lineage(model))=>nnMedian(source,pause.anchors.filter(a=>a.family!==line));
const external = Object.entries(heldoutRuns).flatMap(([run,models])=>models.map(model=>{
  assert.ok(!pause.anchors.some(a=>a.modelId===model),"External result entered training: "+model);
  const source=raw(run,model,"pauseSynTOR"),target=raw(run,model,"pauseCandorTOR");
  const predicted=holdoutFit(model,source);
  return {run,model,source,target,predicted,error:Math.abs(predicted-target),copyError:Math.abs(source-target),
    url:data.sources[runs.get(run).citation].url};
}));
const kyutai=tables.get("kyutai-fdb1");
const externalKyutai=kyutai.rows.filter(r=>!r[0].includes("(cited)")).map(([model,s,t])=>{
  const source=s*100,target=t*100,predicted=holdoutFit(model,source,spec.externalChecks.table.lineage);
  return {model,source,target,predicted,error:Math.abs(predicted-target),copyError:Math.abs(source-target),url:kyutai.url};
});
assert.equal(externalKyutai.length,spec.externalChecks.table.models.length);
assert.ok(pause.external.passed,"reassess all newly withheld transfers before releasing");
for(const record of [...external,...externalKyutai]){
  const test=pause.external.tests.find(t=>t.model===record.model && t.urls.includes(record.url));
  assert.ok(test && Math.abs(test.prediction-record.predicted)<1e-8, "runtime must agree with blocked validation for "+record.model);
  assert.ok(!test.neighbors.some(id=>lineage(id)===test.lineage),"held lineage leaked into prediction");
}
const support=[...external,...externalKyutai].map(e=>e.source);
for(const r of rows.filter(r=>r.id===pause.id)){
  assert.equal(r.transfer.independentRange.count,support.length);
  assert.equal(r.transfer.independentRange.min,Math.min(...support));
  assert.equal(r.transfer.independentRange.max,Math.max(...support));
}
const screens=[];
// M3 single-turn English, English with dialogue history and isolated QA are
// separate protocols. Fisher controls, Japanese rows and estimates never train a fold.
const pauseTargets={freeze:"f10-original",pers:"f10-personaplex-release",moshikaRl:"kyutai-fdb1",personaRl:"kyutai-fdb1"};
for (const m3 of ["m3-single","m3-multi"]) {
  screens.push(screen(m3+" / chat internal pause to Candor",paired(m3,"m3ChatPause",pauseTargets,"pauseCandorTOR"),
    "Test prediction of the recorded-pause TOR. Preserve M3’s own event-window result."));
  for(const from of ["m3ChatTurn","m3QaTurn"]) {
    screens.push(screen(m3+" / "+from+" to FDB turn ending",
      paired(m3,from,{...pauseTargets,bayling:"f10-d2"},"smoothTOR"),
      "BayLing is the explicitly identified D2 rerun. The generic Moshi label does not establish the Moshiko version."));
  }
}
function tableRow(id,name,column=0){
  const row=tables.get(id).rows.find(r=>r[column]===name);
  assert.ok(row,"Missing original table row in "+id+": "+name); return row;
}
// Compare one rollout per domain in v1 with the complete six-language v2
// result. Hold the v1 caller fixed. Compare the changed-caller submission separately.
const tauSubmissions=[
  ["grok-voice-think-fast-2-0_xai_2026-08-06","xAI"],
  ["ava-zero_avartha_2026-10-22","Avartha"],["phonic-1_phonic_2026-10-22","Phonic"],
  ["phonic-1-1-user-sim-v1-1_phonic_2026-11-23","Phonic"]
];
const tau=tauSubmissions.map(([id,provider])=>{
  const v1=tableRow("tau-voice",id,1),v2=tableRow("tau-v2",v1[0]);
  return {model:v1[0],provider,source:mean([v1[2],v1[6],v1[10]]),target:v2[2],sourceSubmission:id,targetSubmission:v2[1]};
});
screens.push(screen("tau v1 to multilingual v2",tau.slice(0,3),"An English rollout alone does not establish support for the six v2 languages."));
screens.push(screen("tau v1 to v2, sensitivity with changed caller",tau,"Phonic 1.1 uses a different v1 user simulator."));
// The following cross-report matches preserve the authors’ explicit A+V rows.
// Unspecified Qwen Instruct vs Thinking, Gemini thinking, and dated Doubao
// endpoint matches are deliberately absent. Hosted label matches are sensitivity only.
const avPairs=[
  ["Unified-IO-2 L (1B) (Open)","Unified-IO-2 L","AI2"],
  ["Unified-IO-2 XL (3B) (Open)","Unified-IO-2 XL","AI2"],
  ["Unified-IO-2 XXL (8B) (Open)","Unified-IO-2 XXL","AI2"],
  ["NVIDIA Nemotron 3 Nano Omni 30B A3B (Open)","Nemotron3-Nano-Omni","NVIDIA"],
  ["Qwen3.5-Omni-Plus (Closed) †","Qwen3.5-Omni-Plus","Alibaba"],
  ["Gemini 3.1 Pro Preview (Closed)","Gemini 3.1 Pro Preview","Google"]
].map(([daily,world,provider])=>{
  const left=tableRow("dailyomni-av",daily),right=tableRow("worldsense-official",world);
  assert.equal(right[3],"A+V");
  return {model:world,provider,source:left.at(-1),target:right.at(-1)};
});
const mini={model:"MiniCPM-o 4.5",provider:"OpenBMB",source:raw("openbmb-clip-qa","mini","daily"),
  target:raw("openbmb-clip-qa","mini","world")};
screens.push(screen("Daily-Omni to WorldSense, released versions",[...avPairs.slice(0,4),mini],
  "Both are native routes in the same complete-clip slot. A model with either measurement already has a direct score."));
screens.push(screen("Daily-Omni to WorldSense, hosted-label sensitivity",[...avPairs,mini],
  "The two hosted labels do not pin a common endpoint snapshot. Omitted Venus rows have unspecified input tracks."));

function overlap(a,b) {
  const x=runs.get(a),y=runs.get(b);
  return x.rows.map(row=>row.model).filter(id=>y.rows.some(row=>row.model===id) && data.models[id]?.access!=="Research baseline");
}
const rejected=[
  ["Interruption","cekura-turn-primary-clean","interaction-timing","Stopping within one second does not test whether the response addresses the user’s new request."],
  ["False interruption","cekura-turn-primary-clean","interaction-timing","Continuing to emit audio does not score semantic continuation of the original answer."],
  ["Turn-taking","duplexact-actions","interaction-timing","A correct immediate takeover and the specific word-aligned reply window have different timing and completion criteria."],
  ["Dialogue","asyncvoice-results","xlive-fdb3","Two same-study X-Live versions share their provider. Leaving it out leaves no training data."],
  ["Task execution","joi-tools","f3-difficulty","One exact reference version. FDB additionally penalizes extra calls. Independent error is unknown."],
  ["Initiative","duplex-mpe-explicit","act","Silence while a question resolves itself and silence on an explicit instruction have different triggers."],
  ["Emotion recognition","affect-perception","streamingbench-er-author","The MELD report leaves the metric unspecified. The target measures accuracy on audiovisual clips."],
  ["Emotion generation","affect-generation","affect-generation-openbmb","One shared system. The independent classifiers and speaking-style aggregation differ."]
].map(([area,a,b,reason])=>({area,from:a,to:b,sharedNameUpperBound:overlap(a,b),reason,
  sourceUrls:[a,b].map(id=>data.sources[runs.get(id).citation].url)}));
const summary={revision:data.revision,predictions,
  fixedCalibration:{n:pause.anchors.length,mae:validation.mae,copy:validation.identityMae,targetMean:validation.baselineMae,
    providerMae:validation.familyMae,worst:validation.maxAbsError},
  external:{tested:external.length,mae:mean(external.map(e=>e.error)),copy:mean(external.map(e=>e.copyError)),
    improved:external.filter(e=>e.error<e.copyError).length,cases:external},
  externalKyutai:{tested:externalKyutai.length,mae:mean(externalKyutai.map(e=>e.error)),
    copy:mean(externalKyutai.map(e=>e.copyError)),cases:externalKyutai},
  screens,rejected};
if(process.argv.includes("--json")) console.log(JSON.stringify(summary,null,2));
else {
  console.log("Frozen pause calibration",summary.fixedCalibration);
  console.table(predictions.map(({model,reported,source,target,rankEligible})=>({model,reported,source,target:Number(target.toFixed(2)),rankEligible})));
  console.log("Independent reported configurations:",external.length,"MAE",summary.external.mae.toFixed(3),"copy",summary.external.copy.toFixed(3));
  for(const s of screens) {
    console.log(s.name);
    for(const p of s.performance)console.log(" ",p.estimator,"model / provider / copy / target mean:",
      [p.model.mae,p.provider.mae,p.model.copy,p.model.targetMean].map(v=>v?.toFixed(2)??"—").join(" / "),
      "complete strict gate:",p.passed);
  }
  console.log("--json includes every fold, original source links and exclusions.");
}
