"use strict";

const assert=require("node:assert/strict");
const {inspect}=require("./audit-provenance.cjs");
const d=DUPLEX_ATLAS, p=atlasProvenance;
const copy=structuredClone;
const original=JSON.stringify(d);
const changes=(edit,pattern)=>{
  const db=copy(d), registry=copy(p.decisions);
  edit(db,registry);
  assert.throws(()=>inspect(db,buildAtlasProvenance(db,registry)),pattern);
};
const run=(db,id)=>db.runs.find(r=>r.id===id);
const role=(runId,model)=>p.forRow(runId,model).role;
assert.equal(role("moss-fdb1","mossLive"),"provider");
assert.equal(role("moss-fdb1","gptlive"),"external");
assert.equal(role("tau-i18n","gptlive"),"external");
assert.equal(role("tau-i18n","phonic1"),"provider");
assert.equal(p.forRow("tau-i18n","phonic1").submitted,true);
assert.equal(p.forRow("tau-i18n","gptlive").team,"Sierra");
assert.equal(role("f10-d2","pers"),"unknown");
assert.equal(role("f10-author-results","gem31High"),"external");
assert.equal(role("f10-author-results","rtFdb2025"),"unknown");
assert.equal(role("humdial-challenge","humSenseDialog"),"entry");
assert.equal(role("mtalk","human"),"reference");
assert.equal(role("world-av-author","vita15"),"external");
assert.equal(p.forRow("voicebench-official","nemVbV1").submitted,true);
assert.equal(role("indic-hindi","human1"),"linked");
assert.equal(p.reading("f10-diffuplex","lychee","pauseSynTOR").origin.runId,"f10-lychee");
assert.equal(p.reading("f10-diffuplex","nem11","smoothTOR").role,"secondary");
assert.ok(p.issuesFor(p.reading("f10-nemotron","nem11","smoothTOR")).some(x=>x.status==="open"));
changes((db,r)=>r.reports.pop(),/operator for/);
changes((db,r)=>r.reports.push(r.reports[0]),/duplicate/);
changes((db,r)=>r.submissions["tau-i18n"].phonic1="tauGptSetup",/submitter metadata/);
changes((db,r)=>r.reviews=r.reviews.filter(x=>x.id!=="nemotron-turn"),/original and copy/);
changes(db=>run(db,"f3-project-difference").rows[0].values[0]+=1,/Revisit discrepancy/);
changes(db=>{
  const sample=run(db,"f10-diffuplex");
  sample.rows.find(x=>x.model==="mos").values[sample.metrics.indexOf("pauseCandorTOR")]+=1;
},/original and copy/);

// Isolated fixtures exercise badge authorization. No test-created award enters the site.
function fixture(mutator=()=>{}) {
  const a="https://example.org/first",b="https://other.example/repeat";
  const db={models:{unit:{provider:"Unit"}},sources:{a:{url:a},b:{url:b}},
    runs:["a","b"].map((id,i)=>({id,citation:id,family:"bench",metrics:["outcome"],
      rows:[{model:"unit",values:[50+i]}]}))};
  const review=Object.fromEntries(p.reviewFields.map(k=>[k,"fixture "+k]));
  const record={model:"unit",metric:"outcome",first:"a",repeat:"b",review,status:"confirmed",sources:[a,b],
    url:"https://review.example/case",tolerance:1,values:[50,51]};
  const registry={reports:[["Unit","a",{provider:"unit"}],["Reviewer","b",{external:"unit"}]],
    submissions:{},reviews:[],reproductions:[record]};
  mutator(record,db,registry);
  return buildAtlasProvenance(db,registry);
}
const good=fixture();
assert.deepEqual(good.warnings,[]);
assert.equal(good.awards.length,1);
const example=(kind,runId="a")=>({model:{id:"unit"},abilities:{},inputs:[{kind,runId,metricId:"outcome",axis:"turn"}]});
assert.equal(good.describe(example("observed")).awards.length,1);
assert.equal(good.describe(example("estimated")).awards.length,0);
assert.equal(good.describe(example("observed","unrelated")).awards.length,0);
for(const change of [
  x=>x.status="pending",x=>x.url="",x=>x.sources.reverse(),x=>x.values[1]++,x=>x.tolerance=.99,
  x=>x.tolerance=-1,x=>x.review.release="unknown",x=>delete x.review.scorer,
  (x,db)=>db.runs[1].family="adapted",(x,db)=>db.runs[1].rows[0].citedFromRun="a",
  (x,db)=>{db.sources.b.url=x.sources[1]=x.sources[0]+"#section";},
  (x,db,r)=>r.reports[1][0]="Unit",(x,db,r)=>r.reports[1][2]={linked:"unit"},
  (x,db,r)=>r.reports[1][2]={unknown:"unit"},(x,db,r)=>r.reports[1][2]={provider:"unit"}
]){
  const bad=fixture(change);
  assert.equal(bad.awards.length,0);
  assert.ok(bad.warnings.some(w=>w.startsWith("Invalid reproduction")));
}
assert.equal(original===JSON.stringify(d),true,"Audit mutated public data");
console.log("Checked attribution, copies, open decisions, eligibility and rejection cases for independent reruns.");
