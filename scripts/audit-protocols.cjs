"use strict";
// This registry can change only after reviewing a behavior's trial, denominator,
// polarity and protocol order. It is deliberately independent of the scorer.
const assert=require("node:assert/strict");
const registry=require("../research/behavior-contracts.json");
for(const name of ["data","conditions","transfer","estimates","extensions","ranking","families"])require("../atlas-"+name+".js");
const data=DUPLEX_ATLAS,est=buildAtlasEstimates(data);
const key=p=>p.family+"/"+p.metricId;
const endpoints=c=>c.routes||[c].flat();
const idOf=(id,i)=>id+"/"+i;
const round=x=>Number(x.toFixed(5));
const releases=rows=>new Map(groupAtlasVariants(rows,rows).map(g=>[g.id,g]));
const scenario=(engine,id)=>engine.boardScenarios[registry[id].axis].find(s=>s.id===id);
function review(){
  const engine=buildAtlasRanking(data,est);
  const map=new Map(),seen=new Set(),records=[];
  const ids=engine.boardScoreAxes.flatMap(axis=>engine.boardScenarios[axis].map(b=>b.id));
  assert.deepEqual(ids,Object.keys(registry),"review the behavior register before changing the scoring grid");
  for(const [id,{axis,conditions}] of Object.entries(registry)){
    const b=scenario(engine,id);
    assert.ok(b && conditions.length===b.protocols.length,id+" condition count");
    for(const [i,c] of conditions.entries()){
      const protocol=b.protocols[i];
      for(const pair of [b.label,c.name,c.rule]) assert.ok(pair.length===2 && pair.every(s=>s?.trim()),id);
      const order=endpoints(protocol).map(p=>{
        const k=key(p),m=data.metrics[p.metricId];
        assert.ok(m && ["up","down"].includes(m.direction) && m.unit===({amphVbSd:"/100",sophonBbaReported:"points",rnHeard:"/100"}[p.metricId]||"%"),k);
        assert.ok(!seen.has(k),"one endpoint cannot fill multiple conditions: "+k);
        seen.add(k);
        return (m.direction==="down"?"-":"")+k;
      });
      assert.deepEqual(c.order,order,"document protocol, direction and priority for "+idOf(id,i));
      const rec={id,index:i,axis,mode:protocol.routes?"native":Array.isArray(protocol)?"subset":"single",
        weight:engine.axisShares[axis]/engine.boardScenarios[axis].length/conditions.length,
        observed:0,estimated:0,overlap:0,maxGap:null,changedScores:0,changedRanks:0,largestMove:0};
      map.set(idOf(id,i),rec);
      records.push(rec);
    }
  }
  assert.ok(Math.abs(records.reduce((t,c)=>t+c.weight,0)-1)<1e-10);
  const ledgers=[];
  for(const basis of ["mixed","measured"])for(const repeat of ["mean","latest"]){
    const rows=engine.atlasBoard(basis,repeat),ranked=releases(rows),awaiting=groupAtlasVariants(rows,rows,"awaiting");
    const held=groupAtlasVariants(rows,rows,"verification");
    assert.ok(held.every(g=>g.rank===null && g.leader.tier==="verification" && g.members.every(r=>r.rank===null)));
    const published=[...ranked.values(),...awaiting,...held].flatMap(g=>g.members.map(r=>r.id));
    assert.deepEqual(published.sort(),rows.filter(r=>atlasRecordTrack(r.model)==="release" && Number.isFinite(r.score)).map(r=>r.id).sort());
    assert.ok(awaiting.every(g=>g.rank===null && !ranked.has(g.id) && g.members.every(r=>!r.inputs.length && r.tier==="evidence")));
    for(const g of ranked.values()){
      assert.ok(g.rank>0 && g.leader.tier==="composite" && g.leader.inputs.length>0);
      assert.ok(g.members.every(r=>!r.inputs.length || r.score<=g.leader.score));
    }
    let zero=0;
    for(const r of rows){
      assert.equal(r.versionCredit,0);
      assert.equal(r.creditAxisCount,r.measuredAxisCount);
      assert.equal(r.measuredAxisCount,engine.boardScoreAxes.filter(a=>r.abilities[a].measuredEvidence.length>0).length);
      assert.equal(r.coverageCredit,engine.directCreditBudget*r.measuredAxisCount/engine.boardScoreAxes.length);
      assert.equal(!!r.rank,!!r.inputs.length && Number.isFinite(r.score) && r.tier!=="verification");
      const occupied=new Set(),blocked=new Set(r.inputs.flatMap(i=>i.combinedBehaviors||[]));
      for(const input of r.inputs){
        if(input.combinedBehaviors) continue; // Independent constraints checked by audit-reported-means.
        const tag=idOf(input.scenarioId,input.conditionIndex),rec=map.get(tag);
        assert.ok(rec && !occupied.has(tag) && !blocked.has(rec.id),r.id+"/"+tag);
        occupied.add(tag);
        assert.equal(input.axis,rec.axis);
        const ordered=registry[rec.id].conditions[rec.index].order.map(k=>k.replace(/^-/,""));
        assert.ok(ordered.includes(key(input)),key(input));
        assert.ok(0<input.scope && input.scope<=1 && Math.abs(input.weight-rec.weight*input.scope)<1e-10,r.id+"/"+tag);
        assert.ok(Number.isFinite(input.score) && input.score>=0 && input.score<=100);
        if(input.score===0)zero++;
        const alternates=input.alternateRoutes||[];
        for(const alt of alternates){
          assert.equal(input.kind,"observed");
          assert.ok(ordered.indexOf(key(input))<ordered.indexOf(key(alt)),r.id+"/"+tag+" may not select the best result");
        }
        if(basis==="measured")assert.equal(input.kind,"observed");
        if(basis==="mixed" && repeat==="mean" && published.includes(r.id)){
          rec[input.kind]++;
          if(alternates.length){
            rec.overlap++;
            // Absolute spread under the native scorers, prior to weighting.
            const values=[input,...alternates].map(a=>a.score);
            rec.maxGap=round(Math.max(rec.maxGap||0,Math.max(...values)-Math.min(...values)));
          }
        }
      }
    }
    ledgers.push({basis,repeat,checked:rows.length,ranked:ranked.size,awaiting:awaiting.length,verification:held.length,zero});
  }
  const baseline=releases(engine.atlasBoard());
  for(const rec of records){
    rec.weight=round(rec.weight);
    if(rec.mode!=="native")continue;
    // Uncached scorer. Change exactly one condition, then reselect each
    // representative and re-rank every release, including indirect shifts.
    const alt=buildAtlasRanking(data,est);
    scenario(alt,rec.id).protocols[rec.index].routes.reverse();
    const other=releases(alt.atlasBoard());
    assert.equal(other.size,baseline.size);
    for(const [id,g] of baseline){
      const b=other.get(id);
      assert.ok(b,id);
      if(Math.abs(g.leader.score-b.leader.score)>1e-8)rec.changedScores++;
      if(g.rank!==b.rank)rec.changedRanks++;
      rec.largestMove=Math.max(rec.largestMove,Math.abs(g.rank-b.rank));
    }
  }
  return {endpoints:seen.size,behaviors:ids.length,ledgers,conditions:records};
}
module.exports={review};
if(require.main===module){
  const result=review();
  console.log(JSON.stringify(process.argv.includes("--json")?result:{...result,conditions:result.conditions.length}));
}
