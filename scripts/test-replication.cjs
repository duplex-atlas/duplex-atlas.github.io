"use strict";
// Exercise failure paths using only copies of the public data in memory.
const assert=require("node:assert/strict"),crypto=require("node:crypto");
for(const id of ["data","conditions","transfer"]) require("../atlas-"+id+".js");
const {replay,replications}=require("./replicate-transfer.cjs"),{evaluate}=require("./study-addition.cjs");
const policy=require("../research/replications.json").find(r=>r.bridge==="transferCandorFromSynthetic");
const clone=structuredClone,source=DUPLEX_ATLAS;
const run=(d,id="f10-adapt")=>d.runs.find(r=>r.id===id);
const change=(fn,pattern)=>{
  const d=clone(source),registry=clone(policy);
  fn(d,registry);
  assert.throws(()=>replay(d,registry),pattern);
};
// The latest complete cell replaces its predecessor. An absent field
// keeps its old observation and a new measured zero is eligible.
{
  const d=clone(source), a=run(d,"f10-original"),b=clone(a);
  b.id="test-corrected";
  b.rows=b.rows.filter(r=>r.model==="freeze");
  b.rows[0].values=b.metrics.map(m=>m==="pauseSynTOR"?0:null);
  d.runs.push(b);
  const panel={family:a.family,metrics:["pauseSynTOR","pauseCandorTOR"],models:["freeze"],
    reports:[a,b].map((r,i)=>({runId:r.id,reportId:"series",officialSeries:"same",
      revisionSource:r.citation,date:"2026-01-0"+(i+1)}))};
  d.repeatPanels.push(panel);
  const registry=atlasTransferProtocol(d);
  assert.equal(registry.cell(a.id,"freeze","pauseSynTOR"),null);
  assert.equal(registry.original(b.id,"freeze","pauseSynTOR").value,0);
  assert.ok(registry.original(a.id,"freeze","pauseCandorTOR"));
  assert.ok(registry.original(a.id,"mos","pauseSynTOR"));
  for(const key of ["inputModalities","languages"]){
    const saved=a[key];
    a[key]=["a","b"];
    b[key]=["b","a"];
    assert.equal(atlasTransferProtocol(d).cell(b.id,"freeze","pauseSynTOR").value,0);
    b[key]=["a"];
    assert.equal(atlasTransferProtocol(d).cell(b.id,"freeze","pauseSynTOR"),null);
    a[key]=saved;
    delete b[key];
  }
  panel.reports[1].revisionSource="unverified";
  assert.equal(atlasTransferProtocol(d).original(b.id,"freeze","pauseSynTOR"),null);
  assert.equal(atlasTransferProtocol(d).original(a.id,"freeze","pauseSynTOR"),null);
}
const real=replay(source,policy);
// Bridge-Duplex, v1 PDF p. 24, Table 10. The first Candor label spans both
// smooth turn-taking columns. Only the next two cells belong to pause handling.
// Keep the published fractions independent of both Atlas copies of this table.
{
  const table=source.publishedTables.find(t=>t.id==="bridge-duplex-fdb1");
  const trial=run(source,"f10-bridge-duplex");
  const pairs=[
    ["Moshi","moska",0.993,1.000],
    ["F-Actor","fActor",0.431,0.704],
    ["PersonaPlex","pers",0.241,0.324],
    ["KAME","kame",0.263,0.616],
    ["MoshiRAG","moshiRag",0.299,0.468],
    ["Bridge-Duplex (F-Actor)",null,0.569,0.560],
    ["Bridge-Duplex (Moshi)",null,0.329,0.282]
  ];
  const cells=["Synthetic TOR (%)","Candor TOR (%)"].map(label=>table.columns.findIndex(c=>c[0]===label));
  const metrics=["pauseSynTOR","pauseCandorTOR"].map(key=>trial.metrics.indexOf(key));
  const cases=[...real.tests,...real.abstentions].filter(p=>p.study==="arxiv:2612.23558");
  assert.equal(table.rows.length,pairs.length);
  assert.equal(cases.length,pairs.filter(p=>p[1]).length);
  for(const [name,id,synthetic,candor] of pairs){
    const expected=[synthetic,candor].map(p=>Number((100*p).toFixed(1)));
    const row=table.rows.find(r=>r[0]===name);
    assert.deepEqual(cells.map(i=>row[i]),expected,"Table 10 pause columns for "+name);
    if(!id)continue;
    const entry=trial.rows.find(r=>r.model===id);
    assert.equal(entry.sourceTableName,name);
    assert.deepEqual(metrics.map(i=>entry.values[i]),expected,"Rank input for "+name);
    const test=cases.find(p=>p.model===id);
    assert.deepEqual([test.source,test.target],expected,"Replication input for "+name);
  }
  assert.ok(real.abstentions.some(t=>t.id==="f10-bridge-duplex/moska"&&t.reason==="out of support"));
  const frozen=require("../research/releases/2026.12.24.1-sensitivity.json").followUps.find(b=>b.bridge===policy.bridge);
  const batch=frozen.perBatch.find(b=>b.revision==="2026.12.17.1");
  assert.deepEqual([batch.attempted,batch.n,batch.prediction,batch.copy,batch.trainingMean],[10,9,11.57,16.96667,24.89821]);
  const revised=real.perBatch.find(b=>b.revision===batch.revision);
  assert.equal(revised.amendedIn,"2026.12.24.2");
  assert.deepEqual([revised.attempted,revised.n,revised.studies,revised.prediction,revised.copy,revised.trainingMean],
    [19,18,2,12.6925,18.06917,23.20369]);
  const fish=real.tests.filter(x=>x.study==="arxiv:2612.21921");
  assert.equal(fish.length,14);
  assert.deepEqual(fish.filter(x=>x.model==="higgs15").map(x=>[x.id,x.target]),[["f10-fish-api/higgs15",39.4]]);
  assert.ok(!fish.some(x=>["nem11","sophon29v2"].includes(x.model)));
  const act=real.tests.filter(x=>x.study==="arxiv:2612.32383");
  assert.deepEqual(act.map(x=>[x.model,x.source,x.target,x.prediction]).sort(),[
    ["liveAct",4.4,25,11.6],["mini",9.5,8.8,16.7]]);
  assert.equal(new Set(act.map(x=>x.lineage)).size,1);
  change((_,p)=>p.batches.find(b=>b.amendedIn).amendedIn=batch.revision,/Amendments/);
}
assert.equal(real.attempted,real.tests.length+real.abstentions.length);
assert.ok(real.tests.every(p=>p.source>=p.trainRange[0] && p.source<=p.trainRange[1]));
assert.ok(real.tests.every(p=>p.neighbors.every(n=>atlasTransferProtocol(source).lineage(n)!==p.lineage)));
const batch=real.perBatch.find(b=>b.revision==="2026.12.12.3");
assert.deepEqual([batch.attempted,batch.n,batch.studies,batch.prediction,batch.copy],[9,8,3,10.5,9.36667]);
assert.equal(real.tests.filter(t=>t.model==="kame"&&t.revision===batch.revision).length,2);
assert.ok(real.abstentions.some(t=>t.id==="f10-listen/mosko"&&t.reason==="out of support"));
assert.equal(real.perStudy.find(s=>s.study==="arxiv:2609.29217").gain,0);
assert.equal(real.overlap.priorModel.n+real.overlap.unseenModel.n,real.tests.length);
assert.ok(real.overlap.priorModel.ids.includes("f10-listen/personaRl"));
assert.ok(real.overlap.unseenModel.ids.includes("f10-kame-nano/kame"));
assert.ok(!real.overlap.unseenLineage.ids.includes("f10-kame-nano/kame"));
change((d,p)=>p.historicalAliases["kyutai-fdb1/PersonaPlex"]="mini",/historical identity/);
assert.throws(()=>replications(source,[]),/Missing follow-up/);
assert.throws(()=>replications(source,[policy,policy]),/Duplicate replication/);
change((d,r)=>delete r.batches[0].runs["f10-adapt"],/Review paired/);
change((d,r)=>r.batches[0].runs["f10-listen"].pop(),/Review every row/);
change((d,r)=>r.batches.push(clone(r.batches[0])),/Invalid replication batch/);
change(d=>run(d).rows[0].values[run(d).metrics.indexOf("pauseSynTOR")]=null,/Review original pair/);
change(d=>run(d).rows[0].citedFromRun="f10-original",/Review original pair/);
change(d=>run(d).rows[0].values[run(d).metrics.indexOf("pauseCandorTOR")]+=1,/Review original pair/);
change(d=>d.publishedTables.find(t=>t.id===run(d).publishedTable).rows.length=0,/Review original pair/);
change(d=>{d.studyAliases={...d.studyAliases,"arxiv:2609.29217":atlasTransferProtocol(d).cell("f10-original","freeze","pauseSynTOR").study};},/already used/);
change((d,r)=>{
  const other=clone(run(d));other.id="fixture-duplicate";d.runs.push(other);
  r.batches[0].runs[other.id]=other.rows.map(row=>row.model);
},/Repeated deployment/);
change(d=>d.runs.push({...clone(run(d)),id:"fixture-added-study"}),/Review paired/);
const copy=clone(source),copyRegistry=clone(policy);
const repeated={...clone(run(copy)),id:"fixture-reprint"};
copy.runs.push(repeated);
const hash=crypto.createHash("sha256").update(JSON.stringify(repeated)).digest("hex");
copyRegistry.exclusions.push(...repeated.rows.map(row=>({run:repeated.id,model:row.model,reason:"Repeated deployment",evidence:repeated.citation,hash})));
assert.deepEqual(replay(copy,copyRegistry).fresh,real.fresh);
repeated.rows[0].values[0]=null;
assert.throws(()=>replay(copy,copyRegistry),/changed exclusion/);
const points=[10,20,30,40].map((v,i)=>({source:v,target:v+i+1,model:"m"+i,family:"f"+i}));
const tie=evaluate(points,25);
assert.equal(tie.neighbors.length,4);
assert.equal(tie.prediction,27.5);
assert.equal(evaluate(points.toReversed(),25).prediction,tie.prediction);
assert.equal(evaluate(points,41).reason,"out of support");
assert.match(evaluate(points.map(p=>({...p,family:"same"})),25).reason,/lineages/);
assert.equal(evaluate(points.map(p=>({...p,target:100})),40).reason,"outside 0–100");
console.log("Verified replication coverage, study isolation, original cells, boundary ties and abstentions.");
