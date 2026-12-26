"use strict";
const assert=require("node:assert/strict");
const {derive}=require("./audit-admission.cjs");
const d=DUPLEX_ATLAS;
const current=buildAtlasRanking(d,buildAtlasEstimates(d));
const original=derive(d),base=current.atlasBoard();
const directory=buildAtlasPublishers(d,atlasProvenance,base);
const eligible=r=>atlasRecordTrack(r.model)==="release" && r.tier==="composite";
const get=(id,rows=base)=>rows.find(r=>r.id===id);
const key=i=>i.runId+"/"+i.metricId;
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+" != "+b);
for(const basis of ["mixed","measured"])for(const repeat of ["mean","latest"]){
  const rows=current.atlasBoard(basis,repeat);
  const raw=original.ranking.atlasBoard(basis,repeat);
  for(const r of rows.filter(eligible)){
    const info=directory.describe(r);
    assert.ok(!directory.requiresVerification(r));
    assert.ok(!info.pairs.some(p=>p.both));
    assert.ok(info.externalPoints>=-1e-9 && info.externalPoints<=r.measuredPerformance+1e-9);
    const blocked=new Set((r.review?.withheld||[]).map(key));
    for(const input of r.inputs){
      const list=atlasProvenance.inputsFor(input,r.model.id);
      assert.ok(list.length);
      for(const source of list){
        assert.ok(source && !blocked.has(source.runId+"/"+source.metric),r.id+" blocked source scored");
        if(source.role==="provider"){
          const paired=info.pairs.filter(p=>p.a.runId===source.runId && p.a.metric===source.metric);
          assert.ok(paired.length && paired.every(p=>p.a.model===p.b.model&&p.a.study!==p.b.study&&p.b.role==="external"));
        }
      }
      if(input.repeatSelection){
        const selected=input.repeatSelection.readings.filter(x=>input.repeatSelection.usedRunIds.includes(x.runId));
        assert.equal(new Set(selected.map(x=>x.reportId)).size,selected.length);
        close(input.raw,selected.reduce((s,x)=>s+x.value,0)/selected.length);
      }
    }
    assert.equal(r.coverageCredit,get(r.id,raw).coverageCredit,r.id+" evidence credit must be independent of ranking admission");
    if(basis==="measured")assert.equal(r.estimatedCount,0);
    close(r.score,r.measuredPerformance+r.estimatedPerformance+r.coverageCredit);
  }
}
if(d.revision==="2026.12.26.1"){
  const q=get("qao30");
  const metrics=r=>r.inputs.map(i=>i.metricId).sort();
  const witness="shen-executable-tools-timing";
  const endpoint=(r,k)=>r.inputs.find(i=>i.metricId===k);
  assert.deepEqual(metrics(q),["pauseCandorTOR","smoothTOR"]);
  assert.equal(endpoint(q,"pauseCandorTOR").raw,11);
  assert.equal(endpoint(get("qao30-shen-executable-tools"),"pauseCandorTOR").raw,27.8);
  assert.equal(q.review.withheld.length,6);
  assert.equal(directory.describe(q).externalPoints,0);
  assert.equal(get("qaudio").tier,"verification");
  assert.equal(get("aliceLive-fdb").tier,"verification");
  // Dropping one external value removes only that provider input. Another
  // metric, another release or a credit-only pair cannot save the score.
  function changeWitness(changes){
    const runs=d.runs.map(r=>r.id!==witness?r:{...r,rows:r.rows.map(x=>x.model!=="qao30"?x:{...x,
      values:r.metrics.map((m,i)=>Object.hasOwn(changes,m)?changes[m]:x.values[i])})});
    const data={...d,runs};
    return buildAtlasRanking(data,buildAtlasEstimates(data)).atlasBoard();
  }
  const masked=changeWitness({pauseCandorTOR:null});
  assert.deepEqual(metrics(get("qao30",masked)),["smoothTOR"]);
  assert.equal(q.coverageCredit,get("qao30",masked).coverageCredit);
  const empty=changeWitness({pauseCandorTOR:null,smoothTOR:null});
  assert.equal(get("qao30",empty).tier,"verification");
  assert.equal(get("qao30",empty).rank,null);
  assert.equal(get("qwen30PlusMoss",empty).score,get("qwen30PlusMoss").score);
  const zero=changeWitness({pauseCandorTOR:0});
  assert.equal(get("qao30",zero).score,q.score);
  assert.equal(endpoint(get("qao30-shen-executable-tools",zero),"pauseCandorTOR").raw,0);
  const plus=get("qwen30PlusMoss"),flash=get("qwen30FlashMoss");
  for(const r of [plus,flash]){
    assert.equal(r.observedCount,9);
    assert.equal(directory.describe(r).externalInputs,9);
    assert.equal(endpoint(r,"bc").sourceRunId,"moss-fdb15");
    assert.equal(endpoint(r,"bc").alternateRoutes[0].runId,"aa-dynamics-speed");
    assert.equal(endpoint(r,"aaSpeechReason").alternateRoutes[0].runId,"moss-bba");
    assert.ok(!r.inputs.some(i=>i.kind==="estimated"));
  }
  assert.equal(endpoint(plus,"bc").raw,36.73);
  assert.equal(endpoint(plus,"bc").alternateRoutes[0].raw,100);
  const pers=endpoint(get("pers"),"pauseCandorTOR");
  assert.equal(pers.repeatSelection.usedRunIds.length,4);
  assert.ok(!pers.repeatSelection.usedRunIds.includes("f10-personaplex-release"));
  assert.equal(endpoint(get("gem4"),"tau").sourceRunId,"live12-tau");
  assert.equal(get("lychee").estimatedCount,0);
  assert.ok(get("lychee").review.withheld.some(x=>x.reason==="estimate"));
  assert.ok(get("gemDuplex1").review.withheld.some(x=>x.metricId==="f15Four"));
  assert.ok(!get("gemDuplex1").inputs.some(x=>x.metricId==="f15Four"));
  assert.equal(base.filter(eligible).length,138);
  assert.equal(base.filter(x=>x.tier==="verification").length,30);
  const counts=[...directory.directory.values()];
  const size=k=>counts.reduce((n,x)=>n+x[k].size,0);
  assert.deepEqual([size("own"),size("comparable"),size("provisional")],[9,9,106]);
}
console.log("Verified provider matches, direct zeroes, study removal, contribution totals and independent precedence in four views.");
