"use strict";

// A published average is one observation, never a set of new behavioral readings.
// Exercise every configuration and both report policies without touching the data on disk.
const assert = require("node:assert/strict");
for (const file of ["data","conditions","transfer","estimates","extensions","ranking","families","provenance"])
  require("../atlas-"+file+".js");
const data = DUPLEX_ATLAS;
const estimates = buildAtlasEstimates(data);
const active = buildAtlasRanking(data,estimates);
const separate = buildAtlasRanking(data,estimates,{disableMeans:true});
const near = (a,b) => assert.ok(Number.isFinite(a) && Number.isFinite(b) && Math.abs(a-b) < 1e-9, a+" != "+b);
const runs = new Map(data.runs.map(r=>[r.id,r]));
const group = rows=>new Map(groupAtlasVariants(rows,rows).map(g=>[g.id,g]));
const tables = new Map(data.publishedTables.map(t=>[t.id,t]));
const observation = (r,id) => r.inputs.find(i=>i.metricId===id);
const summaries = [];
const pairTable = tables.get("live12-voice");
const pairRun = runs.get("live12-overlap");
assert.deepEqual(pairTable.columns.slice(4,6).map(c=>c[0]),[
  "FDB-A · interruption and backchannel mean (%)","FDB-B · side and background mean (%)"
]);
assert.equal(pairTable.url,"https://openai.com/index/introducing-gpt-live-1-2/");
assert.equal(pairRun.family,"live12");
const has = (entry,metric)=>entry.metrics.includes(metric);
for (const s of data.transferSpecs)
  for (const endpoint of [s.source,s.target])
    assert.ok(!data.metrics[endpoint.metricId]?.aggregate,"unsplit transfer "+s.id);
for (const method of active.meanPolicies){
  assert.equal(data.metrics[method.metricId].aggregate,method.systems?"equal-four":"equal-pair");
  assert.equal(new Set(method.behaviors).size,method.systems?4:2);
  assert.ok(has(runs.get(method.runId),method.metricId));
}
for (const basis of ["mixed","measured"]) for (const repeats of ["latest","mean"]) {
  const now = active.atlasBoard(basis,repeats), before = separate.atlasBoard(basis,repeats);
  const rows = new Map(now.map(r=>[r.id,r])), old = new Map(before.map(r=>[r.id,r]));
  assert.equal(rows.size,old.size);
  const eligible = now.filter(x=>Number.isFinite(x.score) && atlasRecordTrack(x.model)==="release");
  const sources = new Set();
  let ranges=0;
  for (const r of now) {
    const previous=old.get(r.id);
    assert.ok(previous);
    assert.equal(r.measuredAxisCount,previous.measuredAxisCount);
    near(r.coverageCredit,previous.coverageCredit);
    near(r.estimatedPerformance,previous.estimatedPerformance);
    const added = r.inputs.filter(i=>i.combinedBehaviors);
    const seen = new Set();
    let earned = 0;
    for (const item of added) {
      assert.equal(item.kind,"observed");
      assert.equal(item.sourceRunId,item.runId);
      assert.equal(item.sourceMetricId,item.metricId);
      const src = runs.get(item.sourceRunId);
      const row = src.rows.find(w=>w.model===r.model.id);
      assert.ok(!row.citedFromRun && (r.config?.runIds||r.model.reportGroup?.importedRuns)?.includes(src.id));
      const source = tables.get(src.publishedTable);
      const col = source.columns.findIndex(v=>v[0]===src.sourceTableScores[item.metricId]);
      const rec = source.rows.find(w=>w[0]===row.sourceTableName);
      assert.equal(rec[col],item.raw);
      const key = [r.model.id,src.id,item.metricId].join("/");
      assert.ok(!sources.has(key),"reused "+key);sources.add(key);
      let budget = 0;
      for (const bh of item.combinedBehaviors) {
        const a = Object.values(r.abilities).find(a=>a.scenarios.some(s=>s.id===bh));
        const axis=active.boardScoreAxes.find(k=>r.abilities[k]===a);
        budget += active.axisShares[axis]/a.scenarios.length;
        const component = a.scenarios.find(s=>s.id===bh);
        assert.ok(!seen.has(bh) && component.combinedId===item.scenarioId);
        seen.add(bh);
        assert.equal(component.score,null);
        assert.equal(component.inputs.length,0);
        assert.equal(component.testCount,1);
      }
      near(item.weight,budget);
      if (item.jointFloor) {
        assert.ok(["livePair","f15Four"].includes(item.metricId));
        const pieces = Object.values(r.abilities).flatMap(a=>a.inputs).filter(i=>i.scenarioId===item.scenarioId);
        assert.equal(pieces.length,2);
        near(pieces.reduce((s,p)=>s+p.weight,0),budget);
        near(pieces.reduce((s,p)=>s+p.performancePoints,0),item.performancePoints);
      } else assert.ok(item.performancePoints>=0&&item.performancePoints<=19);
      earned += item.performancePoints;
    }
    for (const c of r.means.filter(c=>c.status==="floor")){
      ranges++;
      near(observation(r,c.metricId).performancePoints,c.awarded);
      const n=c.behaviors.length;
      assert.ok(n===2||n===4);
      const min = Math.max(0,n*c.raw-(n-1)*100), max = Math.min(100,n*c.raw);
      near(c.limits[0],.95*(min/10+(n*c.raw-min)/15));
      near(c.limits[1],.95*(max/10+(n*c.raw-max)/15));
    }
    if (Number.isFinite(previous.score)) {
      assert.ok(r.score>=previous.score-1e-8,r.id+" aggregate cannot erase a success");
      near(r.inputs.filter(i=>!i.combinedBehaviors).reduce((v,i)=>v+i.performancePoints,0)+earned+r.coverageCredit,r.score);
    }
    else assert.equal(r.score,null);
    const immutable=({contribution,performancePoints,...v})=>v;
    assert.deepEqual(r.inputs.filter(i=>!i.combinedBehaviors).map(immutable),previous.inputs.map(immutable));
    near(r.measuredWeight,previous.measuredWeight+added.reduce((sum,i)=>sum+i.weight,0));
    for(const i of r.inputs) {
      assert.ok(!data.metrics[i.metricId].aggregate || !!i.combinedBehaviors);
      assert.ok(!data.metrics[i.sourceMetricId].aggregate || !!i.combinedBehaviors);
    }
  }
  const groups=group(now), peers=group(before);
  const changed = [...groups].filter(([id,g])=>g.leader.score!==peers.get(id).leader.score);
  const moved = [...groups].filter(([id,g])=>g.rank!==peers.get(id).rank);
  summaries.push({basis,repeats,series:groups.size,entries:eligible.length,
    combined:sources.size-ranges,floors:ranges,scoreChanges:changed.map(([id,g])=>[id,peers.get(id).rank,g.rank]),rankChanges:moved.length});
  assert.equal(groups.size,peers.size);
  if (data.revision==="2026.12.20.1"){
    assert.equal(eligible.length,257);
    assert.equal(sources.size,11);
    assert.equal(ranges,4);
    assert.equal(moved.length,basis==="mixed"?45:46);
    assert.deepEqual(changed.map(([k])=>k).sort(),["gptlive11","gptlive12quip"]);
    near(rows.get("gptlive12-release").score,30/7 + .95*(91/14+100/21+2*94/21));
    assert.equal(groups.get("gptlive12").leader.id,"gptlive12-high");
    assert.equal(rows.get("gptlive12-high").means.length,0);
    assert.equal(rows.get("gptlive12-release").abilities.extensions.inputs.length,0);
    assert.ok(!rows.get("gptlive12-release").inputs.some(i=>i.metricId==="tau"));
  }
}
assert.deepEqual(active.ranked().map(r=>[r.id,r.score]),separate.ranked().map(r=>[r.id,r.score]));

// Counterexamples use isolated copies. Preserve measured zero and reject a missing,
// duplicated, copied, unresolved or configuration-incompatible claim.
function variant(edit,id="gptlive12-release",runId=pairRun.id){
  const copy=structuredClone(data), run=copy.runs.find(r=>r.id===runId);
  const cfg=copy.boardConfigurations.find(c=>c.id===id)||copy.settingJoins?.find(c=>c.id===id);
  const row=run.rows.find(r=>r.model===cfg.modelId);
  const table=copy.publishedTables.find(t=>t.id===run.publishedTable);
  const record=table.rows.find(r=>r[0]===row.sourceTableName);
  // Counterfactual fixtures isolate the aggregate arithmetic. The real
  // four-view replay above keeps the production admission policy intact.
  copy.rankAdmission=null;
  edit({copy,cfg,run,row,table,record});
  return buildAtlasRanking(copy).atlasBoard().find(r=>r.id===id);
}
// ALICE reports the number of clean resumptions, not individual rates.
// Exhaustive outcomes and equal populations are necessary to allocate the pair.
const pooled = r=>observation(r,"f15PooledResume");
const replayAlice = edit=>variant(edit,"aliceLive-fdb","f15-alice");
const pooledInput = pooled(replayAlice(()=>{}));
assert.equal(pooledInput.raw,83.5);
const alice=replayAlice(()=>{});
near(pooledInput.performancePoints,alice.abilities.continuation.performancePoints*83.5/(83.5+98));
assert.deepEqual(pooledInput.combinedBehaviors,["sideTalk","backgroundSpeech"]);
for(const edit of [
  ({record})=>{record[16]=99;record[17]=101;},
  ({record})=>{record[3]=null;record[4]=18;},
  ({record})=>{record[15]=null;},
  ({record})=>{record[10]=168;record[15]=14;record[12]=445;},
  ({record})=>{record[8]=95;record[12]=443;},
  ({record})=>{record[12]=445;},
  ({copy})=>{copy.publishedTables.find(t=>t.id==="fdb-backchannel-count").rows[0][2]=99;},
  ({row})=>{row.inferenceConfig.execution="thinking on";},
  ({row})=>{row.inferenceConfig.backend="deepseek-flash";},
  ({table,record})=>{table.rows.push([...record]);}
]) assert.equal(pooled(replayAlice(edit)),undefined);
for(const metric of ["side","bg"]){
  const r=replayAlice(({copy,cfg,run})=>{
    copy.runs.push({id:"individual",family:"f15",citation:run.citation,
      metrics:[metric],rows:[{model:cfg.modelId,values:[0]}]});
    cfg.runIds.push("individual");
  });
  assert.equal(pooled(r),undefined);
  assert.equal(observation(r,metric).raw,0);
}
const mean = r=>observation(r,"liveDistractors");
for (const raw of [0,14,50,94,100]){
  const r=variant(({row,record})=>{row.values[0]=record[4]=null; row.values[1]=record[5]=raw});
  assert.equal(mean(r).raw,raw);
  assert.equal(r.abilities.continuation.coveredScenarios,2);
  near(r.abilities.continuation.score,5+0.95*raw*.8);
}
for (const edit of [
  ({row,record})=>{row.values[1]=record[5]=null},
  ({row,record})=>{row.values[1]=record[5]=100.01},
  ({record})=>{record[5]=15},
  ({row})=>{row.citedFromRun="f15-openai"},
  ({row})=>{row.cohort="another setting"},
  ({table,record})=>{table.rows.push([...record])},
  ({copy})=>{delete copy.metrics.liveDistractors.aggregate},
  ({cfg})=>{cfg.runIds=cfg.runIds.filter(id=>id!==pairRun.id)}
]) assert.equal(mean(variant(edit)),undefined);
assert.equal(mean(variant(({record})=>{record[6]="τ-M"},"gemDuplex1")),undefined);
for(const split of [["side",0],["bg",75]]){
  const r=variant(({copy,cfg,row,record})=>{
    row.values[0]=record[4]=null;
    const [metric,value]=split;
    copy.runs.push({id:"independent",family:"f15",citation:pairRun.citation,metrics:[metric],
      rows:[{model:cfg.modelId,values:[value]}]});
    cfg.runIds.push("independent");
  });
  assert.equal(mean(r),undefined);
  assert.equal(observation(r,split[0]).raw,split[1]);
  assert.equal(r.abilities.continuation.coveredScenarios,1);
}
// The two reported percentages can range from 0 to 100 inclusive. Check
// exact zeros, reversed sensitivity weights and all feasible endpoint splits.
for (const raw of [0,14,50,94,95.5,100]) {
  const r=variant(({row,record})=>{row.values[0]=record[4]=raw;});
  const claim=r.means.find(c=>c.metricId==="livePair"), item=observation(r,"livePair");
  assert.equal(claim.status,"floor");
  assert.equal(item.raw,raw);
  const feasible=[];
  for (const x of [Math.max(2*raw-100,0),Math.min(2*raw,100),2*raw-94]) {
    const y=2*raw-x;
    if(x<0 || x>100 || y<0 || y>100)continue;
    feasible.push(.95*.16*(x*2/3+(y>=94?(y+94)/2:.8*94+.2*y)));
  }
  near(r.measuredPerformance,Math.min(...feasible));
  for (const axis of ["interrupt","continuation"]) for (const multiplier of [0,.5,1,2]) {
    const values=[];
    for(let i=0;i<=1000;i++) {
      const x=i/10,y=2*raw-x;
      if(y<0||y>100)continue;
      values.push(.95*(x*(axis==="interrupt"?multiplier:1)/10+y*(axis==="continuation"?multiplier:1)/15));
    }
    const range=active.jointLimits(raw,claim.parts,{[axis]:multiplier});
    near(range[0],Math.min(...values));near(range[1],Math.max(...values));
  }
}
for(const metric of ["interrupt","bc"]) {
  const r=variant(({copy,cfg})=>{
    copy.runs.push({id:"observed-zero",family:"f15",citation:pairRun.citation,metrics:[metric],
      rows:[{model:cfg.modelId,values:[0]}]});
    cfg.runIds.push("observed-zero");
  });
  assert.equal(observation(r,metric).raw,0);
  assert.equal(observation(r,"livePair"),undefined);
  assert.equal(r.means.find(c=>c.metricId==="livePair").status,"occupied");
  assert.equal(mean(r).raw,94);
}
for(const edit of [
  ({row})=>{row.cohort="wrong setting"},
  ({row})=>{row.citedFromRun="another run"},
  ({record})=>{record[4]=0},
  ({row,record})=>{row.values[0]=record[4]=null},
  ({row,record})=>{row.values[0]=record[4]=-1},
  ({table,record})=>{table.rows.push([...record])}
]) assert.equal(observation(variant(edit),"livePair"),undefined);
// Four-task aggregates earn the joint minimum only. The extrema for the
// two individual columns are allowed to occur at different rate splits.
const fourEdit=f=>variant(f,"mini55-duplex","mini55-four");
const fourInput=r=>observation(r,"f15Four");
const full=fourEdit(()=>{});
near(fourInput(full).performancePoints, .95*.16*(53.2*2/3+100));
near(full.abilities.interrupt.score,5+.95*53.2*2/3);
near(full.abilities.continuation.score,5+.95*(353.2-100)/3);
assert.equal(full.rawQuality,null);
assert.equal(full.measuredAxisCount,4);
assert.deepEqual(full.inputs.map(i=>i.metricId),["f15Four","pass"]);
assert.equal(full.estimatedCount,0);
for(const raw of [0,1,25,49.3,61.3,75,88.3,100]){
  const r=fourEdit(({row,record})=>{row.values[0]=record[4]=raw;});
  const sum=4*raw, lo=Math.max(0,sum-300), hi=Math.min(100,sum);
  near(fourInput(r).performancePoints,.95*.16*(lo*2/3+(sum-lo)/3));
  near(r.abilities.interrupt.score,5+.95*lo*2/3);
  near(r.abilities.continuation.score,5+.95*(sum-hi)/3);
  assert.equal(r.abilities.continuation.scenarios.filter(s=>s.score!==null).length,0);
  for(const b of r.inputs)assert.equal(b.kind,"observed");
}
for(const edit of [
  ({cfg})=>{cfg.runIds=cfg.runIds.filter(id=>id!=="mini55-four");},
  ({copy})=>{copy.metrics.f15Four.aggregate="equal-pair";},
  ({run})=>{run.sourceTableScores.f15Four="FDB v3 Pass@1 (%)";},
  ({row})=>{row.citedFromRun="f15-orig";},
  ({row})=>{delete row.inferenceConfig.sourceIds;},
  ({row})=>{row.inferenceConfig.execution="simplex";},
  ({record})=>{record[4]=88.2;},
  ({record,row})=>{record[4]=row.values[0]=null;},
  ({record,row})=>{record[4]=row.values[0]=100.1;},
  ({table,record})=>{table.rows.push([...record]);}
])assert.equal(fourInput(fourEdit(edit)),undefined);
for(const metric of ["interrupt","bc","side","bg"]){
  const r=fourEdit(({copy,cfg,run})=>{
    copy.runs.push({id:"published-split",family:"f15",citation:run.citation,
      metrics:[metric],rows:[{model:cfg.modelId,values:[0]}]});
    cfg.runIds.push("published-split");
  });
  assert.equal(fourInput(r),undefined);
  assert.equal(observation(r,metric).raw,0);
}
// Hold back real four-way splits and compare the joint bound against the
// contribution those rates support when measured separately. Isolate these
// four slots in each study, with turn-taking unknown and credit unchanged.
function hideFour(){
  const metrics=["interrupt","bc","side","bg"];
  const results=[];
  for(const run of data.runs.filter(t=>t.family==="f15" && metrics.every(m=>has(t,m))))for(const row of run.rows){
    if(row.citedFromRun || !["provider","external"].includes(roles.forRow(run.id,row.model)?.role))continue;
    if(!released.some(r=>r.model.id===row.model&&(!r.model.allowedRuns||r.model.allowedRuns.has(run.id))))continue;
    const values=metrics.map(m=>row.values[run.metrics.indexOf(m)]);
    if(!values.every(x=>Number.isFinite(x)&&x>=0&&x<=100))continue;
    const sum=values.reduce((a,b)=>a+b,0),[x,...tail]=values;
    tail.sort((a,b)=>b-a);
    const actual=.95*.16*(2*x/3+.5*tail[0]+.3*tail[1]+.2*tail[2]);
    const imputed=.95*.16*(2/3+1)*sum/4;
    const floor=active.projectPerformance([{jointFloor:true,combinedBehaviors:metrics,scenarioId:"test",raw:sum/4}],
      [{id:"test",parts:[{axis:"interrupt"},...tail.map(()=>({axis:"continuation"}))]}]).points;
    assert.ok(floor<=actual+1e-8);
    results.push({id:run.id,slack:actual-floor,over:imputed-actual});
  }
  assert.ok(results.length>0);
  return {reports:new Set(results.map(v=>v.id)).size,records:results.length,violations:results.filter(v=>v.slack< -1e-8).length,
    meanSlack:results.reduce((a,v)=>a+v.slack,0)/results.length,largestSlack:Math.max(...results.map(v=>v.slack)),
    equalSplitOverstates:results.filter(v=>v.over>1e-8).length};
}
// Recover the total, never the components, after hiding the split in other
// studies. Exclude the reporting provider, copies and unranked setups.
const roles = buildAtlasProvenance(data);
const released = active.atlasBoard().filter(row=>Number.isFinite(row.score) && atlasRecordTrack(row.model)==="release");
function mask(first,second,firstWeight,secondWeight){
  const reports = new Set(), means = [];
  let largestError=0,totalSlack=0,maxSlack=0;
  for (const run of data.runs.filter(r=>has(r,first) && has(r,second))) for (const row of run.rows) {
    if (row.citedFromRun || data.models[row.model].provider==="OpenAI" ||
        !["provider","external"].includes(roles.forRow(run.id,row.model)?.role)) continue;
    if (!released.some(r=>r.model.id===row.model && (!r.model.allowedRuns || r.model.allowedRuns.has(run.id))))continue;
    const [a,b] = [first,second].map(k=>row.values[run.metrics.indexOf(k)]);
    if (![a,b].every(Number.isFinite))continue;
    reports.add(run.id);
    const mean=(a+b)/2, actual=(a*firstWeight+b*secondWeight)*0.95;
    means.push(mean);
    const value=x=>0.95*(firstWeight*x+secondWeight*(2*mean-x));
    const low=value(Math.max(0,2*mean-100)), high=value(Math.min(100,2*mean));
    assert.ok(actual>=low-1e-9 && actual<=high+1e-9);
    totalSlack+=Math.max(0,actual-low);
    maxSlack=Math.max(maxSlack,actual-low);
    const recovered=mean*(firstWeight+secondWeight)*0.95;
    largestError=Math.max(largestError,Math.abs(actual-recovered));
    if (firstWeight===secondWeight)near(actual,recovered);
  }
  return {reports:reports.size,records:means.length,maxMean:Math.max(...means),maxErrorIfSplitEqually:largestError,meanFloorGap:totalSlack/means.length,maxFloorGap:maxSlack};
}
const masks={equal:mask("side","bg",1/15,1/15),unequal:mask("interrupt","bc",1/10,1/15)};
if (data.revision==="2026.12.20.1") {
  assert.equal(masks.equal.records,42);
  assert.equal(masks.unequal.records,46);
  assert.equal(masks.unequal.maxMean,93);
}
// Sensitivity only. Hide the uncounted QA observations and the combined
// fallback together. Refit from remaining raw cells to allow route switches.
const clone=structuredClone(data);
const uncounted=["amphVbSd","mossBbaAcc","duplexBba","famBba"];
for (const run of clone.runs) for (const row of run.rows)
  run.metrics.forEach((m,index)=>{if (uncounted.includes(m)) row.values[index]=null;});
const reduced=buildAtlasRanking(clone,buildAtlasEstimates(clone),{disableMeans:true});
const stress=summaries.map(({basis,repeats})=>{
  const orig=group(active.atlasBoard(basis,repeats)), left=group(reduced.atlasBoard(basis,repeats));
  const same=[...orig].filter(([id])=>left.has(id));
  return {basis,repeats,remaining:left.size,
    rankChanges:same.filter(([id,g])=>g.rank!==left.get(id).rank).length,
    scoreChanges:same.filter(([id,g])=>g.leader.score!==left.get(id).leader.score).length,
    first:[...left.values()].filter(g=>g.rank===1).map(g=>g.id)};
});
console.log(JSON.stringify({summaries,linearReference:masks,hiddenFour:hideFour(),stress}));
