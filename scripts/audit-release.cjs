"use strict";
const fs = require("node:fs");
const path = require("node:path");
const cp = require("node:child_process");
const assert = require("node:assert/strict");
const root = path.resolve(__dirname,"..");
for(const file of ["atlas-data","atlas-conditions","atlas-transfer","atlas-estimates","atlas-ranking","atlas-families"])require(path.join(root,file+".js"));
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
const {preview}=require("./review-intake.cjs");
for(const spec of data.transferSpecs){
  if(["transferCandorFromSynthetic","transferFdbEasyFromJoiSingle"].includes(spec.id))continue;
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
  assert.equal(preview(request,{replay:true}).decision,"eligible for independent review");
}
const inventory=JSON.parse(cp.execFileSync(process.execPath,[path.join(__dirname,"source-inventory.cjs")],{encoding:"utf8",maxBuffer:16000000}));
assert.ok(inventory.families.every(f=>f.registeredChannels.length),"register an author channel for each scenario family");
const ranking=buildAtlasRanking(data,buildAtlasEstimates(data));
const rows=ranking.atlasBoard(),groups=groupAtlasVariants(rows,rows);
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
function lineage(id) {
  if (/moshi|^mos$|^pers$|personaplex/i.test(id)) return "Moshi-derived";
  if (/gpt|^rt/.test(id)) return "OpenAI";
  if (/gem/.test(id)) return "Google";
  if (/^qao|^qaudio|^awaken/.test(id)) return "Qwen";
  return data.models[id]?.provider || id;
}
const original=anchors.map(a=>({id:a.modelId,study:a.sourceRunId,line:lineage(a.modelId),x:a.source,y:a.target}));
const held=[...report.external.cases,...report.externalKyutai.cases].map(a=>({id:a.model,study:a.run||"kyutai-fdb1",line:lineage(a.model),x:a.source,y:a.target,url:a.url}));
const mean=a=>a.length?a.reduce((s,n)=>s+n,0)/a.length:null;
const round=x=>Number.isFinite(x)?Number(x.toFixed(4)):null;
const median=a=>{a.sort((x,y)=>x-y);return (a[Math.floor((a.length-1)/2)]+a[Math.floor(a.length/2)])/2;};
function predict(train,x){
  if(train.length<3)return null;
  const ordered=train.map(a=>({...a,d:Math.abs(a.x-x)})).sort((a,b)=>a.d-b.d);
  return x+median(ordered.filter(a=>a.d<=ordered[2].d+1e-9).map(a=>a.y-a.x));
}
const inRange=(train,x)=>train.length>=3&&x>=Math.min(...train.map(a=>a.x))&&x<=Math.max(...train.map(a=>a.x));
const studies=[...new Set(held.map(h=>h.study))];
const gains=studies.map(study=>{
  // Collapse sibling runs in the added report to one observed medoid per lineage.
  const candidates=held.filter(r=>r.study===study);
  const additions=Object.values(Object.groupBy(candidates,r=>r.line)).map(rs=>{
    const mid=median(rs.map(r=>r.x));
    return rs.slice().sort((a,b)=>Math.abs(a.x-mid)-Math.abs(b.x-mid)||a.id.localeCompare(b.id,"en"))[0];
  });
  const folds=held.filter(h=>h.study!==study).map(h=>{
    const train=original.filter(a=>a.study!==h.study && a.line!==h.line);
    const extra=additions.filter(a=>a.line!==h.line && !train.some(b=>a.id===b.id));
    const augmented=[...train,...extra],before=predict(train,h.x),after=predict(augmented,h.x);
    return {study:h.study,model:h.id,lineage:h.line,source:h.x,target:h.y,before:round(before),after:round(after),
      supportedBefore:inRange(train,h.x),supportedAfter:inRange(augmented,h.x),copy:h.x,trainingMean:round(mean(train.map(a=>a.y)))};
  });
  const common=folds.filter(f=>f.supportedBefore && f.supportedAfter);
  // Equalize test studies, then source lineages within a study.
  function mae(key){
    const grouped=Object.values(Object.groupBy(common,f=>f.study));
    return round(mean(grouped.map(rs=>mean(Object.values(Object.groupBy(rs,r=>r.lineage)).map(ls=>mean(ls.map(f=>Math.abs(f[key]-f.target))))))));
  }
  return {addedStudy:study,source:candidates[0].url,addedRepresentatives:additions.map(a=>a.id),tested:folds.length,common:common.length,
    supportedBefore:folds.filter(f=>f.supportedBefore).length,supportedAfter:folds.filter(f=>f.supportedAfter).length,
    beforeMae:mae("before"),afterMae:mae("after"),copyMae:mae("copy"),meanMae:mae("trainingMean"),folds};
});
const board=groups.slice().sort((a,b)=>a.rank-b.rank || a.id.localeCompare(b.id)).map(g=>({release:g.id,rank:g.rank,score:round(g.leader.score),record:g.leader.id,members:g.members.length}));
const directRows=ranking.atlasBoard("measured","latest");
const directGroups=new Map(groupAtlasVariants(directRows,directRows).map(g=>[g.id,g]));
const configurationSensitivity=groups.map(g=>{
  const measured=directGroups.get(g.id);
  const lowest=g.members.reduce((a,b)=>a.score<b.score?a:b);
  return {release:g.id,mixedRank:g.rank,measuredRank:measured?.rank??null,mixedScore:round(g.leader.score),
    measuredScore:round(measured?.leader.score),lowestObservedConfiguration:lowest.id,lowestScore:round(lowest.score),
    span:round(g.leader.score-lowest.score),records:g.members.length};
});
const forecasts=transfers.rows.filter(r=>r.transfer.rankEligible && r.transfer.mode!=="single-anchor").map(r=>{
  const spec=data.transferSpecs.find(s=>s.id===r.id);
  const diag=transfers.diagnostics.find(s=>s.id===r.id);
  const sourceValue=r.transfer.sourceValue,sourceRun=r.transfer.source.runId;
  const targetRuns=new Set(spec.target.runIds||[spec.target.runId]);
  return {id:r.id+"/"+r.modelId+"/"+sourceRun,model:r.modelId,bridge:r.id,sourceRun,sourceValue,
    targetMetric:spec.target.metricId,targetFamilies:[...new Set(data.runs.filter(run=>targetRuns.has(run.id)).map(run=>run.family))],
    value:r.value,trainingMean:mean(diag.anchors.map(a=>a.target)),sourceUrl:data.sources[data.runs.find(run=>run.id===sourceRun).citation].url};
});
const result={revision:data.revision,date:data.changes.find(c=>c.id===data.revision).date,forecasts,protocol:"study-addition-v1",data:{registeredModels:Object.keys(data.models).length,
  protocols:data.runs.length,sourceTables:data.publishedTables.length,groups:groups.length,counts},board,configurationSensitivity,
  calibration:{anchors:original,leaveOneOut:report.fixedCalibration,external:report.external,externalKyutai:report.externalKyutai},
  studyAdditions:gains,transferScreens:report.screens.map(s=>({name:s.name,anchors:s.anchors.length,decision:s.decision,
    tests:s.performance.map(p=>({method:p.estimator,modelMae:round(p.model.mae),providerMae:round(p.provider.mae),passed:p.passed}))})),
  rejected:report.rejected};
const file=path.join(root,"research/releases",data.revision+".json"),content=JSON.stringify(result,null,2)+"\n";
if(process.argv.includes("--write")){fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,content);}
else assert.deepEqual(JSON.parse(fs.readFileSync(file,"utf8")),result,"snapshot differs; review evidence and version");
console.log(JSON.stringify({revision:data.revision,...result.data,top:board.slice(0,3),studyAdditions:gains.map(g=>[g.addedStudy,g.common,g.beforeMae,g.afterMae])},null,2));
