"use strict";
// Re-score frozen forecasts only against later, public, adjudicated deployments.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
for(const f of ["data","conditions","transfer"])require("../atlas-"+f+".js");
const filePattern=/^\d{4}\.\d\d\.\d\d\.\d+$/;
const date=value=>typeof value==="string" && /^\d{4}-\d\d-\d\d$/.test(value) &&
  Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0,10)===value;
function scoreForecasts(d,frozen,matches=[]){
  const protocol=atlasTransferProtocol(d),results=[];
  assert.ok(Array.isArray(matches) && date(frozen.date) && date(d.asOf) && d.asOf>=frozen.date);
  const runs=new Map(d.runs.map(run=>[run.id,run]));
  for(const f of frozen.forecasts){
    const observed=[],invalid=[];
    for(const run of runs.values()){
      if(!f.targetFamilies.includes(run.family))continue;
      const i=run.metrics.indexOf(f.targetMetric);
      if(i<0 || !run.rows.some(row=>row.model===f.model && Number.isFinite(row.values[i])))continue;
      const cell=protocol.cell(run.id,f.model,f.targetMetric);
      if(!cell || cell.copy || cell.value<0 || cell.value>100){
        invalid.push({run:run.id,reason:cell?.copy?"attributed copy":"ambiguous or unverified cell"});
        continue;
      }
      observed.push({run:run.id,value:cell.value,url:cell.url,citation:cell.citation});
    }
    const confirmations=matches.filter(m=>m.forecast===f.id);
    assert.ok(confirmations.length<=1,"adjudicate repeat reports before looking at prediction errors");
    const proof=confirmations[0];
    let target=null,receipt;
    if(proof){
      assert.ok(date(proof.firstPublicDate) && proof.firstPublicDate>frozen.date && proof.firstPublicDate<=d.asOf,
        "target must have a valid later first-public date on or before the review cutoff");
      assert.ok(!frozen.knownRuns?.includes(proof.targetRun),"target report predates this frozen forecast");
      target=observed.find(r=>r.run===proof.targetRun);
      assert.ok(target,"confirmed original target observation missing");
      const run=runs.get(proof.targetRun);
      const linked=new Set([target.citation,run.citation,...(run.links||[]),...(run.rows.find(r=>r.model===f.model)?.sourceIds||[])]);
      const publicLink=id=>linked.has(id) && /^https:\/\//.test(d.sources[id]?.url);
      const dated=proof.dateSource || target.citation;
      assert.ok(publicLink(proof.setupSource) && publicLink(dated) && typeof proof.deployment==="string" && proof.deployment.trim(),
        "supply linked public evidence for the target deployment and date");
      assert.ok(proof.targetRun!==f.sourceRun && d.models[f.model],"target model or report mismatch");
      const actual=atlasConditions.configFor(run,f.model,f.targetMetric);
      for(const key of ["revision","backend","endpoint","precision","weightFormat","quantization","quantizationScope"]){
        const known=f.inputConfiguration?.[key];
        if(known && actual?.[key])assert.equal(actual[key],known,"deployment conflict: "+key);
      }
      receipt={run:target.run,source:target.url,setup:d.sources[proof.setupSource].url,dateSource:d.sources[dated].url,
        deployment:proof.deployment,firstPublicDate:proof.firstPublicDate};
    }
    results.push({forecast:f.id,model:f.model,...(Object.hasOwn(f,"release")?{release:f.release}:{}),
      status:target?"matched":observed.length || invalid.length?"deployment or chronology review":"awaiting target",
      predicted:f.value,observed:target?.value??null,source:f.sourceValue,trainingMean:f.trainingMean,candidates:observed,invalid,receipt});
  }
  assert.ok(matches.every(m=>results.some(r=>r.forecast===m.forecast)),"unrecognized forecast match");
  function summarize(items){
    const scored=items.filter(r=>r.status==="matched");
    const mae=key=>scored.length?scored.reduce((s,r)=>s+Math.abs(r[key]-r.observed),0)/scored.length:null;
    return {registered:items.length,matched:scored.length,awaitingReview:items.filter(r=>r.status==="deployment or chronology review").length,
      mae:mae("predicted"),sourceCopyMae:mae("source"),trainingMeanMae:mae("trainingMean")};
  }
  const ranked=frozen.forecasts.every(f=>Object.hasOwn(f,"release"))?summarize(results.filter(r=>r.release)):null;
  return {frozen:frozen.revision,against:d.revision,...summarize(results),ranked,results};
}
if(require.main===module){
  const d=DUPLEX_ATLAS,folder=path.resolve(__dirname,"../research/releases"),arg=process.argv[2]||d.revision;
  const all=arg==="--all";
  const revisions=all?fs.readdirSync(folder).map(f=>f.replace(/\.json$/,"")).filter(r=>filePattern.test(r)).sort():[arg];
  assert.ok(revisions.length && !(all && process.argv[3]));
  const output=[];
  for(const revision of revisions){
    if(!filePattern.test(revision))throw Error("Invalid release revision");
    const frozen=JSON.parse(fs.readFileSync(path.join(folder,revision+".json"),"utf8"));
    assert.equal(frozen.revision,revision);
    const matchesFile=process.argv[3]||path.resolve(folder,"../confirmations/"+revision+".json");
    const matches=process.argv[3]||fs.existsSync(matchesFile)?JSON.parse(fs.readFileSync(matchesFile,"utf8")):[];
    output.push(scoreForecasts(d,frozen,matches));
  }
  // Repeated forecasts are not independent samples. Never pool releases.
  console.log(JSON.stringify(all?output:output[0],null,2));
}
module.exports={scoreForecasts};
