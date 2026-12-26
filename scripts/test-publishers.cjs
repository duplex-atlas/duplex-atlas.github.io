"use strict";
const assert=require("node:assert/strict");
for(const id of ["data","conditions","transfer","estimates","extensions","ranking","families","provenance","publishers"])
  require("../atlas-"+id+".js");
const data=DUPLEX_ATLAS,audit=atlasProvenance,raw=JSON.stringify(data);
const engine=buildAtlasRanking(data,buildAtlasEstimates(data));
const rows=engine.atlasBoard(),groups=groupAtlasVariants(rows,rows);
const directory=buildAtlasPublishers(data,audit,rows);
const {describe,matches,screen}=directory;
const get=id=>rows.find(r=>r.id===id);
const first=id=>describe(get(id));
assert.deepEqual(directory.warnings,[]);
assert.equal(directory.byTeam.size,atlasPublisherRegister.length);
for(const item of audit.records.values()){
  if(item.role==="provider")assert.ok(directory.byTeam.has(item.team),item.team);
}
const registrations=[...directory.directory.values()];
const all=registrations.flatMap(rec=>[...rec.pairs.values(),...rec.creditPairs.values()]);
const totals=key=>registrations.reduce((s,v)=>s+v[key].size,0);
const tag=c=>c.model+"/"+c.runId+"/"+c.metric;
const sourceLedger=new Set(),comparisons=new Set();
for(const item of registrations){
  assert.ok(item.sources.size && item.studies.size);
  assert.ok(item.comparable.isSubsetOf(item.own));
  assert.ok(item.confirmed.isSubsetOf(item.comparable));
  for(const id of item.settings){
    const row=get(id);
    assert.equal(atlasRecordTrack(row.model),"release");
    assert.ok(Number.isFinite(row.score));
    assert.ok(matches(row,item.pub.id));
    assert.ok(matches(row,item.pub.type));
    for(const c of describe(row).self.filter(c=>c.team===item.pub.team)){
      assert.ok(!c.origin&&!c.copy);
      if(c.uses.has("score") && row.tier==="composite")sourceLedger.add(id+"/"+tag(c));
      if(c.submitted&&c.proof)assert.ok([...item.sources.values()].some(s=>s.proof===c.proof&&s.url===c.url));
    }
  }
  for(const c of item.pairs.values())assert.ok(c.a.uses.has("score"));
  for(const c of item.creditPairs.values())assert.ok(!c.a.uses.has("score")&&!c.both);
}
assert.equal(sourceLedger.size,totals("own"));
for(const {a,b,award,dataset,row,both} of all){
  const key=row.id+"/"+tag(a)+"/"+tag(b);
  assert.ok(!comparisons.has(key),key);
  comparisons.add(key);
  assert.equal(a.model,b.model);
  assert.equal(a.metric,b.metric);
  assert.equal(a.role,"provider");
  assert.equal(b.role,"external");
  assert.ok(!a.origin&&!b.origin&&!a.copy&&!b.copy&&!a.submitted&&!b.submitted);
  assert.notEqual(a.team,b.team);
  assert.notEqual(a.study,b.study);
  for(const c of [a,b]){
    assert.match(c.url,/^https:\/\//);
    assert.ok(Number.isFinite(c.value));
    const src=atlasPublisherDatasets.find(([id])=>id===c.runId)[2];
    assert.equal(typeof src==="string"?src:src[c.metric],dataset);
    assert.equal(audit.reading(c.runId,c.model,c.metric).value,c.value);
  }
  if(award)assert.ok(audit.awards.includes(award));
  assert.equal(both,a.uses.has("score") && describe(row).others.some(x=>tag(x)===tag(b)));
}
for(const basis of ["mixed","measured"])for(const repeats of ["mean","latest"]){
  const board=engine.atlasBoard(basis,repeats);
  const gs=groupAtlasVariants(board,board);
  const signature=()=>gs.map(g=>[g.id,g.rank,g.representative.id,g.representative.score,g.members.map(r=>r.id)]);
  const before=signature();
  for(const pub of directory.keys)for(const check of directory.proofTypes){
    const filtered=screen(gs,pub,check);
    const expected=gs.filter(g=>matches(g.representative,pub,check));
    assert.deepEqual(filtered.map(g=>g.id),expected.map(g=>g.id));
    filtered.forEach((g,i)=>{
      assert.equal(g.rank,expected[i].rank);
      assert.equal(g.representative,expected[i].representative);
      assert.ok(g.members.includes(g.representative));
      assert.ok(g.members.every(row=>matches(row,pub,check)));
    });
  }
  assert.deepEqual(signature(),before);
}
assert.deepEqual(directory.warnings,[]);
assert.equal(JSON.stringify(data),raw);
// A known benchmark name, common metric or a matching value cannot fill an
// absent dataset citation. A dataset match cannot issue a reproduction badge.
const scratch=(datasetRows,bylines=atlasPublisherRegister)=>buildAtlasPublishers(data,audit,rows,bylines,datasetRows);
assert.ok(scratch(atlasPublisherDatasets,atlasPublisherRegister.slice(1)).warnings.some(s=>s.includes("original publisher")));
assert.ok(scratch(atlasPublisherDatasets,[...atlasPublisherRegister,atlasPublisherRegister[0]]).warnings.some(s=>s.includes("Invalid publisher")));
const noClip=atlasPublisherDatasets.filter(([id])=>id!=="visoff");
assert.ok(scratch(noClip).warnings.some(s=>s.includes("visoff/daily")));
assert.ok(scratch([...noClip,["visoff","changed","Daily-Omni"]]).warnings.some(s=>s.includes("attribution")));
const unresolved=scratch([...noClip,["visoff","vision",{daily:null,world:"WorldSense"},"Dataset unclear in fixture"]]);
assert.deepEqual(unresolved.warnings,[]);
assert.ok(!unresolved.describe(get("mini")).pairs.some(p=>p.a.metric==="daily"));
const diff=scratch([...noClip,["visoff","vision",{daily:"A different dataset",world:"WorldSense"}]]);
assert.ok(!diff.describe(get("mini")).pairs.some(p=>p.a.metric==="daily"));
assert.ok(diff.describe(get("mini")).pairs.some(p=>p.a.metric==="world"));
// Remove all the independent tests for an otherwise admissible setting,
// then restore them. Re-evaluate the raw evidence in both directions.
const sage=get("sageInteraction-system");
assert.equal(first(sage.id).status,"sole");
assert.equal(directory.requiresVerification(sage),false);
const noMatch=atlasPublisherDatasets.map(([id,citation,dataset,...rest])=>
  ["f10-fish-open","f15-fish-open"].includes(id)?[id,citation,"Unrelated test dataset"]:[id,citation,dataset,...rest]);
assert.ok(scratch(noMatch).requiresVerification(sage));
assert.equal(scratch(atlasPublisherDatasets).requiresVerification(sage),false);
const {afterWithdrawal}=require("./audit-admission.cjs");
const sameModel=rows.filter(r=>r.model.id===sage.model.id);
assert.ok(afterWithdrawal(data,sameModel).find(r=>r.id===sage.id).rank);
assert.equal(afterWithdrawal(data,[sage])[0].rank,null,"the external setting was withdrawn");
assert.equal(afterWithdrawal(data,[sage])[0].tier,"verification");
assert.ok(sage.rank,"the diagnostic does not mutate the live setting");
if(data.revision==="2026.12.25.2"){
  const stats=directory.proofTypes.map(k=>[k,screen(groups,"all",k).length]);
  assert.deepEqual(Object.fromEntries(stats),{all:66,sole:0,mixed:21,credit:3,matched:12,paired:7,external:64,core:45,confirmed:0});
  const held=rows.filter(r=>r.tier==="verification");
  assert.equal(held.length,32);
  assert.equal(held.reduce((n,r)=>n+describe(r).own.length,0),115);
  assert.ok(held.every(r=>r.rank===null&&directory.requiresVerification(r)));
  assert.ok(first("qao30").pairs.length && first("qao30").pairs.every(p=>!p.a.uses.has("score")));
  assert.equal(get("qao30").tier,"verification","a credit-only match cannot restore eligibility");
  assert.ok(!groups.some(g=>g.id==="aliceLive" || g.id==="mossLive"));
  for(const [id,record] of [["qaudio","qAudio31Plus"],["qao30","qwen30PlusMoss-aa-plus"],["gptlive11","gptlive11-familiar-luna"]]){
    const group=groups.find(g=>g.id===id);
    assert.equal(group.leader.id,record);
    assert.equal(group.leader.score,get(record).score);
    assert.ok(group.members.every(r=>!directory.requiresVerification(r)));
  }
  assert.equal(get("gptlive12-release").tier,"verification");
  assert.equal(get("gptlive12-high").tier,"composite");
  assert.ok(get("sageInteraction-system").rank>0);
  assert.equal(registrations.length,34);
  assert.equal(registrations.filter(i=>i.own.size).length,30);
  assert.deepEqual(["own","comparable","pairs","creditPairs","confirmed"].map(totals),[181,33,50,60,0]);
  assert.equal(all.filter(c=>c.both).length,37);
  assert.equal(all.filter(c=>!c.here&&c.a.uses.has("score")).length,7);
  assert.equal(all.filter(c=>c.here&&!c.both&&c.a.uses.has("score")).length,6);
  assert.deepEqual(first("aliceLive-fdb").byline.map(p=>p.id),["alicization"]);
  assert.equal(first("aliceLive-fdb").own.length,7);
  assert.equal(first("aliceLive-fdb").pairs.length,0);
  const alice=get("aliceLive-fdb");
  const predicted={...alice,inputs:[...alice.inputs,{...alice.inputs[0],kind:"estimated"}]};
  assert.ok(directory.requiresVerification(predicted),"an estimate cannot corroborate a self-report");
  assert.ok(!matches(get("aliceLive-fdb"),"qwen"));
  assert.ok(matches(get("qaudio"),"qwen","sole")&&matches(get("mossLive"),"openmoss","sole"));
  assert.ok(matches(get("gptlive12-high"),"openai","mixed"));
  assert.ok(matches(get("gptlive12-release"),"openai","sole"));
  assert.ok(!screen(groups,"openai","sole").some(g=>g.members.some(r=>r.id==="gptlive12-release")));
  assert.ok(matches(get("gem31"),"all","core")&&!matches(get("gem31"),"self"));
  assert.ok(matches(get("rt2"),"openai","credit")&&!matches(get("rt2"),"openai","paired"));
  assert.ok(first("mini").pairs.some(c=>c.dataset==="Daily-Omni"&&!c.both&&c.a.value===80.2&&c.b.value===79.4));
  assert.ok(first("va").pairs.some(c=>c.dataset==="FDB v1.5"&&c.b.runId==="amphion-fdb15"&&!c.both));
  assert.ok(first("sageInteraction-system").pairs.every(c=>!c.here&&!c.both));
  assert.ok(first("nem11").pairs.some(c=>c.both&&c.dataset==="FDB v3"));
  assert.ok(first("lychee").self.every(c=>c.runId!=="f10-diffuplex"));
  assert.ok(directory.directory.get("nvidia").pending.has("nemotron-turn"));
}
console.log("Checked "+registrations.length+" public reporting teams, "+totals("own")+" scored self-reports and "+all.length+" same-dataset pairs across the four ranking views.");
