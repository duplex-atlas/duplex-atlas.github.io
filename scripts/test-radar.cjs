"use strict";
const assert=require("node:assert/strict");
for(const file of ["data","conditions","transfer","estimates","extensions","ranking","families","radar"])
  require("../atlas-"+file+".js");

const d=DUPLEX_ATLAS,ranking=buildAtlasRanking(d,buildAtlasEstimates(d));
const keys=ranking.boardScoreAxes;
const near=(a,b)=>assert.ok(Number.isFinite(a)&&Math.abs(a-b)<1e-8,a+" differs from "+b);
assert.equal(keys.length,7);
assert.equal(keys.filter(k=>k!=="extensions").length,6);
assert.ok(!keys.includes("latency"));
function profile(score,performance=true){
  return {leader:{abilities:{sample:{score,inputs:performance?[{}]:[]}}}};
}
const stats=values=>atlasRadarStats(values.map(x=>profile(x)),["sample"]).sample;
assert.deepEqual(stats([]),{n:0,mean:null,sd:null,scalable:false});
const tiny=stats([0,10,20]);
assert.equal(atlasRadarValue(0,tiny,false),0);
assert.equal(atlasRadarValue(0,tiny,true),null);
assert.equal(atlasRadarValue(20,stats([10,10,10,10]),true),null);
const ref=atlasRadarStats([profile(null,false),profile(5,false),profile(0),profile(0),profile(20),profile(20)],["sample"]).sample;
assert.deepEqual(ref,{n:4,mean:10,sd:10,scalable:true});
assert.equal(atlasRadarValue(null,ref,true),null);
assert.equal(atlasRadarValue(10,ref,true),50);
assert.equal(atlasRadarValue(20,ref,true),70);
assert.equal(atlasRadarValue(80,ref,true),190,"the displayed value must not be clipped");
assert.equal(atlasRadarValue(0,stats([90,91,92,93]),true)<0,true);

for(const basis of ["mixed","measured"])for(const repeats of ["latest","mean"]){
  const rows=ranking.atlasBoard(basis,repeats),groups=groupAtlasVariants(rows,rows);
  const before=groups.map(g=>[g.id,g.rank,g.leader.id,g.leader.score]);
  const stats=atlasRadarStats(groups,keys);
  for(const key of keys){
    const series=new Map();
    for(const row of rows){
      if(atlasRecordTrack(row.model)!=="release" || !(row.rank>0) || !Number.isFinite(row.score))continue;
      const id=atlasVariantFor(row.model).id,prev=series.get(id);
      if(!prev||prev.score<row.score||(prev.score===row.score && row.id.localeCompare(prev.id)<0))series.set(id,row);
    }
    assert.equal(groups.length,series.size);
    const values=[...series.values()].filter(r=>r.abilities[key].inputs.length>0).map(r=>r.abilities[key].score);
    const ref=stats[key];
    assert.equal(ref.n,values.length,key);
    if(!ref.n){assert.equal(ref.mean,null);continue;}
    const mean=values.reduce((a,v)=>a+v/values.length,0);
    near(ref.mean,mean);
    near(ref.sd,Math.sqrt(values.reduce((a,v)=>a+(v-mean)**2/values.length,0)));
    if(ref.scalable){
      const scaled=values.map(v=>atlasRadarValue(v,ref,true));
      near(scaled.reduce((a,b)=>a+b,0)/ref.n,50);
      near(scaled.reduce((a,b)=>a+(b-50)**2,0)/ref.n,400);
    }
  }
  assert.deepEqual(groups.map(g=>[g.id,g.rank,g.leader.id,g.leader.score]),before);
  const record=rows.find(r=>r.id==="gptlive-indic");
  assert.ok(record && record.model.id==="gptlive" && atlasRecordTrack(record.model)==="release");
  assert.equal(record.config.runIds.length,10);
  assert.equal(new Set(record.config.runIds).size,10);
  const samples=record.config.runIds.map(id=>d.runs.find(r=>r.id===id));
  const counts={};
  for(const run of samples){
    assert.equal(run.family,"indic");
    const row=run.rows.find(x=>x.model===record.model.id);
    assert.equal(row.inferenceConfig.endpoint,"gpt-live-1");
    assert.equal(row.deploymentPath,"api");assert.equal(row.values.filter(Number.isFinite).length,9);
    assert.ok(row.inferenceConfig.sourceIds.every(id=>d.sources[id]?.url.startsWith("https://")));
    for(const other of rows)if(other!==record && other.model.id===record.model.id)
      assert.ok(!other.config?.runIds.includes(run.id),"overlapping GPT-Live setups");
  }
  for(const k of keys)if(record.abilities[k].measuredEvidence.length)counts[k]=record.abilities[k].measuredEvidence.length;
  assert.deepEqual(counts,{interrupt:10,turn:20,dialogue:10,control:30});
  assert.equal(record.measuredAxisCount,4);assert.equal(record.inputs.length,0);
  near(record.coverageCredit-record.versionCredit,20/7);
  near(record.versionCredit,0);
  assert.equal(record.rank,null);
  assert.equal(record.tier,"evidence");
  assert.equal(keys.filter(k=>record.abilities[k].otherRecords.length).length,3);
  near(record.score,record.coverageCredit);
}
// Report places describe a fixed published panel, including configurations
// without an Atlas identity. They must never be used for the radar's mean.
{
  const run=id=>d.runs.find(r=>r.id===id);
  const place=(id,model,metric)=>atlasConditions.reportStanding(d,run(id),model,metric);
  for(const [id,model,metric,value,rank,count,tied] of [
    ["ledger-memory","mini","ledgerLatest",4.3,4,5,false],
    ["ledger-memory","mini","ledgerStale",0.59,2,5,false],
    ["hallufdb-en-content","mini","hallContent",41.8,5,10,false],
    ["amphion-tau-voice","mini","amphTauOverall",10.1,9,11,false],
    ["amphion-tau-voice","mini","amphTauTel",0,9,11,true],
    ["moss-fdb1","mossLive","f10BcJsd",0.8873,2,6,false],
    ["moss-fdb3","mossLive","mossToolSuccess",51,1,6,true],
    ["moss-fdb3","mossLive","args",72.17,2,6,false],
    ["moss-tau","mossLive","mossTauPass",57.93,2,6,false]
  ]){
    const s=place(id,model,metric);
    assert.deepEqual([s.current.value,s.current.rank,s.peers.length,s.tied],[value,rank,count,tied],id+"/"+metric);
    assert.equal(s.peers.filter(p=>p.selected).length,1);
  }
  assert.deepEqual(place("moss-fdb3","mossLive").peers.map(p=>p.rank),[1,1,3,4,5,6]);
  assert.equal(place("moss-fdb1","mossLive","f10BcFreq"),null,"frequency is descriptive");
  assert.equal(place("amphion-tau-voice","qAudio31Plus"),null);
  assert.equal(place("amphion-tau-voice","mini").peers.some(p=>p.name.includes("Qwen")),false);
  assert.equal(atlasConditions.compare(run("amphion-tau-voice"),"amphTauOverall","mini","pers").status,"matched");
  assert.equal(atlasConditions.compare(run("amphion-tau-voice"),"amphTauOverall","mini","qAudio31Plus").status,"different");
  const fixture=structuredClone(run("ledger-memory"));
  const mini=fixture.rows.find(w=>w.model==="mini");
  mini.values[fixture.metrics.indexOf("ledgerLatest")]=99;
  assert.equal(atlasConditions.reportStanding(d,fixture,"mini"),null,"wrong source cell");
  assert.equal(atlasConditions.reportStanding(d,fixture,"lychee","ledgerLatest")?.peers.length,5);
  mini.citedFromRun="reprint";
  assert.equal(atlasConditions.reportStanding(d,fixture,"mini","ledgerStale"),null);
}
console.log("Verified radar references, missing scores, within-report ranks and the ten IndicFDB assignments under four ranking policies.");
