"use strict";
// Reproduce the study-level error, acquisition and leaderboard sensitivity
// analyses without network calls. All inputs are versioned public cells.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
for(const f of ["data","conditions","estimates","transfer","extensions","ranking","families"])require("../atlas-"+f+".js");
const {afterWithdrawal}=require("./audit-admission.cjs");
const d=DUPLEX_ATLAS, protocol=atlasTransferProtocol(d);
// Normalize a tiny negative delta rounded to -0 before JSON serializes it as 0.
const round=x=>Number.isFinite(x)?Number(x.toFixed(5))+0:null;
const avg=xs=>xs.length?xs.reduce((a,b)=>a+b,0)/xs.length:null;
const median=xs=>{const sorted=xs.slice().sort((a,b)=>a-b);return sorted.length?avg([sorted[(sorted.length-1)>>1],sorted[sorted.length>>1]]):null;};
const runById=new Map(d.runs.map(r=>[r.id,r]));
const arm=buildAtlasTransfers(d).diagnostics.find(t=>t.id==="transferCandorFromSynthetic");
const audits=arm.external;
assert.ok(audits.tests.every(t=>t.neighbors.every(id=>protocol.lineage(id)!==t.lineage)));
const anchors=arm.anchors;
const errors=tests=>Object.fromEntries(["prediction","source","trainingMean"].map(key=>[key,round(protocol.macro(tests,key))]));
function groupedEstimates(cases,unit){
  const key=unit==="study"?"lineage":"study";
  const perBlock=Object.entries(Object.groupBy(cases,t=>t[unit])).map(([id,items])=>{
    const blocks=Object.values(Object.groupBy(items,t=>t[key]));
    const mae=metric=>avg(blocks.map(xs=>avg(xs.map(t=>Math.abs(t.target-t[metric])))));
    return {id,count:items.length,learned:mae("prediction"),copy:mae("source"),targetMean:mae("trainingMean")};
  });
  const deltas=perBlock.map(v=>v.copy-v.learned), point=avg(deltas);
  // Enumerate all ordered paired cluster resamples for small studies. The
  // larger-registry path uses a fixed integer PRNG and a fixed resample count.
  let seed=381937;
  const random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
  function distribution(k,fn){
    const n=k**deltas.length,exact=n<=1000000;
    const values=Array.from({length:exact?n:100000},(_,j)=>{
      let index=j;
      const draw=()=>{if(!exact)return Math.floor(random()*k);const x=index%k;index=Math.floor(index/k);return x;};
      return avg(deltas.map((x,i)=>fn(x,i,draw())));
    }).sort((a,b)=>a-b);
    return {values,exact};
  }
  const bootstrap=distribution(deltas.length,(_a,_b,j)=>deltas[j]);
  const flip=distribution(2,(value,_i,j)=>j?value:-value);
  const p=flip.values.filter(x=>Math.abs(x)>=Math.abs(point)-1e-10).length/flip.values.length;
  const omit=perBlock.map((v,i)=>({id:v.id,gain:round(avg(deltas.filter((_,j)=>i!==j)))}));
  return {unit,blocks:perBlock.length,better:deltas.filter(v=>v>1e-9).length,tied:deltas.filter(v=>Math.abs(v)<=1e-9).length,
    learned:round(avg(perBlock.map(v=>v.learned))),
    copy:round(avg(perBlock.map(v=>v.copy))),targetMean:round(avg(perBlock.map(v=>v.targetMean))),gain:round(point),
    bootstrap:{exact:bootstrap.exact,draws:bootstrap.values.length,percentile95:[0.025,0.975].map(p=>round(bootstrap.values[Math.floor(p*(bootstrap.values.length-1))]))},
    signFlip:{exact:flip.exact,draws:flip.values.length,twoSidedP:round(p)},leaveOneBlockOut:omit,
    groups:perBlock.map(b=>({...b,learned:round(b.learned),copy:round(b.copy),targetMean:round(b.targetMean)}))};
}
function transferTest(id,a,b,include=()=>true){
  const run=runById.get(id), tests=[],abstentions=[];
  for(const row of run.rows.filter(include)){
    const model=row.model,lineage=protocol.lineage(model);
    const x=protocol.cell(id,model,a),y=protocol.cell(id,model,b);
    if(!(x && y) || x.copy || y.copy){abstentions.push({model,reason:"missing or cited"});continue;}
    const train=anchors.filter(t=>t.family!==lineage && t.modelId!==model)
      .map(t=>({...t,distance:Math.abs(t.source-x.value)})).sort((a,b)=>a.distance-b.distance);
    const item={study:x.study,model,lineage,source:x.value,target:y.value};
    if(train.length<3 || !train.some(a=>a.source<=x.value) || !train.some(a=>a.source>=x.value)){
      abstentions.push({...item,reason:"outside training support"});continue;
    }
    const nearest=train.filter(t=>t.distance<=train[2].distance+1e-9);
    const prediction=x.value+median(nearest.map(t=>t.target-t.source));
    if(prediction<0||prediction>100){abstentions.push({...item,reason:"outside scale"});continue;}
    tests.push({...item,prediction,trainingMean:avg(train.map(t=>t.target)),neighbors:nearest.map(a=>a.modelId)});
  }
  return {id,source:d.sources[run.citation].url,metrics:[a,b],supported:tests.length,mae:errors(tests),tests,abstentions};
}
const stress=[
  transferTest("amphion-fdb1","amphSyntheticPause","amphCandorPause"),
  transferTest("f10-raon","raonPauseSynTOR","raonPauseCandorTOR"),
  transferTest("moss-fdb1","pauseSynTOR","pauseCandorTOR",r=>r.model==="seedOpenMoss"),
  transferTest("f10-diffuplex","pauseSynTOR","pauseCandorTOR",r=>d.models[r.model].access==="Research baseline"),
  transferTest("f10-moshirag","pauseSynTOR","pauseCandorTOR",r=>r.model==="moshiRagFt")
];

function build(data=d,mode="mixed",reverseRoutes=false,repeat="mean"){
  const r=buildAtlasRanking(data, mode==="measured"?{rows:[]}:buildAtlasEstimates(data),{reverseRoutes});
  const results=r.atlasBoard(mode,repeat);
  const rows=data===d?results:afterWithdrawal(data,results);
  const groups=groupAtlasVariants(rows,rows);
  return new Map(groups.map(g=>[g.id,g]));
}
const main=build(),direct=build(d,"measured");
assert.equal(main.size,direct.size);
const boardDiff=(a,b)=>{
  const delta=[],absent=[],entrants=[];
  let reversed=0,nPairs=0,tieChanges=0;
  for(const [id,v] of b)if(!a.has(id))entrants.push(id);
  const shared=[];
  for(const [id,g] of a){
    const other=b.get(id);
    if(!other){absent.push(id);continue;}
    const change=round(other.leader.score-g.leader.score);
    if(change || other.rank!==g.rank || other.leader.id!==g.leader.id)
      delta.push({id,points:change,rank:g.rank,after:other.rank,from:g.leader.id,to:other.leader.id});
    for (const [prev,now] of shared){
      const sign=(prev.rank-g.rank)*(now.rank-other.rank);
      if(sign<0)reversed++;
      if((prev.rank===g.rank)!==(now.rank===other.rank))tieChanges++;
      nPairs++;
    }
    shared.push([g,other]);
  }
  return {entered:entrants,absent,changedRanks:delta.filter(v=>v.rank!==v.after).length,changedPoints:delta.filter(v=>v.points).length,
    changedRecord:delta.filter(v=>v.from!==v.to).length,reversed,tieChanges,nPairs,delta};
};
const scoreEngine=buildAtlasRanking(d,buildAtlasEstimates(d));
const reconsider=(r,inputs)=>scoreEngine.projectPerformance(inputs,r.means).points;
const availablePoints=inputs=>inputs.reduce((s,i)=>s+(i.jointFloor?
  scoreEngine.jointLimits(i.raw,i.combinedBehaviors.map(id=>{
    const a=scoreEngine.boardScoreAxes.find(x=>scoreEngine.boardScenarios[x].some(b=>b.id===id));
    return {axis:a,weight:scoreEngine.axisShares[a]/scoreEngine.boardScenarios[a].length};
  }))[0]:.95*i.weight*i.score),0);
function estimateBounds(){
  const ranges=[];
  for(const [id,g] of main){
    const bound=(r,value)=>r.coverageCredit+reconsider(r,r.inputs.map(i=>i.kind==="estimated"?{...i,score:value}:i));
    const eligible=g.members.filter(r=>r.tier==="composite");
    const lower=eligible.map(r=>bound(r,0)),upper=eligible.map(r=>bound(r,100));
    ranges.push({id,rank:g.rank,score:g.leader.score,low:Math.max(...lower),high:Math.max(...upper)});
  }
  const above=(a,b)=>Number(a.toFixed(1))>Number(b.toFixed(1));
  return ranges.map(v=>({...v,score:round(v.score),low:round(v.low),high:round(v.high),
    best:1+ranges.filter(x=>x.id!==v.id&&above(x.low,v.high)).length,
    worst:1+ranges.filter(x=>x.id!==v.id&&above(x.high,v.low)).length}));
}
// Keep card metadata and identities fixed. Each source deletion removes all
// cells from that publication, all attributable copies, and table-only credits.
function exposure(){
  const sources=new Map();
  const register=(key,url,cell)=>{
    if(!key || !url)return;
    if(!sources.has(key))sources.set(key,{urls:new Set(),cells:new Set()});
    const value=sources.get(key);
    value.urls.add(url);
    if(cell)value.cells.add(cell);
  };
  for(const r of d.runs)for(const row of r.rows)for(const [i,metric] of r.metrics.entries()){
    if(!Number.isFinite(row.values[i]))continue;
    const key=r.id+"/"+row.model+"/"+metric;
    const url=d.sources[r.metricSources?.[metric]||r.citation].url;
    register(protocol.studyKey(url),url,key);
    // A copied measurement cannot reappear when the original study is removed.
    if(row.citedFromRun){
      const prev=runById.get(row.citedFromRun);
      if(!prev)continue;
      const ref=d.sources[prev.metricSources?.[metric]||prev.citation].url;
      register(protocol.studyKey(ref),ref,key);
    }
  }
  for (const t of d.publishedTables)register(protocol.studyKey(t.url),t.url);
  const servingUrl=d.sources.dailyServing?.url;
  register(protocol.studyKey(servingUrl),servingUrl);
  const influence=[];
  const directOriginal=buildAtlasRanking(d,buildAtlasEstimates(d)).atlasBoard("measured","mean");
  assert.deepEqual(groupAtlasVariants(directOriginal,directOriginal).map(g=>[g.id,g.rank,g.leader.score]),
    [...direct].map(([id,g])=>[id,g.rank,g.leader.score]),"estimates must not enter the direct-only board");
  for(const [key,{urls,cells}] of sources) {
    const reduced={...d,runs:d.runs.map(r=>({...r,rows:r.rows.map(row=>({...row,values:row.values.map((x,i)=>
      cells.has(r.id+"/"+row.model+"/"+r.metrics[i])?null:x)}))})),
      publishedTables:d.publishedTables.map(t=>protocol.studyKey(t.url)===key?{...t,rows:[]}:t),
      servingComparison:key===protocol.studyKey(servingUrl)?null:d.servingComparison};
    const after=build(reduced,"measured");
    const diff=boardDiff(direct,after);
    const top=[...after.values()].filter(g=>g.rank===1).map(g=>g.id);
    const largest=diff.delta.filter(t=>t.points).sort((a,b)=>Math.abs(b.points)-Math.abs(a.points)||a.id.localeCompare(b.id,"en"))[0];
    const topTenLost=[...direct.keys()].filter(id=>direct.get(id).rank<=10 && (after.get(id)?.rank??Infinity)>10);
    const details=diff.delta.filter(t=>t.points || t.from!==t.to);
    // A peer can move without its own score changing. Keep these shifts so
    // every direct-only withdrawal rank can be reconstructed offline.
    const moved=Object.fromEntries(diff.delta.filter(t=>t.rank!==t.after).map(t=>[t.id,t.after]));
    influence.push({study:key,source:[...urls][0],observations:cells.size,top,topTenLost,absent:diff.absent,
      entrants:diff.entered,changedRanks:diff.changedRanks,changedPoints:diff.changedPoints,changedRecord:diff.changedRecord,
      reversed:diff.reversed,tieChanges:diff.tieChanges,pairs:diff.nPairs,largest:largest||null,details,moved});
  }
  return influence.sort((a,b)=>b.reversed-a.reversed||b.changedPoints-a.changedPoints||a.study.localeCompare(b.study,"en"));
}
const influence=exposure(),bounds=estimateBounds();
const policy={direct:boardDiff(main,direct),latest:boardDiff(main,build(d,"mixed",false,"latest")),
  reverseRoutes:boardDiff(main,build(d,"mixed",true)),bounds};
const summary={
  releases:main.size,coverageOnly:[...main.values()].filter(g=>!g.leader.inputs.length).length,
  affectedByEstimates:policy.direct.changedPoints,rerankedByEstimates:policy.direct.changedRanks,
  affectedByRouteOrder:policy.reverseRoutes.changedPoints,rerankedByRouteOrder:policy.reverseRoutes.changedRanks,
  possibleRankChanges:bounds.filter(v=>v.best!==v.worst).length,
  sourceGroups:influence.length,affectScore:influence.filter(i=>i.changedPoints||i.absent.length||i.entrants.length).length,
  affectLeader:influence.filter(i=>i.top.join()!==[...direct.values()].filter(g=>g.rank===1).map(g=>g.id).join()).length
};
const uncertainty={byStudy:groupedEstimates(audits.tests,"study"),byLineage:groupedEstimates(audits.tests,"lineage")};
assert.ok(Math.abs(uncertainty.byStudy.learned-audits.mae)<1e-5);
// Prespecify alternatives and use exactly the same study and lineage splits.
// Do not tune the live estimator on this retrospective comparison.
function benchmarkAlternatives(population=audits.tests){
  function fitted(test,removed=null){
    const train=anchors.filter(a=>a.family!==test.lineage && a.modelId!==test.model &&
      (!removed || (protocol.original(a.sourceRunId,a.modelId,armSpec.source.metricId).study!==removed &&
      protocol.original(a.targetRunId,a.modelId,armSpec.target.metricId).study!==removed)));
    const x=test.source, xs=train.map(a=>a.source), ys=train.map(a=>a.target);
    if(train.length<3 || Math.min(...xs)>x || Math.max(...xs)<x)return null;
    const x0=avg(xs),y0=avg(ys),variance=xs.reduce((v,u)=>v+(u-x0)**2,0);
    const byDistance=train.map(a=>({...a,dist:Math.abs(a.source-x)})).sort((a,b)=>a.dist-b.dist);
    const local=k=>byDistance.filter(a=>a.dist<=byDistance[k-1].dist+1e-9).map(a=>a.offset);
    const offsets=train.map(a=>a.offset);
    const models={source:x,trainingMean:y0,meanOffset:x+avg(offsets),medianOffset:x+median(offsets),
      linear:variance?y0+(x-x0)*train.reduce((s,a)=>s+(a.source-x0)*(a.target-y0),0)/variance:null,
      nearest:x+median(local(1)),localMean:x+avg(local(3)),localMedian:x+median(local(3)),
      localFive:train.length>=5?x+median(local(5)):null};
    return Object.fromEntries(Object.entries(models).map(([method,v])=>[method,
      Number.isFinite(v) && v>=0 && v<=100?v:null]));
  }
  const armSpec=d.transferSpecs.find(a=>a.id===arm.id);
  const tests=population.map(t=>{
    const estimates=fitted(t);
    assert.ok(estimates && Math.abs(estimates.localMedian-t.prediction)<1e-8);
    return {study:t.study,model:t.model,lineage:t.lineage,target:t.target,...estimates};
  });
  const methods=Object.keys(fitted(population[0]));
  const common=tests.filter(row=>methods.every(k=>Number.isFinite(row[k])));
  const comparisons=methods.map(method=>{
    const supported=tests.filter(row=>Number.isFinite(row[method]));
    const error=(cases,k)=>round(protocol.macro(cases,k));
    return {method,reported:supported.length,mae:error(supported,method),pairedLive:error(supported,"localMedian"),
      commonMae:error(common,method)};
  });
  const papers=new Set(anchors.flatMap(a=>[protocol.original(a.sourceRunId,a.modelId,armSpec.source.metricId).study,
    protocol.original(a.targetRunId,a.modelId,armSpec.target.metricId).study]));
  const leaveTrainingStudyOut=[...papers].map(removed=>{
    const matched=population.map(t=>({...t,after:fitted(t,removed)?.localMedian})).filter(t=>Number.isFinite(t.after));
    return {removed,common:matched.length,before:round(protocol.macro(matched,"prediction")),after:round(protocol.macro(matched,"after")),
      copy:round(protocol.macro(matched,"source"))};
  });
  const overlapChecks=[
    ["exclude-author-board",t=>!t.study.includes("github:daniellin94144/")],
    ["exclude-kyutai-comparisons",t=>t.study!=="arxiv:2606.11167"],
    ["exclude-both",t=>!t.study.includes("github:daniellin94144/") && t.study!=="arxiv:2606.11167"],
    ["unseen-lineages",t=>!anchors.some(a=>a.family===t.lineage)]
  ].map(([restriction,keep])=>{
    const sample=population.filter(keep);
    return {restriction,studies:new Set(sample.map(t=>t.study)).size,n:sample.length,...errors(sample)};
  });
  return {tests,common:common.length,comparisons,leaveTrainingStudyOut,overlapChecks};
}
// Hide one scored behavior at a time. An indivisible reported pair stays together.
// Freeze the selected deployment, other inputs and evidence credit to isolate
// the effect of changing the denominator. No fallback or estimate is inserted.
function selectiveReporting(){
  const rows=[],eligible=[];
  let noPerformance=0,oneBehavior=0;
  const sum=(items,k)=>items.reduce((s,i)=>s+i[k],0);
  for(const [release,g] of direct){
    const v=g.leader,inputs=v.inputs;
    assert.ok(inputs.every(i=>i.kind==="observed"));
    const units=Object.values(Object.groupBy(inputs,i=>i.axis+"/"+i.scenarioId));
    if(!units.length){noPerformance++;continue;}
    if(units.length===1){oneBehavior++;continue;}
    const before=availablePoints(inputs)/v.measuredWeight;
    const masks=units.map(items=>{
      const retained=v.measuredWeight-sum(items,"weight");
      const rest=inputs.filter(i=>!items.includes(i));
      const points=reconsider(v,rest), lost=v.measuredPerformance-points;
      assert.ok(retained>1e-10 && lost>=-1e-9 && points>=-1e-10);
      const after=availablePoints(rest)/retained;
      return {release,representative:v.id,axis:items[0].axis,scenario:items[0].scenarioId,
        fixedBefore:round(v.measuredPerformance),fixedAfter:round(points),availableBefore:round(before),
        availableAfter:round(after),availableDelta:round(after-before),fixedDelta:round(-lost),
        droppedWeight:round(sum(items,"weight")),remainingWeight:round(retained)};
    });
    rows.push(...masks);
    eligible.push({release,units:units.length,weight:round(v.measuredWeight),gain:Math.max(...masks.map(m=>m.availableDelta))});
  }
  const positive=rows.filter(m=>m.availableDelta>0);
  const summary={testedReleases:eligible.length,oneBehavior,noPerformance,masks:rows.length,
    rewardedMasks:positive.length,rewardedReleases:eligible.filter(r=>r.gain>0).length,
    fixedGains:rows.filter(r=>r.fixedDelta>0).length,fixedTies:rows.filter(r=>r.fixedDelta===0).length,
    medianBestGain:round(median(eligible.map(r=>r.gain))),maximumGain:Math.max(...eligible.map(r=>r.gain))};
  return {summary,eligible,rows};
}
// Keep the pool of observed configurations fixed. Re-elect representatives
// for each policy so changes in the within-series winner are visible.
function weights(){
  const engine=buildAtlasRanking(d,buildAtlasEstimates(d));
  const axes=engine.boardScoreAxes,full=engine.atlasBoard();
  const summarize=policy=>{
    const board=new Map(atlasWeightScenario(engine,full,policy).map(g=>[g.id,g]));
    const diff=boardDiff(main,board);
    assert.equal(diff.absent.length+diff.entered.length,0);
    const ids=(list,limit)=>[...list.values()].filter(g=>g.rank<=limit).map(g=>g.id).sort();
    const top=ids(board,1),topTen=ids(board,10),baselineTen=ids(main,10);
    return {policy,top,topTenLost:baselineTen.filter(id=>!topTen.includes(id)),
      topTenGained:topTen.filter(id=>!baselineTen.includes(id)),changedRanks:diff.changedRanks,
      changedRecord:diff.changedRecord,reversed:diff.reversed,tieChanges:diff.tieChanges,
      pairs:diff.nPairs,results:[...board.values()].map(g=>({id:g.id,rank:g.rank,score:round(g.leader.score),record:g.leader.id}))};
  };
  const credit=[0,5,10].map(points=>summarize({points}));
  assert.equal(credit[1].changedRanks+credit[1].changedRecord,0);
  const axesTest=axes.flatMap(axis=>[0,0.5,2].map(multiplier=>summarize({axis,multiplier})));
  return {credit,axes:axesTest};
}
const masking=selectiveReporting();
assert.equal(masking.summary.fixedGains,0);
const alternatives=benchmarkAlternatives();
const followUps=require("./replicate-transfer.cjs").replications(d);
for(const next of followUps) {
  if(!next.tests.length || next.bridge!==arm.id)continue;
  // Re-evaluate the already specified methods. This supplemental test
  // uses exactly the original anchors, never a fit to the new cases.
  const current=anchors.map(a=>[a.modelId,a.family,a.source,a.target]);
  const ref=require("../research/releases/"+next.reference+".json").approvals.find(t=>t.id===next.bridge);
  const frozen=ref.anchors.map(a=>[a.id,a.lineage,a.x,a.y]);
  if(JSON.stringify(current)===JSON.stringify(frozen))next.alternatives=benchmarkAlternatives(next.tests);
  next.uncertainty=groupedEstimates(next.tests,"study");
  next.lineageUncertainty=groupedEstimates(next.tests,"lineage");
  next.pooledUncertainty=groupedEstimates([...ref.external.tests,...next.tests],"study");
  next.pooledLineageUncertainty=groupedEstimates([...ref.external.tests,...next.tests],"lineage");
}
const output={revision:d.revision,protocol:"source-sensitivity-v5",defaultRepeats:scoreEngine.defaultRepeats,summary,uncertainty,alternatives,followUps,stress,masking,policy,weights:weights(),influence};
require("./release-files.cjs").publishOrVerify(d.revision,"-sensitivity",output);
console.log(JSON.stringify(summary));
