"use strict";
// Reproduce the 24 December rule change on the previous public observations.
// No fitting, rank-based scaling, or changes to the production engine.
const fs=require("node:fs"),path=require("node:path"),cp=require("node:child_process");
const vm=require("node:vm"),assert=require("node:assert/strict");
const root=path.resolve(__dirname,".."),ref="2fce851b0488ecf7724db16b18cea812befef940";
const revision="2026.12.24.1",oldRevision="2026.12.21.1";
const read=f=>fs.readFileSync(path.join(root,f),"utf8");
const frozen=new Map();
function before(file){
  if(!frozen.has(file))frozen.set(file,cp.execFileSync("git",["show",ref+":"+file],
    {cwd:root,encoding:"utf8",maxBuffer:32*1024*1024}));
  return frozen.get(file);
}
function load(oldData,oldEngine){
  const env=vm.createContext({});
  for(const name of ["data","conditions","transfer","estimates","extensions","ranking","families"]){
    const file="atlas-"+name+".js";
    vm.runInContext((oldEngine||oldData&&name==="data"?before:read)(file),env,{filename:file});
  }
  const data=env.DUPLEX_ATLAS;
  assert.equal(data.revision,oldData?oldRevision:revision,"run from the "+revision+" release tree");
  const engine=env.buildAtlasRanking(data,env.buildAtlasEstimates(data));
  const rows=(rep)=>engine.atlasBoard("mixed",rep);
  const group=rows=>new Map(env.groupAtlasVariants(rows,rows).map(g=>[g.id,g]));
  return {engine,rows,group};
}
const previous=load(true,true),fixed=load(true,false),current=load(false,false);
const base=previous.rows(), oldMean=previous.rows("mean"), observations=fixed.rows("mean"), live=current.rows();
const near=(a,b,key)=>assert.ok(Math.abs(a-b)<1e-7,key+" "+a+" vs "+b);
const nominal={interrupt:.2,continuation:.2,turn:.2,dialogue:.15,tools:.10,control:.10,extensions:.05};
const axes=Object.keys(nominal),core=axes.slice(0,3);
const meanScore=i=>i.contrast?i.raw:i.score;
const sum=(xs,f)=>xs.reduce((s,x)=>s+f(x),0);
// Alternative policies are evaluated independently using a threshold integral.
// The minimum of the joint score occurs at a change of order or an endpoint.
function variant(row,{equal=false,paired=true,curve=.5,reserve=.04}={}){
  const width=(a,i)=>i.weight/nominal[a];
  const score=i=>paired?i.score:meanScore(i);
  const joint=row.inputs.find(i=>i.jointFloor);
  const k=joint?.combinedBehaviors.length-1, total=(k+1)*joint?.raw;
  const cuts=[0];
  if(joint){
    const lo=Math.max(0,total-100*k), hi=Math.min(100,total);
    cuts.splice(0,1,lo,hi);
    for(const i of row.inputs.filter(i=>!i.jointFloor&&core.includes(i.axis))){
      const split=i.axis==="interrupt"?score(i):total-k*score(i);
      if(split>lo&&split<hi)cuts.push(split);
    }
  }
  return Math.min(...cuts.map(x=>{
    const quality={};
    for(const a of axes){
      const inputs=row.abilities[a].inputs.map(i=>({w:width(a,i),v:
        !i.jointFloor?score(i):a==="interrupt"?x:(total-x)/k}));
      const levels=[...new Set([0,...inputs.map(i=>i.v)])].sort((a,b)=>a-b);
      quality[a]=sum(levels,t=>{
        if(t===0)return 0;
        const c=sum(inputs.filter(i=>i.v>=t),i=>i.w);
        return (t-levels[levels.indexOf(t)-1])*c/(curve+(1-curve)*c);
      });
    }
    const weak=Math.min(...core.map(a=>quality[a]));
    return row.coverageCredit+.95*sum(axes,a=>(equal?1/7:nominal[a])*quality[a]-
      (core.includes(a)?reserve*(quality[a]-weak):0));
  }));
}
function calculate(params){
  return fixed.group(observations.map(r=>Number.isFinite(r.score)?{...r,score:variant(r,params)}:r));
}
// Reusing the exact measured and estimated source cells is a precondition
// for attributing a change to the formula rather than the input registry.
const describe=r=>JSON.stringify(r.inputs.map(i=>[i.runId,i.metricId,i.raw,i.kind,i.estimateId,i.scope,i.scenarioId,
  i.repeatSelection?.usedRunIds]).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b),"en")));
const pairs=oldMean.filter(r=>Number.isFinite(r.score)).map(r=>[r,observations.find(v=>v.id===r.id)]);
assert.equal(pairs.length,observations.filter(r=>Number.isFinite(r.score)).length);
const oldFormula={equal:true,paired:false,curve:1,reserve:0};
for(const [a,b] of pairs){
  assert.ok(b,a.id);
  assert.equal(describe(a),describe(b),a.id+" changed input");
  near(a.coverageCredit,b.coverageCredit,a.id+" credit");
  near(a.score,variant(b,oldFormula),a.id+" old formula");
  near(b.score,variant(b),a.id+" new formula");
}
for(const r of live)if(Number.isFinite(r.score))near(r.score,variant(r),r.id+" full data");
const panels={
  published:previous.group(base),old_mean:previous.group(oldMean),
  weights:calculate({paired:false,curve:1,reserve:0}),
  paired:calculate({curve:1,reserve:0}),layers:calculate({reserve:0}),
  fixed:fixed.group(observations),fixed_latest:fixed.group(fixed.rows("latest")),
  softer_coverage:calculate({curve:1/3}),firmer_coverage:calculate({curve:2/3}),
  reserve_6:calculate({reserve:.02}),reserve_18:calculate({reserve:.06}),
  current:current.group(live)
};
const names=Object.keys(panels);
for(const [name,groups] of Object.entries(panels)){
  assert.equal(groups.size,name==="current"?89:88,name);
  if(name==="published"||name==="current"){
    const id=name==="published"?oldRevision:revision;
    const board=JSON.parse(read("research/releases/"+id+".json")).board;
    assert.equal(groups.size,board.length);
    for(const r of board){
      const g=groups.get(r.release);
      assert.deepEqual([g.rank,g.leader.id],[r.rank,r.record],r.release+" "+name);
      near(+g.leader.score.toFixed(4),r.score,r.release+" "+name);
    }
  }
}
function compare(left,right){
  const a=panels[left],b=panels[right],ids=[...a.keys()].filter(i=>b.has(i));
  const count=f=>ids.filter(i=>f(a.get(i),b.get(i))).length;
  const changes=ids.map(i=>[i,a.get(i).rank-b.get(i).rank]).sort((a,b)=>b[1]-a[1]);
  return {from:left,to:right,same:ids.length,rank:count((a,b)=>a.rank!==b.rank),
    up:count((a,b)=>a.rank>b.rank),down:count((a,b)=>a.rank<b.rank),
    points:count((a,b)=>Math.abs(a.leader.score-b.leader.score)>1e-7),
    representative:count((a,b)=>a.leader.id!==b.leader.id),
    top:[...b.values()].filter(g=>g.rank===1).map(g=>g.id),high:changes[0],low:changes.at(-1)};
}
const results=[...names.slice(1,6).map((n,i)=>compare(names[i],n)),
  ...names.slice(6).map(n=>compare("fixed",n)),compare("published","fixed"),compare("published","current")];
const columns=["series","name",...names.flatMap(k=>[k+"_rank",k+"_score",k+"_record"])];
const lines=[columns,...[...panels.current.values()].map(g=>[g.id,g.name,...names.flatMap(k=>{
  const h=panels[k].get(g.id);
  return h?[h.rank,h.leader.score.toFixed(6),h.leader.id]:["","",""];
})])];
const csv=lines.map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(",")).join("\n")+"\n";
const file="reviews/"+revision+"-scoring.csv";
if(process.argv.includes("--write")&&!fs.existsSync(path.join(root,file)))fs.writeFileSync(path.join(root,file),csv);
assert.ok(read(file).replaceAll("\r\n","\n")===csv,"scoring replay disagrees with "+file);
console.log(JSON.stringify({previous:ref,revision,verified:pairs.length,results}));
