"use strict";
// Re-score a frozen release after a later author report becomes available.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
require("../atlas-data.js");
const d=DUPLEX_ATLAS,revision=process.argv[2]||d.revision;
if(!/^\d{4}\.\d\d\.\d\d\.\d+$/.test(revision))throw Error("Invalid release revision");
const frozen=require(path.join(__dirname,"../research/releases",revision+".json"));
const matchesFile=process.argv[3];
const matches=matchesFile?JSON.parse(fs.readFileSync(matchesFile,"utf8")):[];
const forecasts=frozen.forecasts;
const results=[];
for(const f of forecasts){
  const observed=[];
  for(const run of d.runs){
    if(!f.targetFamilies.includes(run.family))continue;
    const r=run.rows.find(r=>r.model===f.model);
    const value=r?.values[run.metrics.indexOf(f.targetMetric)];
    if(Number.isFinite(value))observed.push({run:run.id,value,url:d.sources[run.citation].url});
  }
  const confirmations=matches.filter(m=>m.forecast===f.id);
  assert.ok(confirmations.length<=1,"repeat reports require a protocol-specific, documented adjudication");
  const proof=confirmations[0];
  let target=null;
  if(proof){
    assert.ok(d.sources[proof.setupSource]?.url && proof.deployment?.trim() && proof.firstPublicDate>frozen.date,"a prospective match requires public setup proof and a later first-public date");
    target=observed.find(r=>r.run===proof.targetRun);
    assert.ok(target,"confirmed target observation missing");
  }
  results.push({forecast:f.id,model:f.model,status:target?"matched":observed.length?"deployment or chronology review":"awaiting target",
    predicted:f.value,observed:target?.value??null,source:f.sourceValue,trainingMean:f.trainingMean,candidates:observed});
}
assert.ok(matches.every(m=>results.some(r=>r.forecast===m.forecast)),"unrecognized forecast match");
const scored=results.filter(r=>r.status==="matched");
const mae=key=>scored.length?scored.reduce((s,r)=>s+Math.abs(r[key]-r.observed),0)/scored.length:null;
console.log(JSON.stringify({frozen:revision,against:d.revision,registered:results.length,matched:scored.length,
  mae:mae("predicted"),sourceCopyMae:mae("source"),trainingMeanMae:mae("trainingMean"),results},null,2));
