"use strict";
// All numeric observations come from the public run registry. A proposal names cells.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
for(const f of ["atlas-data","atlas-conditions","atlas-transfer","atlas-families"])require("../"+f+".js");
const data=DUPLEX_ATLAS,runs=new Map(data.runs.map(r=>[r.id,r]));
const value=(run,id,metric)=>run?.rows.find(r=>r.model===id)?.values[run.metrics.indexOf(metric)] ?? null;
function studyKey(run){
  const url=new URL(data.sources[run.citation].url);
  const arxiv=url.hostname==="arxiv.org" && url.pathname.match(/(?:abs|html|pdf)\/(\d+\.\d+)/);
  return arxiv?"arxiv:"+arxiv[1]:url.origin+url.pathname;
}
const runIds=e=>e.runIds||[e.runId];
function discover(){
  return data.transferSpecs.map(spec=>{
    const eligible=new Set(spec.eligibleIds||[]),source=spec.source.metricId,target=spec.target.metricId;
    const families=new Set(runIds(spec.target).map(id=>runs.get(id).family));
    const candidates=[];
    for(const run of runs.values()){
      if(!run.metrics.includes(source))continue;
      for(const r of run.rows){
        if(!Number.isFinite(value(run,r.model,source)) || data.models[r.model].access==="Research baseline")continue;
        const observed=data.runs.some(test=>families.has(test.family)&&Number.isFinite(value(test,r.model,target)));
        const state=observed?"target measured":eligible.has(r.model)?"already registered":"review behavior, identity and setup";
        candidates.push({model:r.model,sourceRun:run.id,sourceUrl:data.sources[run.citation].url,state});
      }
    }
    return {bridge:spec.id,candidates};
  });
}
function preview(request, options={}){
  assert.ok(["candidate","benchmark"].includes(request.kind),"kind must be candidate or benchmark");
  assert.ok(data.sources[request.evidence]?.url && request.rationale?.trim(),"supply a registered source and an endpoint rationale");
  const registered=data.transferSpecs.find(s=>s.id===request.bridge);
  let spec;
  if(request.kind==="candidate"){
    assert.ok(registered&&!registered.allowSingle,"a ranked candidate needs a validated bridge");
    spec=structuredClone(registered);
    const run=runs.get(request.run),id=request.model;
    assert.ok(data.models[id] && run && Number.isFinite(value(run,id,spec.source.metricId)),"missing registered observation");
    assert.ok(data.models[id].access!=="Research baseline" && [run.citation,...(run.links||[])].includes(request.evidence),"source must identify this observation");
    const known=new Set(runIds(spec.source).map(k=>runs.get(k).family));
    assert.ok(known.has(run.family),"new protocol family requires a benchmark review");
    spec.source.runIds=[...new Set([...runIds(spec.source),run.id])];
    spec.eligibleIds=[...new Set([...spec.eligibleIds,id])];
    spec.candidateRuns={...spec.candidateRuns,[id]:run.id};
    const direct=data.runs.filter(r=>runIds(spec.target).some(k=>runs.get(k).family===r.family) && Number.isFinite(value(r,id,spec.target.metricId)));
    if(direct.length)return {decision:"use direct target",model:id,runs:direct.map(r=>r.id)};
  }else{
    assert.ok(!registered||options.replay,"give a new protocol pair a new bridge ID");
    for(const k of ["behavior","population","denominator","direction","scorer","conditions","lineagePolicy"])assert.ok(request.contract?.[k]?.trim(),"missing contract "+k);
    const positive=request.pairs||[];
    uniquePairs(positive);
    const sourceIds=new Set(),targetIds=new Set(),anchorRuns={};
    for(const p of positive){
      const left=runs.get(p.sourceRun),right=runs.get(p.targetRun);
      assert.ok(left && right && Number.isFinite(value(left,p.model,request.source.metricId)) && Number.isFinite(value(right,p.model,request.target.metricId)),"unobserved anchor");
      if(left.id!==right.id)assert.ok(data.sources[p.setupSource]?.url && p.deployment?.trim(),"cross-report anchor needs deployment evidence");
      sourceIds.add(left.id);targetIds.add(right.id);anchorRuns[p.model]={source:left.id,target:right.id};
    }
    spec={id:request.bridge,ability:request.ability,source:{...request.source,runIds:[...sourceIds]},target:{...request.target,runIds:[...targetIds]},
      estimator:"local-median",anchorIds:positive.map(p=>p.model),anchorRuns,sourceIds:[request.evidence],eligibleIds:[],
      anchorFamilies:Object.fromEntries(positive.map(p=>[p.model,p.lineage])),deploymentProofs:Object.fromEntries(positive.filter(p=>p.setupSource).map(p=>[p.model,{source:p.sourceRun,target:p.targetRun,citation:p.setupSource,deployment:p.deployment}]))};
  }
  const analysis=buildAtlasTransfers(data,[spec]);
  const diagnostic=analysis.diagnostics[0];
  if(request.kind==="benchmark"){
    const external=request.external||[], anchors=diagnostic.anchors||[];
    const tests=[];
    const uniqueExternal=new Set();
    for(const test of external){
      const key=test.run+"/"+test.model; assert.ok(!uniqueExternal.has(key),"duplicate external pair");uniqueExternal.add(key);
      const run=runs.get(test.run);
      assert.ok(run && test.lineage && !spec.anchorIds.includes(test.model) &&
        !Object.values(spec.anchorRuns).some(a=>[a.source,a.target].some(id=>studyKey(runs.get(id))===studyKey(run))),"external study overlaps training");
      const source=value(run,test.model,spec.source.metricId),target=value(run,test.model,spec.target.metricId);
      assert.ok(Number.isFinite(source)&&Number.isFinite(target),"external pair needs measured cells");
      const train=anchors.filter(a=>a.family!==test.lineage);
      if(train.length<3 || source<Math.min(...train.map(a=>a.source)) || source>Math.max(...train.map(a=>a.source)))continue;
      const neighbors=train.map(a=>({...a,d:Math.abs(a.source-source)})).sort((a,b)=>a.d-b.d);
      const offsets=neighbors.filter(a=>a.d<=neighbors[2].d+1e-9).map(a=>a.target-a.source).sort((a,b)=>a-b);
      const prediction=source+(offsets[Math.floor((offsets.length-1)/2)]+offsets[Math.floor(offsets.length/2)])/2;
      tests.push({study:studyKey(run),lineage:test.lineage,model:test.model,source,target,prediction,trainingMean:train.reduce((s,a)=>s+a.target,0)/train.length});
    }
    const byStudy=Object.values(Object.groupBy(tests,t=>t.study));
    const mean=a=>a.reduce((sum,x)=>sum+x,0)/a.length;
    const mae=k=>byStudy.length?mean(byStudy.map(g=>mean(Object.values(Object.groupBy(g,r=>r.lineage)).map(rs=>mean(rs.map(t=>Math.abs(t[k]-t.target))))))):null;
    const improves=byStudy.length>=2 && tests.length===external.length && mae("prediction")<mae("source") && mae("prediction")<mae("trainingMean");
    return {decision:!diagnostic.reason && improves?"eligible for independent review":"withhold",diagnostic,tests,externalStudies:byStudy.length,
      externalMae:mae("prediction"),copyMae:mae("source"),meanMae:mae("trainingMean")};
  }
  const row=analysis.rows.find(r=>r.modelId===request.model);
  return {decision:row?.transfer.rankEligible?"eligible for independent review":"withhold",model:request.model,
    value:row?.value??null,source:request.evidence,local:row?.transfer.localValidation??null,diagnostic};
}
function uniquePairs(pairs){
  assert.ok(new Set(pairs.map(p=>p.model)).size===pairs.length && new Set(pairs.map(p=>p.lineage)).size>=3 &&
    pairs.every(p=>p.lineage?.trim()),"review distinct models and at least three independent lineages");
}
if(require.main===module){
  const file=process.argv[2];
  console.log(JSON.stringify(file?preview(JSON.parse(fs.readFileSync(path.resolve(file),"utf8"))):discover(),null,2));
}
module.exports={discover,preview};
