"use strict";
// Every tested configuration remains addressable. Re-register a collision
// explicitly when a new study reports the same endpoint or behavior.
const assert=require("node:assert/strict");
for(const f of ["data","conditions","transfer","estimates","extensions","ranking","families","provenance","publishers"])
  require("../atlas-"+f+".js");
const d=DUPLEX_ATLAS,runs=new Map(d.runs.map(r=>[r.id,r]));
const engine=buildAtlasRanking(d,buildAtlasEstimates(d));
const all=engine.atlasBoard(),get=id=>all.find(r=>r.id===id);
const valid=r=>atlasRecordTrack(r.model)==="release"&&Number.isFinite(r.score);
const groups=d.settingJoins||[];
assert.equal(new Set(groups.map(g=>g.id)).size,groups.length);
const redirects=Object.entries(d.recordRedirects||{});
for(const [key,target] of redirects){
  assert.ok(!get(key)&&valid(get(target))&&key.startsWith(get(target).model.id+"-"),"Wrong setting link "+key);
  assert.ok(!Object.values(d.creditCohorts).flat().includes(key),"Retire the former evidence link "+key);
}
function checkJoin(g){
  const r=get(g.id);
  assert.ok(r&&valid(r)&&r.model.id===g.modelId&&!r.configurationConflict,g.id);
  assert.ok(g.sourceIds.length>=2&&g.sourceIds.every(id=>d.sources[id]?.url.startsWith("https://")),g.id+" sources");
  const wanted=g.setting.toLowerCase().replace("extra high","xhigh");
  for(const id of [g.primaryRun,...g.importedRuns]){
    assert.ok(!r.model.allowedRuns||r.model.allowedRuns.has(id),g.id+" excludes "+id);
    const cells=runs.get(id).rows.filter(x=>x.model===g.modelId);
    assert.equal(cells.length,1,id+" setting identity");
    const x=cells[0],label=x.sourceTableName||x.inferenceConfig?.execution||x.cohort;
    const tokens=label?.toLowerCase().split(/[^a-z0-9]+/);
    assert.ok(tokens?.includes(wanted),id+" does not affirm "+g.setting+" for "+g.id);
    assert.ok(!x.citedFromRun,"A copied observation cannot establish a join");
    assert.ok(!all.some(t=>t.id!==g.id&&t.model.id===g.modelId&&t.model.allowedRuns?.has(id)),id+" assigned twice");
  }
}
for(const g of groups)checkJoin(g);
const reviewed=new Map();
for(const {reason,pairs} of require("../research/setting-separations.json")){
  assert.ok(reason.trim()&&pairs.length);
  for(const pair of pairs){
    assert.ok(!reviewed.has(pair),"Duplicate setting review "+pair);
    reviewed.set(pair,reason);
  }
}
function tests(r){
  const keys=r.inputs.filter(i=>i.kind==="observed").flatMap(i=>i.combinedBehaviors||[i.scenarioId]).map(id=>"behavior/"+id);
  for(const a of Object.values(r.abilities))for(const e of a.measuredEvidence)
    if(e.runId)keys.push(runs.get(e.runId).family+"/"+e.metricId);
  return new Set(keys);
}
const seen=new Set();
for(const basis of ["mixed","measured"])for(const repeat of ["mean","latest"]){
  const rows=engine.atlasBoard(basis,repeat).filter(valid);
  const byId=new Map(rows.map(r=>[r.id,tests(r)]));
  for(const [i,left] of rows.entries())for(const right of rows.slice(i+1)){
    if(left.model.id!==right.model.id)continue;
    const shared=[...byId.get(left.id)].filter(x=>byId.get(right.id).has(x));
    if(!shared.length)continue;
    const pair=[left.id,right.id].sort().join("+");
    assert.ok(reviewed.has(pair),"Review this configuration overlap before release "+pair+" ("+shared.join(", ")+")");
    seen.add(pair);
  }
}
assert.deepEqual([...reviewed.keys()].sort(),[...seen].sort(),"Retire superseded setting reviews");
console.log("Checked "+groups.length+" setting joins, "+redirects.length+" retired IDs and "+seen.size+" separated pairs.");
