"use strict";
const assert=require("node:assert/strict");
const {preview,discover,checkCandidates}=require("./review-intake.cjs");
const example=require("../research/example-intake.json");
const d=DUPLEX_ATLAS;
for(const name of ["estimates","extensions","ranking"])require("../atlas-"+name+".js");
const liveBoard=buildAtlasRanking(d,buildAtlasEstimates(d)).atlasBoard();
const checked=checkCandidates(liveBoard);
const mini={...example,model:"mini",run:"f10-d2",evidence:"d2Fdb"};
if(checked.some(r=>r.key.endsWith("/f10-d2/mini") && r.decision==="withhold"))
  assert.equal(preview(mini).decision,"withhold","preserve documented attribution exclusions");
const pending=discover();
pending[0].candidates.push({model:"not-yet-reviewed",sourceRun:"f10-original",metric:"pauseSynTOR"});
assert.throws(()=>checkCandidates(liveBoard,pending),/review the newly/);
assert.throws(()=>checkCandidates(liveBoard,[]),/missing an explicit decision|retire decisions/);
assert.equal(preview(example).value,19.7);
const direct={...example,model:"freeze",run:"f10-original",evidence:"f10original"};
assert.equal(preview(direct).decision,"use direct target");
assert.throws(()=>preview({...example,evidence:"dsbSite"}),/source must/);
assert.equal(atlasRecordTrack({id:"unreviewed"}),"pending");
assert.equal(atlasRecordTrack({id:"mini",boardConfig:{runIds:["unreviewed"]}}),"pending");
const source=d.runs.find(r=>r.id==="f10-diffuplex"),template=source.rows.find(r=>r.model==="lychee");
const fixture="intake-regression-fixture";
const model={...d.models.lychee};
d.models[fixture]=model;source.rows.push({...structuredClone(template),model:fixture});
try{
  const copy={...example,model:fixture};
  assert.ok(discover().some(b=>b.candidates.some(c=>c.model===fixture)));
  assert.equal(preview(copy).value,null,"a copied candidate needs a verifiable original");
  delete source.rows.at(-1).citedFromRun;
  assert.equal(preview(copy).value,19.7,"previously unseen model can enter a frozen bridge preview");
  source.rows.at(-1).values[source.metrics.indexOf("pauseCandorTOR")]=0;
  assert.equal(preview(copy).decision,"use direct target","a measured zero retires the estimate");
}finally{source.rows.pop();delete d.models[fixture];}
const s=d.transferSpecs[0],diag=buildAtlasTransfers(d,[s]).diagnostics[0];
const receipt=require("../research/bridges/transferCandorFromSynthetic.json");
const request={...receipt,bridge:"heldout-review-test",external:[],externalTable:undefined};
assert.equal(preview(request).decision,"withhold","training fit alone cannot admit a new benchmark");
assert.throws(()=>preview({...request,external:[{model:"freeze",run:"f10-original",lineage:"Freeze"}]}),/overlaps/);
assert.throws(()=>preview({...request,contract:{}}),/contract/);
assert.throws(()=>preview({...request,pairs:request.pairs.map((p,i)=>i?p:{...p,lineage:"invented"})}),/lineage/);
assert.throws(()=>preview({...request,contract:{...request.contract,direction:"up"}}),/direction/);
const normal=preview(receipt,{replay:true});
assert.equal(normal.decision,"eligible for independent review");
assert.equal(normal.tests.length,20);
assert.equal(normal.externalStudies,6);
assert.equal(normal.studyAdditions.length,normal.externalStudies);
for(const block of normal.studyAdditions){
  assert.equal(block.tested,normal.tests.filter(test=>test.study!==block.block).length);
  assert.ok(block.folds.every(f=>f.study!==block.block && f.added.every(model=>atlasTransferProtocol(d).lineage(model)!==f.lineage)));
  assert.equal(block.common,block.folds.filter(f=>Number.isFinite(f.before)&&Number.isFinite(f.after)).length);
}
const expanded={...request,external:receipt.external};
const duplicate=preview({...expanded,external:[...expanded.external,expanded.external[0]]});
assert.equal(duplicate.decision,"withhold");
assert.equal(duplicate.abstentions.at(-1).reason,"duplicate");
assert.equal(preview({...expanded,external:receipt.external.slice(0,1)}).decision,"withhold");
assert.equal(preview({...example,model:"bayling",run:"f10-d2",evidence:d.runs.find(r=>r.id==="f10-d2").citation}).value,37.5);
assert.equal(preview({...example,model:"d2L100",run:"f10-d2",evidence:d.runs.find(r=>r.id==="f10-d2").citation}).decision,"withhold");
// Change the real target cells in memory. Range alone must never pass a bad holdout.
const broken=structuredClone(d);
for(const [id,models] of Object.entries(s.externalChecks.runs)){
  const run=broken.runs.find(r=>r.id===id);
  for(const r of run.rows.filter(r=>models.includes(r.model)))r.values[run.metrics.indexOf(s.target.metricId)]=r.values[run.metrics.indexOf(s.source.metricId)];
}
const failed=buildAtlasTransfers(broken,[s]);
assert.equal(failed.diagnostics[0].external.passed,false);
assert.ok(failed.rows.length>0 && failed.rows.every(r=>!r.transfer.rankEligible));
assert.ok(buildAtlasTransfers(d,[{...s,externalChecks:null}]).rows.every(r=>!r.transfer.rankEligible));
const protocol=atlasTransferProtocol(d);
assert.equal(protocol.studyKey("https://arxiv.org/html/2610.00316v1#A4.T13"),protocol.studyKey("https://arxiv.org/pdf/2610.00316v2"));
assert.equal(protocol.studyKey("https://github.com/test/demo/blob/b1/a"),protocol.studyKey("https://raw.githubusercontent.com/test/demo/b2/b"));
assert.equal(protocol.original("f10-diffuplex","nem11","pauseSynTOR").runId,"f10-nemotron");
assert.equal(protocol.original("f10-diffuplex","lychee","pauseSynTOR").metric,"lycheePtor");
console.log("Verified unseen model intake, source attribution, direct zero, release identity, disjoint validation and new-benchmark abstention.");
