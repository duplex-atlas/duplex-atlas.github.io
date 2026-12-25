"use strict";
// Fixed-evidence attribution. For each policy, first remove cross-setting
// credit, then separate acknowledgment conditions, then apply eligibility.
// Use the previous grouping rules until the final eligibility step.
const fs=require("node:fs"),path=require("node:path"),cp=require("node:child_process"),vm=require("node:vm"),assert=require("node:assert/strict");
const root=path.resolve(__dirname,".."),ref="437bd4e738bed916d78be0efa285733881fac9b2",rev="2026.12.25.1";
const git=(...args)=>cp.execFileSync("git",args,{cwd:root,encoding:"utf8",maxBuffer:32*1024*1024});
function load(old=false){
  const env=vm.createContext({});
  for(const file of ["data","conditions","transfer","estimates","extensions","ranking","families"].map(n=>"atlas-"+n+".js"))
    vm.runInContext(old?git("show",ref+":"+file):fs.readFileSync(path.join(root,file),"utf8"),env,{filename:file});
  const data=env.DUPLEX_ATLAS;
  assert.equal(data.revision,old?"2026.12.24.2":rev);
  return {data,track:env.atlasRecordTrack,variant:env.atlasVariantFor,build:options=>env.buildAtlasRanking(data,env.buildAtlasEstimates(data),options),group:env.groupAtlasVariants};
}
const old=load(true),next=load(),previous=old.build(),without=old.build({disableVersionCredit:true}),current=next.build();
const frozen=({revision,changes,asOf,...rest})=>JSON.stringify(rest);
assert.ok(frozen(old.data)===frozen(next.data),"the public evidence or settings changed");
assert.equal(JSON.stringify(previous.axisShares),JSON.stringify(current.axisShares));
assert.equal(JSON.stringify(previous.models.map(r=>[r.id,r.fdb])),JSON.stringify(current.models.map(r=>[r.id,r.fdb])));
const lines=[["basis","repeats","release","name","series","record","track","evidence","before_score","same_setting_score",
  "separate_feedback_score","ranked_setting_score","credit_delta","feedback_delta","before_series_rank","same_setting_rank",
  "separate_feedback_rank","published_rank","former_representative","same_setting_representative","feedback_representative",
  "published_representative","published_status","observed_inputs","estimated_inputs","same_setting_abilities"]];
const num=x=>Number.isFinite(x)?x.toFixed(6):"";
const index=rows=>new Map(rows.map(x=>[x.id,x]));
const near=(a,b,id)=>assert.ok(a===b||Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<1e-7,id+" "+a+" "+b);
const describe=(r,full)=>JSON.stringify(r.inputs.filter(i=>full||i.scenarioId!=="listenerFeedback")
  .map(i=>[i.scenarioId,i.runId,i.metricId,i.kind,i.raw,i.score,i.scope,i.weight,i.estimateId,i.repeatSelection?.usedRunIds]));
const summarise=(a,b)=>{
  let up=0,down=0,same=0,out=0,representatives=0,changedScores=0;
  for(const [id,g] of a){
    const other=b.get(id);
    if(!other){out++;continue;}
    if(other.rank===g.rank)same++;else if(other.rank<g.rank)up++;else down++;
    if(other.leader.id!==g.leader.id)representatives++;
    if(Math.abs(other.leader.score-g.leader.score)>1e-7)changedScores++;
  }
  return {up,down,same,out,representatives,changedScores};
};
for(const basis of ["mixed","measured"])for(const policy of ["mean","latest"]){
  const [former,same,live]=[previous,without,current].map(e=>e.atlasBoard(basis,policy));
  const first=index(former),second=index(same);
  assert.equal(first.size,live.length);
  assert.equal(second.size,live.length);
  const simulated=live.map(r=>r.tier==="evidence"?{...r,rank:1}:r);
  const tables=[former,same,simulated,live].map((rows,i)=>index((i===3?next:old).group(rows,rows)));
  const [a,b,c,published]=tables,awaiting=index(next.group(live,live,"awaiting"));
  let credited=0,feedback=0;
  for(const r of live.slice().sort((r,s)=>r.id.localeCompare(s.id,"en"))){
    const x=first.get(r.id),y=second.get(r.id);
    assert.ok(x&&y,r.id);
    assert.equal(describe(x,true),describe(y,true),r.id);
    assert.equal(describe(y,false),describe(r,false),r.id);
    assert.equal(y.coverageCredit,r.coverageCredit,r.id);
    assert.equal(r.versionCredit,0);
    near(y.score,x.score===null?null:x.score-x.versionCredit,r.id);
    if(x.versionCredit>0)credited++;
    if(Math.abs(y.score-r.score)>1e-7)feedback++;
    const track=next.track(r.model);
    const id=track==="release"?next.variant(r.model).id:null;
    const series=tables.map(m=>m.get(id)),group=published.get(id)||awaiting.get(id);
    const status=awaiting.has(id)?"awaiting":published.has(id)?"ranked":track==="release"?"unscored":track;
    lines.push([basis,policy,rev,group?.name||r.model.name,id,r.id,track,r.tier,num(x.score),num(y.score),num(r.score),
      r.rank?num(r.score):"",num(-x.versionCredit),Number.isFinite(r.score)?num(r.score-y.score):"",
      ...series.map(g=>g?.rank),...series.map(g=>g?.leader.id),status,r.observedCount,r.estimatedCount,r.measuredAxisCount]);
  }
  assert.deepEqual([...a.keys()].sort(),[...published.keys(),...awaiting.keys()].sort());
  console.log(JSON.stringify({basis,policy,all:live.length,credited,feedback,ranked:published.size,awaiting:awaiting.size,
    bySetting:summarise(a,b),byFeedback:summarise(b,c),byEligibility:summarise(c,published),overall:summarise(a,published)}));
}
const csv=lines.map(line=>line.map(v=>'"'+String(v??"").replaceAll('"','""')+'"').join(",")).join("\n")+"\n";
const file="reviews/"+rev+"-rule-replay.csv",dest=path.join(root,file);
if(process.argv.includes("--write")){
  if(git("ls-tree","--name-only","HEAD","--",file).trim())assert.ok(git("show","HEAD:"+file).replaceAll("\r\n","\n")===csv);
  fs.writeFileSync(dest,csv);
}else assert.ok(fs.readFileSync(dest,"utf8").replaceAll("\r\n","\n")===csv,"check the four-stage policy replay");
