"use strict";
const assert=require("node:assert/strict");
const {preview,discover}=require("./review-intake.cjs");
const example=require("../research/example-intake.json");
const d=DUPLEX_ATLAS;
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
  assert.equal(preview(copy).value,19.7,"previously unseen model can enter a frozen bridge preview");
  source.rows.at(-1).values[source.metrics.indexOf("pauseCandorTOR")]=0;
  assert.equal(preview(copy).decision,"use direct target","a measured zero retires the estimate");
}finally{source.rows.pop();delete d.models[fixture];}
const s=d.transferSpecs[0],diag=buildAtlasTransfers(d,[s]).diagnostics[0];
const request={kind:"benchmark",bridge:"heldout-review-test",evidence:"dfPause",rationale:"Replay the frozen endpoint pair.",
  ability:s.ability,source:s.source,target:s.target,contract:Object.fromEntries(["behavior","population","denominator","direction","scorer","conditions","lineagePolicy"].map(k=>[k,"See pinned FDB protocol"])),
  pairs:diag.anchors.map(a=>({model:a.modelId,sourceRun:a.sourceRunId,targetRun:a.targetRunId,lineage:a.family})),external:[]};
assert.equal(preview(request).decision,"withhold","training fit alone cannot admit a new benchmark");
assert.throws(()=>preview({...request,external:[{model:"freeze",run:"f10-original",lineage:"Freeze"}]}),/overlaps/);
assert.throws(()=>preview({...request,contract:{}}),/contract/);
console.log("Verified unseen model intake, source attribution, direct zero, release identity, disjoint validation and new-benchmark abstention.");
