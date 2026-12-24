"use strict";
// Independent application of a previously published rule to later additions
// to Atlas. These papers need not have been published later. No parameter,
// anchor, threshold or existing forecast is changed by this analysis.
const assert=require("node:assert/strict"),crypto=require("node:crypto");
const {evaluate,studyAdditions}=require("./study-addition.cjs");
const policies=require("../research/replications.json");
const digest=r=>crypto.createHash("sha256").update(JSON.stringify(r)).digest("hex");
const round=x=>Number.isFinite(x)?Number(x.toFixed(5)):null;
const mean=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:null;
const index=(rows,key)=>new Map(rows.map(x=>[x[key],x]));
function replay(d,registry) {
  const {reference,bridge,batches,metrics,exclusions=[]}=registry;
  assert.match(reference,/^\d{4}\.\d\d\.\d\d\.\d+$/);
  const base=require("../research/releases/"+reference+".json");
  const frozen=base.approvals.find(t=>t.id===bridge);
  const current=d.transferSpecs.find(t=>t.id===bridge);
  assert.ok(frozen?.external?.passed && frozen.anchors.length>=3,"No approved comparator for "+bridge);
  assert.ok(metrics.length===2 && new Set(metrics).size===2 && metrics.every(id=>d.metrics[id]),"Missing endpoint definitions");
  if(current)assert.deepEqual([current.source.metricId,current.target.metricId],metrics,"Use a new ID for a changed endpoint");
  const p=atlasTransferProtocol(d),runs=index(d.runs,"id"),old=index(base.manifest.runs,"id");
  const anchors=frozen.anchors.map(a=>({modelId:a.id,family:a.lineage,source:a.x,target:a.y}));
  const historical=frozen.external.tests;
  const training=new Set(),seen=new Set(historical.flatMap(t=>t.studies));
  for(const a of frozen.anchors) {
    for(const [run,metric,expected] of [[a.source,metrics[0],a.x],[a.target,metrics[1],a.y]]) {
      const origin=p.original(run,a.id,metric);
      assert.ok(origin,"Cannot trace original training source");
      assert.equal(origin.value,expected,"Training data changed. Version the correction and preserve the old observations");
      training.add(origin.study);
    }
  }
  // Reproduce every historical prediction, including boundary ties, from
  // the frozen anchors before computing new errors.
  for(const t of historical) {
    const train=anchors.filter(a=>a.family!==t.lineage);
    const fit=evaluate(train,t.source);
    assert.ok(Math.abs(fit.prediction-t.prediction)<1e-9,"Frozen prediction mismatch for "+t.id);
    assert.ok(Math.abs(mean(train.map(a=>a.target))-t.trainingMean)<1e-9);
  }
  const declared=new Set(),deployments=new Set(),studies=new Map(),cases=[];
  const excluded=new Map(),revisions=new Set();
  for(const x of exclusions) {
    const r=runs.get(x.run);
    assert.ok(r&&metrics.every(k=>r.metrics.includes(k))&&r.rows.some(row=>row.model===x.model),"Unknown excluded observation");
    const key=x.run+"/"+x.model;
    assert.ok(!excluded.has(key)&&x.reason?.trim()&&d.sources[x.evidence]?.url,"Invalid exclusion "+key);
    assert.equal(x.hash,digest(r),"Reassess a changed exclusion "+key);
    excluded.set(key,x);
  }
  for(const batch of batches) {
    assert.ok(d.changes.some(c=>c.id===batch.revision)&&batch.revision!==reference&&!revisions.has(batch.revision),"Invalid replication batch");
    revisions.add(batch.revision);
    assert.ok(batch.note?.trim()&&Object.values(batch.runs).some(ms=>ms.length),"Document a nonempty replication batch");
    if(batch.amendedIn){
      const later=d.changes.findIndex(c=>c.id===batch.amendedIn);
      assert.ok(later>=0 && later<d.changes.findIndex(c=>c.id===batch.revision),"Amendments must identify a later Atlas release");
    }
    assert.ok(batch.evidence.length&&batch.evidence.every(k=>d.sources[k]?.url));
    for(const [id,models] of Object.entries(batch.runs)) {
      const run=runs.get(id);
      assert.ok(run&&!declared.has(id),"Missing or repeated replication run "+id);
      declared.add(id);
      const admitted=run.rows.filter(r=>!excluded.has(id+"/"+r.model));
      assert.deepEqual(admitted.map(r=>r.model).sort(),models.slice().sort(),"Review every row of "+id);
      for(const row of admitted) {
        const model=row.model;
        const x=p.cell(id,model,metrics[0]),y=p.cell(id,model,metrics[1]);
        assert.ok(x&&y&&x.study===y.study&&!x.copy&&!y.copy,"Review original pair "+id+"/"+model);
        assert.ok([x.value,y.value].every(z=>z>=0&&z<=100),"Check percent scale");
        assert.ok(!training.has(x.study)&&!seen.has(x.study),"Study already used in training or original validation");
        assert.ok(!anchors.some(a=>a.modelId===model),"Calibration model in independent cohort");
        const earlier=studies.get(x.study);
        assert.ok(!earlier||earlier===batch.revision,"One publication cannot be counted as two batches");
        studies.set(x.study,batch.revision);
        const scopes=d.boardConfigurations.filter(c=>c.modelId===model&&c.runIds.includes(id));
        assert.ok(scopes.length<=1,"Ambiguous deployment "+id);
        const setup=scopes[0]?.id||"default",key=[x.study,model,setup].join("/");
        assert.ok(!deployments.has(key),"Repeated deployment within a paper "+key);
        deployments.add(key);
        const lineage=p.lineage(model);
        assert.ok(lineage&&d.models[model].provider);
        cases.push({id:id+"/"+model,revision:batch.revision,model,setup,study:x.study,lineage,
          provider:d.models[model].provider,source:x.value,target:y.value,urls:[x.url]});
      }
    }
  }
  // A new paired row may never be silently omitted, even when the new
  // model is not eligible for a missing-target prediction.
  const pending=[];
  for(const r of d.runs) {
    if(!metrics.every(k=>r.metrics.includes(k)))continue;
    if(old.get(r.id)?.hash===digest(r)||declared.has(r.id))continue;
    if(r.rows.some(row=>!excluded.has(r.id+"/"+row.model)&&metrics.every(k=>Number.isFinite(row.values[r.metrics.indexOf(k)]))))
      pending.push(r.id);
  }
  assert.deepEqual(pending,[],"Review paired results for "+bridge+" in research/replications.json");
  function trial(useProvider=false){
    const tests=[],abstentions=[];
    for(const point of cases){
      const lineage=useProvider?point.provider:point.lineage;
      const train=anchors.filter(a=>(useProvider?d.models[a.modelId].provider:a.family)!==lineage);
      const fit=evaluate(train,point.source);
      const t={...point,lineage,trainingCount:train.length,
        trainRange:[Math.min(...train.map(a=>a.source)),Math.max(...train.map(a=>a.source))]};
      if(fit.reason)abstentions.push({...t,reason:fit.reason});
      else tests.push({...t,...fit,trainingMean:mean(train.map(a=>a.target))});
    }
    return {tests,abstentions};
  }
  function stats(tests){
    const mae=k=>round(p.macro(tests,k));
    const prediction=mae("prediction"),copy=mae("source"),trainingMean=mae("trainingMean");
    return {n:tests.length,studies:new Set(tests.map(t=>t.study)).size,lineages:new Set(tests.map(t=>t.lineage)).size,
      prediction,copy,trainingMean,gain:tests.length?round(p.macro(tests,"source")-p.macro(tests,"prediction")):null,
      beatsBoth:tests.length>0&&prediction<copy&&prediction<trainingMean};
  }
  const {tests,abstentions}=trial(),all=historical.concat(tests),simple=trial(true);
  const newGroups=[...studies.keys()];
  const perStudy=newGroups.map(study=>({study,url:cases.find(t=>t.study===study).urls[0],
    attempted:cases.filter(t=>t.study===study).length,...stats(tests.filter(t=>t.study===study))}));
  const perBatch=batches.map(b=>({revision:b.revision,...(b.amendedIn?{amendedIn:b.amendedIn}:{}),
    attempted:cases.filter(t=>t.revision===b.revision).length,
    ...stats(tests.filter(t=>t.revision===b.revision))}));
  // A newly read study can contain previously evaluated checkpoints. Separate
  // those cases without counting either of the new KAME backends as a new family.
  const aliases=registry.historicalAliases||{};
  for(const [id,model] of Object.entries(aliases)){
    const row=historical.find(t=>t.id===id);
    assert.ok(row&&d.models[model]&&row.lineage===p.lineage(model),"Review historical identity "+id);
  }
  const priorModels=new Set(historical.map(t=>aliases[t.id]||t.model));
  const priorFamilies=new Set(historical.map(t=>t.lineage));
  function subset(select){
    const selected=cases.filter(select);
    return {attempted:selected.length,ids:selected.map(t=>t.id),...stats(tests.filter(select))};
  }
  const overlap={historicalAliases:aliases,
    priorModel:subset(t=>priorModels.has(t.model)),
    unseenModel:subset(t=>!priorModels.has(t.model)),
    unseenLineage:subset(t=>!priorFamilies.has(t.lineage))};
  const additions=studyAdditions({anchors,external:{studies:new Set(all.map(t=>t.study)).size,tests:all}})
    .filter(r=>newGroups.includes(r.block));
  const fresh=stats(tests),latest=perBatch.at(-1);
  const passes=stat=>stat?.beatsBoth&&stat.studies>=2&&stat.lineages>=2;
  return {reference,bridge,metrics,exclusions,attempted:cases.length,previous:stats(historical),fresh,combined:stats(all),
    latest,perBatch,perStudy,tests,abstentions,additions,overlap,byProvider:{...stats(simple.tests),abstentions:simple.abstentions.length},
    // A screen can flag a problem. It never authorizes changing the pool.
    reviewNeeded:cases.length>0&&(abstentions.length>0||!passes(fresh)||!passes(latest))};
}
function replications(d,registry=policies) {
  const records=registry.map(r=>replay(d,r));
  assert.equal(new Set(records.map(r=>r.bridge)).size,records.length,"Duplicate replication policy");
  // The first release of a new bridge has no previously published cohort.
  // Require its registry as soon as an earlier approved snapshot exists.
  const prior=d.changes.filter(c=>c.id!==d.revision&&/^\d{4}\.\d\d\.\d\d\.\d+$/.test(c.id))
    .map(c=>"../research/releases/"+c.id+".json").filter(id=>require("node:fs").existsSync(require("node:path").join(__dirname,id)));
  for(const spec of d.transferSpecs.filter(s=>!s.allowSingle&&s.estimator==="local-median"))
    if(prior.some(id=>require(id).approvals?.some(a=>a.id===spec.id&&a.external?.passed)))
      assert.ok(records.some(r=>r.bridge===spec.id),"Missing follow-up registry for "+spec.id);
  return records;
}
module.exports={replications,replay};
if(require.main===module){
  for(const f of ["data","conditions","transfer"])require("../atlas-"+f+".js");
  const results=replications(DUPLEX_ATLAS);
  if(process.argv.includes("--json"))console.log(JSON.stringify(results,null,2));
  else for(const r of results)console.log(JSON.stringify({bridge:r.bridge,reviewNeeded:r.reviewNeeded,
    previous:r.previous,fresh:r.fresh,abstentions:r.abstentions.length,combined:r.combined,byProvider:r.byProvider}));
}
