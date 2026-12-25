"use strict";
// Check every pair of scored public configurations, not just representatives.
const assert=require("node:assert/strict");
for(const name of ["data","conditions","transfer","estimates","extensions","ranking","families","compare"])require("../atlas-"+name+".js");
const d=DUPLEX_ATLAS,editions=atlasTransferProtocol(d),e=buildAtlasRanking(d,buildAtlasEstimates(d));
const runs=new Map(d.runs.map(r=>[r.id,r])),totals=[];
let missing=0,aggregates=0,estimated=0;
for(const basis of ["mixed","measured"])for(const policy of ["mean","latest"]){
  const rows=e.atlasBoard(basis,policy);
  const eligible=groupAtlasVariants(rows,rows).flatMap(g=>g.members.filter(r=>r.inputs.length));
  let pairs=0,counts={matched:0,reports:0,one:0,other:0};
  const cell=(r,id,i)=>r.inputs.find(x=>(x.scenarioId===id || x.combinedBehaviors?.includes(id))&&x.conditionIndex===i);
  const keys=r=>r.inputs.flatMap(x=>(x.combinedBehaviors||[x.scenarioId]).map(id=>id+"/"+x.conditionIndex));
  for(const [i,x] of eligible.entries())for(const y of eligible.slice(i+1)){
    const selected=[x,y],evidence=atlasPairEvidence(selected,runs,d.metrics,false,editions);
    const result=atlasHeadToHead(selected,evidence),reverse=atlasHeadToHead([y,x],{common:evidence.common,byEndpoint:[...evidence.byEndpoint].reverse()});
    assert.deepEqual(result.counts,reverse.counts);
    const expected=new Set(selected.flatMap(keys));
    for(const item of result.rows){
      assert.ok(expected.delete(item.key));
      assert.equal(reverse.rows.find(r=>r.key===item.key)?.category,item.category);
      const [id,n]=item.key.split("/"),inputs=selected.map(r=>cell(r,id,+n));
      counts[item.category]++;
      assert.equal(item.sides[0]?.input,inputs[0]);assert.equal(item.sides[1]?.input,inputs[1]);
      if(inputs.some(v=>v?.combinedBehaviors)){assert.equal(item.category,"other");aggregates++;}
      if(inputs.some(v=>v?.kind==="estimated")){assert.equal(item.category,"other");estimated++;}
      if(item.category==="one"){assert.equal(inputs.filter(Boolean).length,1);missing++;}
      if(["one","other"].includes(item.category))continue;
      const [a,b]=inputs;
      assert.notEqual(x.model.id,y.model.id);
      assert.equal(a.family,b.family);
      assert.equal(a.metricId,b.metricId);
      assert.equal(a.scope,b.scope);
      assert.ok(item.sides.every(side=>side.raw.length && side.input.kind==="observed"));
      for(const [j,side] of item.sides.entries()){
        for(const {reading,run} of side.raw){
          const model=selected[j].model.id;
          const row=run.rows.find(r=>r.model===model);
          assert.ok(!row.citedFromRun && !editions.archivedCell(run.id,model,reading.metricId));
          assert.equal(row.values[run.metrics.indexOf(reading.metricId)],reading.value);
          assert.ok((inputs[j].repeatSelection?.usedRunIds||[inputs[j].runId]).includes(run.id));
        }
      }
      const together=item.sides[0].raw.filter(a=>item.sides[1].raw.some(b=>b.run.id===a.run.id));
      if(item.category==="reports")assert.equal(together.length,0);
      else{
        assert.equal(item.category,"matched");
        assert.ok(item.exact.length);
        for(const test of item.exact){
          assert.ok(together.some(r=>r.run.id===test.run.id));
          assert.equal(atlasConditions.compare(test.run,a.metricId,x.model.id,y.model.id,true).status,"matched");
          assert.ok(!test.timing);
        }
      }
    }
    assert.equal(expected.size,0);
    pairs++;
  }
  assert.equal(pairs,eligible.length*(eligible.length-1)/2);
  totals.push({basis,policy,settings:eligible.length,pairs,...counts});
}
assert.ok(aggregates>0 && missing>0);
if(e.atlasBoard().some(r=>r.estimatedCount && r.rank && atlasRecordTrack(r.model)==="release"))assert.ok(estimated>0);
console.log(JSON.stringify(totals));
