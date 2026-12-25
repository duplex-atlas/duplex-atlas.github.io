"use strict";

// Remove a single source for one release at a time. Peers keep their published
// results. This differs from removing a study for every model in the dataset.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root=path.resolve(__dirname,"..");
for(const id of ["data","conditions","transfer","estimates","extensions","ranking","families"])require(path.join(root,"atlas-"+id+".js"));
const {afterWithdrawal}=require("./audit-admission.cjs");
const d=DUPLEX_ATLAS,protocol=atlasTransferProtocol(d),extensions=buildAtlasExtensions(d);
const ranking=buildAtlasRanking(d,buildAtlasEstimates(d));
const rows=ranking.atlasBoard("mixed","mean"),board=groupAtlasVariants(rows,rows);
const runs=new Map(d.runs.map(r=>[r.id,r]));
const key=protocol.studyKey;
const fixed=n=>+n.toFixed(1);
const links=new Map();
function findStudy(run,model,metric,index){
  // Follow explicit copies even if the secondary paper rounded differently.
  // Do not upgrade that discrepancy into independent corroboration.
  const visited=new Set();
  for(;;){
    assert.ok(run && !visited.has(run.id),"unknown or circular citation");
    visited.add(run.id);
    const row=run.rows.find(x=>x.model===model);
    assert.ok(row,run.id+" missing "+model);
    if(!row.citedFromRun)break;
    metric=row.citedMetricMap?.[metric]||metric;
    run=runs.get(row.citedFromRun);
  }
  const id=run.metricSources?.[metric]||run.citation;
  const study=key(d.sources[id].url);
  if(!links.has(study))links.set(study,new Set());
  links.get(study).add(id);
  if(index){
    if(!index.has(study))index.set(study,new Set());
    index.get(study).add(id);
  }
  return study;
}
const cells=new Map();
for(const run of runs.values())for(const r of run.rows){
  const list=run.metrics.map((metric,i)=>Number.isFinite(r.values[i])?findStudy(run,r.model,metric):null);
  cells.set(r,list);
}
function traces(row){
  const direct=new Set(),reference=new Set(),estimates=new Set();
  const performanceLinks=new Map(),evidenceLinks=new Map();
  for(const axis of ranking.boardScoreAxes){
    const a=row.abilities[axis];
    // Other settings are discoverable, but contribute neither credit nor
    // measurements to this representative. Mask all settings separately.
    for(const e of a.measuredEvidence){
      const label=e.runId?findStudy(runs.get(e.runId),row.model.id,e.metricId,evidenceLinks):key(e.supplement.sourceUrl);
      reference.add(label);
    }
    for(const input of a.inputs){
      if(input.kind==="estimated"){
        estimates.add(findStudy(runs.get(input.sourceRunId),row.model.id,input.sourceMetricId,performanceLinks));
        continue;
      }
      const from=input.repeatSelection?.usedRunIds||[input.sourceRunId||input.runId];
      for(const id of from)direct.add(findStudy(runs.get(id),row.model.id,input.sourceMetricId||input.metricId,performanceLinks));
      for(const c of input.components||[])direct.add(findStudy(runs.get(c.runId),row.model.id,c.metricId,performanceLinks));
    }
  }
  return {direct,reference,estimates,performanceLinks,evidenceLinks};
}
function assess(g){
  const all=ranking.boardModels.filter(m=>atlasRecordTrack(m)==="release" && atlasVariantFor(m).id===g.id);
  const ids=new Set(all.map(m=>m.id));
  const observed=traces(g.leader);
  const sources=new Map();
  function include(study,url){
    if(!sources.has(study))sources.set(study,new Set());
    if(url)sources.get(study).add(url);
  }
  for(const run of runs.values())for(const row of run.rows)if(ids.has(row.model)){
    cells.get(row).forEach((study,i)=>{
      if(!study)return;
      const source=d.sources[run.metricSources?.[run.metrics[i]]||run.citation];
      include(study,key(source.url)===study?source.url:null);
    });
  }
  const supplements=new Set();
  for(const m of all)for(const item of Object.values(extensions.forModel(m)).flat()){
    if(!item.runId && item.sourceUrl){include(key(item.sourceUrl),item.sourceUrl);supplements.add(key(item.sourceUrl));}
  }
  for(const src of [...observed.direct,...observed.reference,...observed.estimates])assert.ok(sources.has(src),src);
  const changes=[];
  for(const [src,urls] of sources){
    const masked={...d,runs:d.runs.map(run=>{
      const affected=run.rows.filter(r=>ids.has(r.model)&&cells.get(r).includes(src));
      if(!affected.length)return run;
      return {...run,rows:run.rows.map(r=>!affected.includes(r)?r:{...r,values:r.values.map((v,i)=>cells.get(r)[i]===src?null:v)})};
    })};
    // Evaluate the fixed prediction protocol with masked observations. Keep
    // other studies and their anchors, including published table matches.
    const predictions=buildAtlasEstimates(masked);
    // Table-only material can otherwise re-enter as a fallback credit. This
    // view is used solely to recompute the target, with all peers held fixed.
    const target=supplements.has(src)?{...masked,
      publishedTables:d.publishedTables.map(t=>key(t.url)===src?{...t,rows:[]}:t),
      servingComparison:key(d.sources.dailyServing?.url)===src?null:d.servingComparison}:masked;
    const reduced=buildAtlasRanking(target,predictions).atlasBoard("mixed","mean");
    const rechecked=afterWithdrawal(target,reduced.filter(r=>ids.has(r.model.id)));
    const eligible=rechecked.filter(r=>r.rank>0&&atlasRecordTrack(r.model)==="release"&&atlasVariantFor(r.model).id===g.id);
    const newlyHeld=rechecked.filter(r=>r.tier==="verification" && atlasVariantFor(r.model).id===g.id &&
      reduced.some(v=>v.id===r.id && v.rank>0)).map(r=>r.id).sort();
    const next=eligible.sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id))[0];
    if(next){
      const remaining=traces(next);
      for(const s of [remaining.direct,remaining.reference,remaining.estimates])
        assert.ok(!s.has(src),g.id+" "+src+" survived withdrawal");
    }
    const rank=next?1+board.filter(x=>x!==g && +x.leader.score.toFixed(1)>+next.score.toFixed(1)).length:null;
    const cited=[...(observed.performanceLinks.get(src)||[]),...(observed.evidenceLinks.get(src)||[])];
    const primary=cited[0]||[...(links.get(src)||[])].find(id=>urls.has(d.sources[id].url))||[...(links.get(src)||[])][0];
    const extra=cited.filter((id,i)=>cited.findIndex(x=>d.sources[x].url===d.sources[id].url)===i).slice(1);
    const url=d.sources[primary]?.url||[...urls][0];
    assert.ok(url && key(url)===src && url.startsWith("https://"),"missing citation "+src);
    const tied=!!next && board.some(x=>x!==g&&fixed(x.leader.score)===fixed(next.score));
    changes.push({study:src,citation:primary||null,...(newlyHeld.length?{newlyHeld}:{}),...(extra.length?{extra}:{}),...(primary?{}:{url}),record:next?.id||null,rank,tied,
      score:next?fixed(next.score):null,inputs:next?.inputs.length??0,coverage:next?.measuredAxisCount??0,credited:next?.creditAxisCount??0});
  }
  changes.sort((a,b)=>(a.score??-1)-(b.score??-1)||a.study.localeCompare(b.study,"en"));
  return {id:g.id,name:g.name,record:g.leader.id,rank:g.rank,score:fixed(g.leader.score),
    inputs:g.leader.inputs.length,coverage:g.leader.measuredAxisCount,credited:g.leader.creditAxisCount,
    performanceSources:observed.direct.size,provenance:[...observed.direct].sort(),estimatedFrom:[...observed.estimates].sort(),
    directEvidenceSources:observed.reference.size,checks:sources.size,changes};
}
const output=board.map(assess);
const reports=output.filter(x=>x.performanceSources>0);
const scoreDown=r=>r.changes.some(s=>s.score===null||s.score<r.score);
const losePerformance=r=>r.changes.some(s=>s.inputs===0 && !s.newlyHeld);
const summary={revision:d.revision,series:output.length,cases:output.reduce((n,g)=>n+g.checks,0),
  withDirect:reports.length,singleDirect:reports.filter(x=>x.performanceSources===1).length,
  wouldLoseScore:output.filter(scoreDown).length,
  wouldLoseRank:output.filter(r=>r.changes.some(s=>!s.rank)).length,
  wouldLosePerformance:reports.filter(losePerformance).length,
  wouldLoseVerification:reports.filter(r=>r.changes.some(s=>!s.rank&&s.newlyHeld)).length,
  couldRise:output.filter(x=>x.changes.some(c=>c.score>x.score)).length};
const file=path.join(root,"atlas-source-audit.js");
const report={summary,output};
const js="// Public source-withdrawal diagnostics. Generated by scripts/audit-source-dependence.cjs.\n"+
  "globalThis.atlasSourceAudit="+JSON.stringify(report)+";\n";
const flag=process.argv[2]||"--check";
if(flag==="--json")console.log(JSON.stringify(report,null,2));
else{
  assert.ok(["--check","--write"].includes(flag),"pass --write, --check or --json");
  if(flag==="--write")fs.writeFileSync(file,js);
  else assert.ok(fs.readFileSync(file,"utf8").replaceAll("\r\n","\n")===js,"source withdrawal report needs rebuilding");
  console.log("Source dependence "+JSON.stringify(summary));
  for(const item of output.filter(x=>x.rank===1)){
    const pivotal=item.changes.filter(c=>c.rank!==1 || c.tied);
    console.log("Review #1 "+item.id+" · direct performance sources "+item.performanceSources+
      " · check decisive reports and ties "+JSON.stringify(pivotal.map(x=>x.study)));
  }
}
