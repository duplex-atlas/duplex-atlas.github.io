"use strict";
// This is a review queue, never an implicit conversion from shared vocabulary.
const assert=require("node:assert/strict");
for(const f of ["data","conditions","transfer","estimates","extensions","ranking","families"])require("../atlas-"+f+".js");
const d=DUPLEX_ATLAS, registry=atlasTransferProtocol(d), rank=buildAtlasRanking(d);
const {performanceRoutes}=require("../.agents/skills/duplex-atlas-scoring/scripts/audit-coverage.cjs");
const {compareSetup,splitCohorts,decisions,screenRate}=require("../.agents/skills/duplex-atlas-estimates/scripts/audit-gaps.cjs");

// Reproduce only the already published V1 snapshots. Their scanner treated a
// full-suite/subset array as one unnamed endpoint. Never use it for live intake.
function archivedRoutes(){
  const primary=new Map();
  for(const [axis,scenarios] of Object.entries(rank.boardScenarios))for(const s of scenarios){
    for(const p of s.protocols)for(const m of p.routes||[p])primary.set(m.family+"/"+m.metricId,{axis,behavior:s.id});
  }
  return primary;
}

function scan(primary,archived=false){
const familyOf=id=>registry.lineage(id), entries=[], receipts=[];
const collection=new Map();
const releaseModels=rank.boardModels.filter(m=>atlasRecordTrack(m)==="release");
const eligible=new Map();
for(const m of releaseModels){
  if(!eligible.has(m.id))eligible.set(m.id,[]);
  eligible.get(m.id).push(m);
}
const compatible=(id,...runs)=>eligible.get(id)?.some(m=>!m.allowedRuns||runs.every(r=>m.allowedRuns.has(r)));
const reviewed=new Set();
for(const run of d.runs)for(const [col,id] of run.metrics.entries()){
  const route=run.family+"/"+id;
  const axes=rank.endorsementAxes.get(route);
  const directed=primary.get(route);
  const source=d.sources[run.metricSources?.[id]||run.citation]?.url;
  assert.ok(source && source.startsWith("https://"),run.id+"/"+id+" source");
  const seen=new Set(), states={empty:0,copy:0,research:0,available:0}, models=new Map();
  for(const row of run.rows){
    assert.ok(!seen.has(row.model),run.id+"/"+row.model+" duplicate model");seen.add(row.model);
    const value=row.values[col];
    if(!Number.isFinite(value)){states.empty++;continue;}
    const c=registry.cell(run.id,row.model,id);
    const replaced=!c && registry.archivedCell(run.id,row.model,id);
    if(run.sourceTableScores?.[id]){
      assert.ok(c || replaced,run.id+"/"+row.model+"/"+id+" conflicts with the original table");
      const token=[run.publishedTable,row.sourceTableName,JSON.stringify(row.sourceTableConditions||{}),run.sourceTableScores[id]].join("/");
      if(reviewed.has(token))assert.ok(row.citedFromRun || run.repeatedReference,"duplicate table cell "+token);
      reviewed.add(token);
    }
    if(replaced){states.superseded=(states.superseded||0)+1;continue;}
    if(row.citedFromRun){states.copy++;continue;}
    if(!compatible(row.model,run.id)){states.research++;continue;}
    assert.ok(c,"invalid endpoint "+run.id+"/"+row.model+"/"+id);
    models.set(row.model,value);states.available++;
  }
  const m=d.metrics[id], endpoint={run:run.id,metric:id,route,source,study:registry.studyKey(source),
    behavior:directed?.behavior||null,axes:axes?[].concat(axes):[],unit:m.unit,direction:m.direction,states};
  receipts.push(endpoint);
  if(!axes || !models.size)continue;
  entries.push({...endpoint,models});
  if(!collection.has(route))collection.set(route,new Set());
  for(const model of models.keys())collection.get(route).add(model);
}
const queue=[],summary={};
const unique=values=>new Set(archived ? values : values.filter(Boolean)).size;
const slotKeys=new Set(primary.keys());
for(const axis of rank.boardScoreAxes)summary[axis]={measures:0,performance:0,sourcePairs:0,sharedModels:0,sameConfig:0,fourLineages:0,missingTargets:0};
for(const axis of Object.keys(summary)){
  const stats=summary[axis],screen=entries.filter(e=>e.axes.includes(axis));
  stats.measures=screen.length;stats.performance=screen.filter(e=>e.behavior).length;
  for(const a of screen)for(const b of screen){
    if(!b.behavior || a.route===b.route)continue;
    if (d.metrics[a.metric].aggregate || d.metrics[b.metric].aggregate) continue;
    const rates=archived?a.unit==="%"&&b.unit==="%":screenRate(a.metric)&&screenRate(b.metric);
    if(!rates || a.direction!==b.direction)continue;
    if(a.behavior && a.behavior!==b.behavior)continue;
    stats.sourcePairs++;
    const common=[...a.models.keys()].filter(id=>b.models.has(id));
    if(!common.length)continue;
    stats.sharedModels++;
    const setups=common.filter(id=>compatible(id,a.run,b.run));
    if(setups.length)stats.sameConfig++;
    const lines=unique(setups.map(familyOf));
    if(lines<4)continue;
    stats.fourLineages++;
    const missing=[...a.models.keys()].filter(id=>!collection.get(b.route)?.has(id));
    if(missing.length)stats.missingTargets++;
    queue.push({axis,sameStudy:a.study===b.study,behavior:b.behavior,left:a.run,sourceMetric:a.metric,right:b.run,targetMetric:b.metric,
      sourceUrl:a.source,targetUrl:b.source,models:common,overlap:setupReview(setups,a,b),lineages:lines,missing});
  }
}
function setupReview(ids,a,b){
  if(!archived)return ids.map(id=>compareSetup(id,a,b));
  const fields=["revision","endpoint","backend","precision","quantization","weightFormat"];
  const lookup=(e,m)=>atlasConditions.configFor(d.runs.find(r=>r.id===e.run),m,e.metric)||{};
  return ids.map(id=>{
    const left=lookup(a,id),right=lookup(b,id),contradictions=fields.filter(k=>left[k]&&right[k]&&left[k]!==right[k]);
    return {model:id,lineage:familyOf(id),conflicts:contradictions,
      incomplete:fields.filter(k=>!left[k]||!right[k])};
  });
}
queue.sort((a,b)=>b.lineages-a.lineages||b.missing.length-a.missing.length||a.left.localeCompare(b.left,"en"));
// The screen is deliberately permissive. Even an apparently helpful model
// fit cannot establish behavior equivalence, or supply independent test data.
const {codes,reasons}=decisions();
const mean=xs=>xs.reduce((sum,x)=>sum+x,0)/xs.length;
const median=xs=>{xs.sort((a,b)=>a-b);return (xs[(xs.length-1)>>1]+xs[xs.length>>1])/2;};
const format=x=>Number(x.toFixed(4));
function dryRun(t){
  const values=(id,m,model)=>registry.cell(id,model,m).value;
  const pairs=t.overlap.filter(p=>!p.conflicts.length && (archived || p.lineage)).map(p=>({...p,
    x:values(t.left,t.sourceMetric,p.model),y:values(t.right,t.targetMetric,p.model)}));
  const grouped=Object.groupBy(pairs,p=>p.lineage);
  const centers=Object.values(grouped).map(rows=>{
    const middle=median(rows.map(r=>r.x));
    return rows.slice().sort((a,b)=>Math.abs(a.x-middle)-Math.abs(b.x-middle)||a.model.localeCompare(b.model,"en"))[0];
  });
  if(centers.length<4)return {eligible:false,reason:"insufficient distinct lineages after setup check"};
  const results=pairs.map(p=>{
    const training=centers.filter(c=>c.lineage!==p.lineage)
      .map(c=>({...c,distance:Math.abs(c.x-p.x)})).sort((a,b)=>a.distance-b.distance);
    const nearest=training.filter(c=>c.distance<=training[2].distance+1e-9);
    const yhat=p.x+median(nearest.map(c=>c.y-c.x));
    const supported=training.some(c=>c.x<=p.x)&&training.some(c=>c.x>=p.x)&&yhat>=0&&yhat<=100;
    return {lineage:p.lineage,fit:Math.abs(p.y-yhat),copy:Math.abs(p.x-p.y),
      average:Math.abs(mean(training.map(c=>c.y))-p.y),supported};
  });
  const mae=(rs,key)=>rs.length?format(mean(Object.values(Object.groupBy(rs,r=>r.lineage)).map(g=>mean(g.map(t=>t[key]))))):null;
  const stats=rs=>({n:rs.length,fit:mae(rs,"fit"),copy:mae(rs,"copy"),average:mae(rs,"average")});
  const diagnostics=stats(results),supported=stats(results.filter(r=>r.supported));
  return {diagnostics,supported,apparentWin:diagnostics.fit<Math.min(diagnostics.copy,diagnostics.average)};
}
for(const t of queue){
  t.review=codes.get(t.left+":"+t.sourceMetric+"/"+t.right+":"+t.targetMetric)||"unreviewed";
  if(archived) t.diagnostic=dryRun(t);
  else {
    const panels=splitCohorts(t.left,t.right,t.overlap);
    t.cohorts=panels.map(({source,target,rows,lineages})=>({source,target,models:rows.map(r=>r.model),lineages}));
    // Mixed samples cannot supply a pooled holdout error. Keep the broad
    // co-listing in the queue even if no individual panel has four lineages.
    t.diagnostic=panels.length===1?dryRun(t):{eligible:false,reason:"multiple cohorts",panels:
      panels.map(({rows})=>dryRun({...t,overlap:rows}))};
  }
}
const counts={unreviewed:queue.filter(t=>t.review==="unreviewed").length,
  withinStudy:queue.filter(t=>t.sameStudy).length,crossStudy:queue.filter(t=>!t.sameStudy).length,
  crossStudyWins:queue.filter(t=>!t.sameStudy && t.diagnostic.apparentWin).length,
  apparentWins:queue.filter(t=>t.diagnostic.apparentWin).length,registeredEndpoints:receipts.length,sourceCellsChecked:reviewed.size,
  studyRoutes:entries.length,knownContracts:slotKeys.size,screened:queue.length,
  missing:queue.filter(x=>x.missing.length).length,
  noKnownConflict:queue.filter(x=>unique(x.overlap.filter(y=>!y.conflicts.length).map(y=>y.lineage))>=4).length};
if(archived){
  for(const key of Object.keys(reasons))if(!queue.some(t=>t.review===key))delete reasons[key];
} else {
  counts.fourLineagesInOneCohort=queue.filter(t=>t.cohorts.some(c=>c.lineages>=4)).length;
  counts.mixedCohorts=queue.filter(t=>t.cohorts.length>1).length;
  const anyWin=t=>(t.diagnostic.panels||[t.diagnostic]).some(p=>p.apparentWin);
  counts.apparentWins=queue.filter(anyWin).length;
  counts.crossStudyWins=queue.filter(t=>!t.sameStudy&&anyWin(t)).length;
}
const result={revision:d.revision,counts,summary,reasons,queue,
  note:"Shared names and co-listed deployments are upper bounds. Review trigger, denominator, scorer, actual build and external studies before an intake proposal. Missing means no registered independent result for this endpoint among release records."};
return {result,receipts};
}

const activeRoutes=performanceRoutes(rank);
const {result,receipts}=scan(activeRoutes);
const {counts,summary}=result;
if(process.argv.includes("--check")||process.argv.includes("--write")){
  const endpointKeys=new Set(receipts.filter(r=>r.behavior).map(r=>r.route));
  // Deterministic aggregates have no raw column. Verify the input columns
  // separately. Their counts and arithmetic are checked in audit-scores.
  const derived=new Map([
    ["esdEmotionBaseline/esdJudgeMean",["esdMatchEmotion2vec","esdMatchQwen3","esdMatchWavlm"]],
    ...["10","11","55"].map(suffix=>["tauOriginal/sierraPass"+suffix,["toAir","toRetail","toTele"]])
  ]);
  for(const key of activeRoutes.keys()){
    if(!derived.has(key))assert.ok(endpointKeys.has(key),"missing registered raw route "+key);
    else for(const metric of derived.get(key))assert.ok(receipts.some(r=>r.route===key.split("/")[0]+"/"+metric),"missing component "+metric);
  }
  assert.equal(counts.unreviewed,0,"review new pairs before publication. Run --json for the unresolved rows.");
  const frozenV1=["2026.12.12.2","2026.12.12.3","2026.12.12.4"].includes(d.revision);
  const snapshot=frozenV1?scan(archivedRoutes(),true).result:result;
  require("./release-files.cjs").publishOrVerify(d.revision,"-screen",snapshot);
}
if(process.argv.includes("--all"))console.log(JSON.stringify({...result,receipts},null,2));
else if(process.argv.includes("--json"))console.log(JSON.stringify(result,null,2));
else console.log(JSON.stringify({counts,summary}));
