"use strict";
// All numeric observations come from the public run registry. A proposal names cells.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
for(const f of ["atlas-data","atlas-conditions","atlas-transfer","atlas-families"])require("../"+f+".js");
const data=DUPLEX_ATLAS,runs=new Map(data.runs.map(r=>[r.id,r]));
const protocol=atlasTransferProtocol(data);
const runIds=e=>e.runIds||[e.runId];
const validEvidence=(run,id,source)=>data.sources[source]?.url &&
  [run.citation,...(run.links||[]),...Object.values(run.metricSources||{}),...(data.models[id]?.sources||[])].includes(source);
const measured=(spec,id)=>{
  const families=new Set(runIds(spec.target).map(k=>runs.get(k).family));
  return data.runs.filter(r=>families.has(r.family)&&protocol.cell(r.id,id,spec.target.metricId)).map(r=>r.id);
};
const decisions=require("../research/candidate-decisions.json");
const keyOf=(bridge,run,model)=>[bridge,run,model].join("/");
const reviews=new Map();
for(const entry of decisions){
  const {bridge,run,observations,sources,metric,reason,decision}=entry;
  assert.ok(["rank","research","diagnostic","withhold"].includes(decision) && reason?.trim() && Object.keys(observations).length);
  assert.ok(sources.length && sources.every(source=>data.sources[source]?.url?.startsWith("https://")));
  for(const [model,raw] of Object.entries(observations)){
    const key=keyOf(bridge,run,model);
    assert.ok(!reviews.has(key),"duplicate review "+key);
    reviews.set(key,{decision,reason,sources,metric,raw});
  }
}
function checkCandidates(rows,records=discover()){
  const pending=new Set(reviews.keys()),result=[];
  const transfers=buildAtlasTransfers(data);
  const inputs=rows.flatMap(r=>r.inputs.filter(i=>i.kind==="estimated" && atlasRecordTrack(r.model)==="release")
    .map(i=>keyOf(i.estimateId,i.sourceRunId,r.model.id)));
  for(const {bridge,candidates} of records){
    for(const {model,sourceRun,metric,state} of candidates){
      if(state==="target measured")continue;
      const key=keyOf(bridge,sourceRun,model),review=reviews.get(key);
      assert.ok(review,"review the newly available input "+key+" in research/candidate-decisions.json");
      assert.ok(pending.delete(key),"duplicate input "+key);
      const cell=protocol.cell(sourceRun,model,metric);
      assert.ok(cell && review.metric===metric && review.sources.includes(cell.citation) && cell.value===review.raw,
        "the source observation changed. Revisit "+key);
      const transfer=transfers.rows.find(r=>r.id===bridge && r.modelId===model && r.transfer.source.runId===sourceRun);
      const registry=data.transferSpecs.find(s=>s.id===bridge);
      const scope=atlasRecordTrack({...data.models[model],id:model});
      const ranked=inputs.includes(key);
      if(review.decision==="rank"){
        assert.ok(ranked && transfer?.transfer.rankEligible && scope==="release","no supported score for "+key);
      }else{
        assert.ok(!ranked,"unapproved score for "+key);
        if(review.decision==="withhold"){
          assert.ok(!transfer && (!registry.eligibleIds?.includes(model) ||
            (registry.candidateRuns?.[model] && registry.candidateRuns[model]!==sourceRun)),"withheld observation entered the estimator "+key);
        }else if(review.decision==="diagnostic"){
          assert.ok(transfer && !transfer.transfer.rankEligible,"diagnostics cannot silently become approved estimates "+key);
        }else assert.ok(scope!=="release" && scope!=="pending","review the display track for "+key);
      }
      result.push({key,...review,ranked,estimate:transfer?.value??null});
    }
  }
  assert.ok(inputs.every(key=>reviews.get(key)?.decision==="rank"),"missing an explicit decision for a scored transfer");
  assert.equal(pending.size,0,"retire decisions for superseded or missing inputs "+[...pending].join(", "));
  return result;
}
function discover(){
  return data.transferSpecs.map(spec=>{
    const eligible=new Set(spec.eligibleIds||[]),candidates=[];
    for(const run of runs.values()){
      const metric=spec.candidateComplements?.[run.id] || spec.source.metricId;
      if(!run.metrics.includes(metric))continue;
      for(const r of run.rows){
        const c=protocol.cell(run.id,r.model,metric);
        if(!c || data.models[r.model].access==="Research baseline")continue;
        const state=measured(spec,r.model).length?"target measured":eligible.has(r.model)?"already registered":
          spec.allowSingle?"one anchor, diagnostic only":"review behavior, identity and setup";
        const prior=reviews.get(keyOf(spec.id,run.id,r.model));
        candidates.push({model:r.model,sourceRun:run.id,metric,value:c.value,sourceUrl:c.url,attributedTo:c.copy,state,
          review:prior?.decision??null,reason:prior?.reason??null,requiresReview:state==="target measured"?!!prior:
            (!prior||prior.metric!==metric||prior.raw!==c.value||!prior.sources.includes(c.citation))});
      }
    }
    return {bridge:spec.id,candidates};
  });
}

function validatePair(p,request){
  const left=runs.get(p.sourceRun),right=runs.get(p.targetRun);
  const a=protocol.cell(p.sourceRun,p.model,request.source.metricId);
  const b=protocol.cell(p.targetRun,p.model,request.target.metricId);
  assert.ok(a && b && !a.copy && !b.copy,"use original, measured source and target cells");
  assert.ok([a,b].every(c=>c.value>=0 && c.value<=100),"observations must be percentages");
  assert.ok(data.models[p.model]?.access!=="Research baseline","a baseline cannot calibrate a release");
  assert.equal(p.lineage,protocol.lineage(p.model),"lineage must match the public registry");
  if(left.id!==right.id){
    assert.ok(p.deployment?.trim() && (validEvidence(left,p.model,p.setupSource) ||
      validEvidence(right,p.model,p.setupSource)),"cross-report pairs require documented deployment evidence");
  }
  return [a,b];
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
    const complement=spec.candidateComplements?.[request.run];
    const cell=protocol.cell(request.run,id,complement||spec.source.metricId);
    assert.ok(data.models[id] && cell,"missing registered observation");
    assert.ok(data.models[id].access!=="Research baseline" && validEvidence(run,id,request.evidence) &&
      (request.evidence===cell.citation || run.links?.includes(request.evidence)),"source must identify this observation");
    const direct=measured(spec,id);
    if(direct.length)return {decision:"use direct target",model:id,runs:direct};
    const reservation=reviews.get(keyOf(spec.id,request.run,id));
    if(reservation?.decision==="withhold")return {decision:"withhold",model:id,value:null,reason:reservation.reason};
    const known=new Set(runIds(spec.source).map(k=>runs.get(k).family));
    assert.ok(complement || known.has(run.family),"new protocol family requires a benchmark review");
    if(!complement)spec.source.runIds=[...new Set([...runIds(spec.source),run.id])];
    spec.eligibleIds=[...new Set([...spec.eligibleIds,id])];
    spec.candidateRuns={...spec.candidateRuns,[id]:run.id};
  }else{
    assert.ok(!registered||options.replay,"give a new protocol pair a new bridge ID");
    assert.ok(/^[a-zA-Z0-9_-]+$/.test(request.bridge),"invalid bridge ID");
    for(const k of ["behavior","population","denominator","direction","scorer","conditions","lineagePolicy"])
      assert.ok(request.contract?.[k]?.trim(),"missing contract "+k);
    assert.ok(["interrupt","continuation","turn","dialogue","tools","control","extensions"].includes(request.ability),"unknown ability");
    const a=data.metrics[request.source.metricId],b=data.metrics[request.target.metricId];
    assert.ok(a?.unit==="%" && b?.unit==="%" && a.direction===b.direction &&
      a.direction===request.contract.direction,"contract direction or scale disagrees with the registered metrics");
    const positive=request.pairs||[];
    assert.ok(positive.length>=4 && new Set(positive.map(p=>p.model)).size===positive.length,
      "the three-neighbor rule needs at least four distinct models for holdout testing");
    const training=new Set(),anchorRuns={},proofs={},families={};
    for(const p of positive){
      const cells=validatePair(p,request);
      for(const c of cells)training.add(c.study);
      families[p.model]=p.lineage;
      anchorRuns[p.model]={source:p.sourceRun,target:p.targetRun};
      if(p.sourceRun!==p.targetRun)proofs[p.model]={...anchorRuns[p.model],citation:p.setupSource,deployment:p.deployment};
    }
    assert.ok(training.has(protocol.studyKey(data.sources[request.evidence].url)),"proposal must identify a calibration study");
    assert.equal(new Set(Object.values(families)).size,positive.length,"use a single prespecified representative per training lineage");
    const external=(request.external||[]).map(test=>{
      const p={...test,sourceRun:test.sourceRun||test.run,targetRun:test.targetRun||test.run};
      assert.ok(!Object.hasOwn(families,p.model),"external study overlaps training");
      const cells=validatePair(p,request);
      assert.ok(cells.every(c=>!training.has(c.study)),"external study overlaps training");
      return p;
    });
    // Public tables used without model profiles need a fixed mapping in the
    // canonical dataset. An unreviewed file cannot set its own column scale.
    if(request.externalTable){
      assert.ok(options.replay && registered,"raw-table mapping requires an approved registry entry");
      assert.deepEqual(request.externalTable,registered.externalChecks?.table);
    }
    const endpoint=(key,run)=>({...request[key],runIds:[...new Set(positive.map(p=>p[run]))]});
    spec={id:request.bridge,ability:request.ability,source:endpoint("source","sourceRun"),target:endpoint("target","targetRun"),
      estimator:"local-median",anchorIds:positive.map(p=>p.model),anchorRuns,sourceIds:[request.evidence],eligibleIds:[],
      anchorFamilies:families,deploymentProofs:proofs,externalChecks:{pairs:external,table:request.externalTable}};
  }
  const analysis=buildAtlasTransfers(data,[spec]),diagnostic=analysis.diagnostics[0];
  if(request.kind==="benchmark"){
    const e=diagnostic.external;
    return {decision:e?.passed?"eligible for independent review":"withhold",diagnostic,tests:e?.tests||[],
      studyAdditions:require("./study-addition.cjs").studyAdditions(diagnostic),
      abstentions:e?.rejected||[],externalStudies:e?.studies||0,externalMae:e?.mae??null,
      copyMae:e?.copy??null,meanMae:e?.targetMean??null};
  }
  const row=analysis.rows.find(r=>r.modelId===request.model);
  const scope=atlasRecordTrack({id:request.model,access:data.models[request.model].access});
  return {decision:row?.transfer.rankEligible && scope==="release"?"eligible for independent review":"withhold",
    model:request.model,scope,value:row?.value??null,source:request.evidence,
    local:row?.transfer.localValidation??null,diagnostic};
}
if(require.main===module){
  const file=process.argv[2];
  if(file==="--check"){
    for(const name of ["estimates","extensions","ranking"])require("../atlas-"+name+".js");
    const records=checkCandidates(buildAtlasRanking(data,buildAtlasEstimates(data)).atlasBoard());
    console.log(JSON.stringify(Object.fromEntries(Object.entries(Object.groupBy(records,r=>r.decision)).map(([k,v])=>[k,v.length]))));
  }else console.log(JSON.stringify(file?preview(JSON.parse(fs.readFileSync(path.resolve(file),"utf8"))):discover(),null,2));
}
module.exports={discover,preview,checkCandidates};
