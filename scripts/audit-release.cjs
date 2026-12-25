"use strict";
const fs = require("node:fs");
const path = require("node:path");
const cp = require("node:child_process");
const assert = require("node:assert/strict");
const root = path.resolve(__dirname,"..");
for(const file of ["atlas-data","atlas-conditions","atlas-transfer","atlas-estimates","atlas-extensions","atlas-ranking","atlas-families"])require(path.join(root,file+".js"));
const data=DUPLEX_ATLAS, issues=[];
const unique=(items,key)=>assert.equal(new Set(items.map(key)).size,items.length,"duplicate key: "+items.map(key).join(","));
unique(data.runs,x=>x.id);unique(data.publishedTables,x=>x.id);unique(data.boardConfigurations,x=>x.id);
for(const run of data.runs){
  assert.ok(data.sources[run.citation]?.url,run.id+" source");
  assert.ok(run.metrics.every(id=>data.metrics[id]),run.id+" metric");
  for(const row of run.rows){
    assert.ok(data.models[row.model] && row.values.length===run.metrics.length,run.id+"/"+row.model);
  }
}
for(const table of data.publishedTables){
  assert.ok(/^https:\/\//.test(table.url),table.id);
  assert.ok(table.rows.every(row=>row.length===table.columns.length),table.id+" columns");
}
// Additional production bridges require a replayable public intake receipt.
const {preview,checkCandidates}=require("./review-intake.cjs");
const approvals=[];
for(const spec of data.transferSpecs){
  if(spec.id==="transferFdbEasyFromJoiSingle"){
    assert.ok(spec.allowSingle,"one-anchor diagnostics cannot be promoted silently");
    continue;
  }
  if(!/^[a-zA-Z0-9_-]+$/.test(spec.id))throw Error("Invalid bridge ID");
  const request=JSON.parse(fs.readFileSync(path.join(root,"research/bridges",spec.id+".json"),"utf8"));
  assert.equal(request.kind,"benchmark");
  assert.equal(request.bridge,spec.id);
  assert.equal(spec.estimator,"local-median");
  assert.equal(request.source.datasetId,spec.source.datasetId);
  assert.equal(request.target.datasetId,spec.target.datasetId);
  assert.equal(request.ability,spec.ability);
  assert.equal(request.source.metricId,spec.source.metricId);
  assert.equal(request.target.metricId,spec.target.metricId);
  assert.deepEqual(request.pairs.map(p=>p.model).sort(),spec.anchorIds.slice().sort());
  for(const p of request.pairs){
    assert.deepEqual(spec.anchorRuns[p.model],{source:p.sourceRun,target:p.targetRun});
    assert.equal(spec.anchorFamilies[p.model],p.lineage);
  }
  const replay=preview(request,{replay:true});
  const live=buildAtlasTransfers(data,[spec]).diagnostics[0];
  assert.equal(replay.decision,"eligible for independent review");
  const canonical=tests=>tests.slice().sort((a,b)=>a.id.localeCompare(b.id,"en"));
  assert.deepEqual(canonical(replay.tests),canonical(live.external.tests),"production and review must use the same external observations");
  assert.ok(live.external.passed);
  approvals.push({id:spec.id,contract:request.contract,anchors:live.anchors.map(a=>({id:a.modelId,lineage:a.family,source:a.sourceRunId,
    target:a.targetRunId,x:a.source,y:a.target})),validation:live.validation,external:live.external,studyAdditions:replay.studyAdditions});
}
const inventory=JSON.parse(cp.execFileSync(process.execPath,[path.join(__dirname,"source-inventory.cjs"),"--check"],{encoding:"utf8",maxBuffer:16000000}));
assert.ok(inventory.families.every(f=>f.registeredChannels.length),"register an author channel for each scenario family");
const ranking=buildAtlasRanking(data,buildAtlasEstimates(data));
const rows=ranking.atlasBoard(),groups=groupAtlasVariants(rows,rows);
const awaiting=groupAtlasVariants(rows,rows,"awaiting").map(g=>({release:g.id,records:g.members.map(r=>r.id)}));
const verification=groupAtlasVariants(rows,rows,"verification").map(g=>({
  release:g.id,held:g.members.filter(r=>r.tier==="verification").map(r=>r.id),
  related:g.members.filter(r=>r.tier==="evidence").map(r=>r.id),
  eligibleRepresentative:groups.find(other=>other.id===g.id)?.leader.id??null
}));
const protocols=require("./audit-protocols.cjs").review();
const candidateReviews=checkCandidates(rows);
const counts={};
for(const m of [...rows.map(r=>r.model),...ranking.baselines]){
  const type=atlasRecordTrack(m);
  counts[type]=(counts[type]||0)+1;
  if(type==="pending")issues.push(m.id);
}
assert.deepEqual(issues,[],"review new model identities before release");
assert.equal(new Set(groups.map(g=>g.id)).size,groups.length);
const transfers=buildAtlasTransfers(data);
const report=JSON.parse(cp.execFileSync(process.execPath,[path.join(__dirname,"audit-board-transfers.cjs"),"--json"],{encoding:"utf8"}));
const anchors=transfers.diagnostics.find(s=>s.id==="transferCandorFromSynthetic").anchors;
const protocol=atlasTransferProtocol(data);
const lineage=protocol.lineage;
const externalAudit=transfers.diagnostics.find(s=>s.id==="transferCandorFromSynthetic").external;
const original=anchors.map(a=>({id:a.modelId,study:a.sourceRunId,line:lineage(a.modelId),x:a.source,y:a.target}));
const mean=a=>a.length?a.reduce((s,n)=>s+n,0)/a.length:null;
const round=x=>Number.isFinite(x)?Number(x.toFixed(4)):null;
const gains=approvals.find(s=>s.id==="transferCandorFromSynthetic").studyAdditions;
const board=groups.slice().sort((a,b)=>a.rank-b.rank || a.id.localeCompare(b.id)).map(g=>({release:g.id,rank:g.rank,score:round(g.leader.score),record:g.leader.id,members:g.members.length}));
const directRows=ranking.atlasBoard("measured");
const directGroups=new Map(groupAtlasVariants(directRows,directRows).map(g=>[g.id,g]));
const configurationSensitivity=groups.map(g=>{
  const measured=directGroups.get(g.id);
  const lowest=g.members.filter(r=>r.tier==="composite").reduce((a,b)=>a.score<b.score?a:b);
  return {release:g.id,mixedRank:g.rank,measuredRank:measured?.rank??null,mixedScore:round(g.leader.score),
    measuredScore:round(measured?.leader.score),lowestObservedConfiguration:lowest.id,lowestScore:round(lowest.score),
    span:round(g.leader.score-lowest.score),records:g.members.length,scoredRecords:g.members.filter(r=>r.tier==="composite").length};
});
const forecasts=transfers.rows.filter(r=>r.transfer.rankEligible && r.transfer.mode!=="single-anchor").map(r=>{
  const spec=data.transferSpecs.find(s=>s.id===r.id);
  const diag=transfers.diagnostics.find(s=>s.id===r.id);
  const sourceValue=r.transfer.sourceValue,sourceRun=r.transfer.source.runId;
  const targetRuns=new Set(spec.target.runIds||[spec.target.runId]);
  const sourceMetric=r.transfer.sourceObservation?.metricId || spec.source.metricId;
  const origin=protocol.original(sourceRun,r.modelId,sourceMetric);
  assert.ok(origin,"a frozen prediction requires original measured input");
  const input=protocol.cell(sourceRun,r.modelId,sourceMetric);
  const config=atlasConditions.configFor(data.runs.find(run=>run.id===sourceRun),r.modelId,sourceMetric);
  const included=groups.find(g=>g.leader.id===r.modelId || g.members.some(m=>m.model.id===r.modelId));
  return {id:r.id+"/"+r.modelId+"/"+sourceRun,model:r.modelId,bridge:r.id,sourceRun,sourceMetric,sourceValue,
    observedInput:input.value,originalUrl:origin.url,inputConfiguration:config,release:included?.id||null,
    targetMetric:spec.target.metricId,targetFamilies:[...new Set(data.runs.filter(run=>targetRuns.has(run.id)).map(run=>run.family))],
    value:r.value,trainingMean:mean(diag.anchors.map(a=>a.target)),sourceUrl:data.sources[data.runs.find(run=>run.id===sourceRun).citation].url};
});
// Freeze the method and the default ledger as well as the release order.
const scoring={
  adopted:"2026.12.25.1",creditScope:"same setting only",eligibility:"at least one admitted performance input, including zero",
  admission:{adopted:"2026.12.25.2",rule:"hold provider-only performance without an external result matching a scored provider metric on the same model and named dataset",
    ...data.rankAdmission},
  contracts:require("../research/behavior-contracts.json"),basis:"mixed",repeatPolicy:ranking.defaultRepeats,
  supersession:"verified official correction per metric and matched setting",
  nominalShares:ranking.axisShares,performance:ranking.performanceBudget,credit:ranking.directCreditBudget,
  core:ranking.coreAxes,reservePerCore:.04,coverage:"integral of 2c/(1+c) over 0..100",
  paired:["multi/startBA","multi/stopBA"],pairedRule:"harmonic mean within each row",
  constraints:"lower bound on total, independent lower bounds on columns",
  counts:Object.fromEntries(ranking.boardScoreAxes.map(k=>[k,ranking.boardScenarios[k].length]))
};
const scoreDetails=groups.map(({id,leader:r})=>({
  release:id,record:r.id,nominalCoverage:round(1-r.unknownWeight),
  inputMean:round(r.rawQuality),coreDeduction:round(r.balanceCost),
  measured:round(r.measuredPerformance),estimated:round(r.estimatedPerformance),credit:round(r.coverageCredit),
  abilities:Object.fromEntries(ranking.boardScoreAxes.map(k=>{
    const a=r.abilities[k];
    return [k,{display:round(a.score),lowerBound:a.inputs.some(i=>i.jointFloor),
      performance:round(a.performancePoints),credit:round(a.coverageCredit)}];
  })),
  constraints:r.means.map(c=>({run:c.runId,metric:c.metricId,status:c.status,points:round(c.awarded)}))
}));
const result={revision:data.revision,scoring,scoreDetails,awaiting,verification,protocolReview:protocols,date:data.changes.find(c=>c.id===data.revision).date,
  knownRuns:data.runs.map(r=>r.id).sort(),forecasts,candidateReviews,approvals,protocol:"study-addition-v2",externalAudit,manifest:inventory.manifest,data:{registeredModels:Object.keys(data.models).length,
  protocols:data.runs.length,sourceTables:data.publishedTables.length,groups:groups.length,awaiting:awaiting.length,verification:data.rankAdmission.selfReportHolds.length,counts},board,configurationSensitivity,
  calibration:{anchors:original,leaveOneOut:report.fixedCalibration,external:report.external,externalKyutai:report.externalKyutai},
  studyAdditions:gains,transferScreens:report.screens.map(s=>({name:s.name,anchors:s.anchors.length,decision:s.decision,
    tests:s.performance.map(p=>({method:p.estimator,modelMae:round(p.model.mae),providerMae:round(p.provider.mae),passed:p.passed}))})),
  rejected:report.rejected};
require("./release-files.cjs").publishOrVerify(data.revision,"",result);
console.log(JSON.stringify({revision:data.revision,...result.data,top:board.slice(0,3),studyAdditions:gains.map(g=>[g.addedStudy,g.common,g.beforeMae,g.afterMae])},null,2));
