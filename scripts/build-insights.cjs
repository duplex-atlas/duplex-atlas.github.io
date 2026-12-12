"use strict";
// Compact, offline UI projection of the reviewed release artifacts.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
for(const name of ["data","conditions","transfer","estimates","extensions","ranking","families"])require("../atlas-"+name+".js");
const d=DUPLEX_ATLAS,base=path.resolve(__dirname,"..");
const file=(v,suffix="")=>path.join(base,"research/releases",v+suffix+".json");
const snapshot=require(file(d.revision)),suite=require(file(d.revision,"-sensitivity")),scan=require(file(d.revision,"-screen"));
const prior=d.changes.find(c=>c.id!==d.revision && fs.existsSync(file(c.id)));
const before=prior?require(file(prior.id)):null;
const rows=buildAtlasRanking(d).atlasBoard(),groups=groupAtlasVariants(rows,rows);
const byRecord=new Map(groups.flatMap(g=>g.members.map(r=>[r.id,g.id])));
const changes=[];
for(const id of new Set([...snapshot.board,...(before?.board||[])].map(row=>row.release))){
  const a=before?.board.find(r=>r.release===id),b=snapshot.board.find(r=>r.release===id);
  if(a && b && a.rank===b.rank && a.score===b.score && a.record===b.record)continue;
  changes.push({id,name:groups.find(g=>g.id===id)?.name||d.models[id]?.name||id,
    from:a?.rank??null,to:b?.rank??null,then:a?.score??null,now:b?.score??null,
    group:!b?byRecord.get(a?.record)||null:null});
}
const meta=suite.uncertainty.byStudy;
const scores=snapshot.configurationSensitivity.filter(r=>r.measuredScore!==r.mixedScore);
const key=atlasTransferProtocol(d).studyKey;
const titles=Object.fromEntries(d.runs.map(r=>[key(d.sources[r.citation].url),r.short.split(" · ")[0]]));
const labels={"arxiv:2604.04847":"FDB v3","arxiv:2608.01119":"JoyAI-Talker · FDB v1.5","arxiv:2611.02430":"InteractionBench"};
const direct=buildAtlasRanking(d).atlasBoard("measured","latest");
const leaders=groupAtlasVariants(direct,direct).filter(g=>g.rank===1).map(g=>g.id);
const shocks=suite.influence.filter(i=>i.top.join("/")!==leaders.join("/")).map(i=>({
  title:labels[i.study]||titles[i.study]||i.study,url:i.source,top:i.top
}));
const panelUse=Object.fromEntries(snapshot.manifest.tables.map(t=>[t.id,t.scope]));
const panelNotes=Object.fromEntries(require("../research/table-policies.json").map(p=>[p.code,p.description]));
const insight={panelUse,panelNotes,revision:d.revision,previous:prior?.id||null,summary:suite.summary,
  newTables:snapshot.data.sourceTables-(before?.data.sourceTables||0),newRuns:snapshot.data.protocols-(before?.data.protocols||0),
  changes,masking:suite.masking.summary,alternatives:suite.alternatives.comparisons,performance:scores.map(s=>({id:s.release,score:s.mixedScore,rank:s.mixedRank,direct:s.measuredScore,directRank:s.measuredRank,
    bounds:suite.policy.bounds.find(v=>v.id===s.release)})),shocks,screen:scan.counts,
  followUps:suite.followUps.map(f=>({
    bridge:f.bridge,reference:f.reference,review:f.reviewNeeded,attempted:f.attempted,
    previous:f.previous,fresh:f.fresh,combined:f.combined,byProvider:f.byProvider,overlap:f.overlap,
    abstentions:f.abstentions.length,perStudy:f.perStudy,perBatch:f.perBatch,
    latest:f.latest,freshCI:f.uncertainty?.bootstrap?.percentile95,pooledCI:f.pooledUncertainty?.bootstrap?.percentile95,
    additions:f.additions.map(a=>({study:a.addedStudy,url:a.source,before:a.beforeMae,after:a.afterMae,n:a.common}))
  })),
  repeatChanges:suite.policy.mean.changedRanks,
  controls:suite.stress.filter(t=>["amphion-fdb1","f10-raon"].includes(t.id)).map(t=>({
    id:t.id,url:t.source,n:t.supported,missing:t.abstentions.length,...t.mae})),
  external:{studies:meta.blocks,n:snapshot.externalAudit.tests.length,mae:meta.learned,copy:meta.copy,mean:meta.targetMean,
    largest:Math.max(...snapshot.externalAudit.tests.map(v=>Math.abs(v.prediction-v.target))),
    gain:meta.gain,interval:meta.bootstrap.percentile95},
  additions:snapshot.studyAdditions.map(s=>({study:s.addedStudy,url:s.source,before:s.beforeMae,after:s.afterMae,n:s.common}))};
const content="// Rebuild with node scripts/build-insights.cjs --write after both release audits.\n"+
  "globalThis.atlasInsights = "+JSON.stringify(insight,null,2)+";\n";
const dest=path.join(base,"atlas-insights.js");
if(process.argv.includes("--write"))fs.writeFileSync(dest,content);
else assert.equal(fs.readFileSync(dest,"utf8").replaceAll("\r\n","\n"),content,"rebuild the public summary after reviewing the audit");
console.log(JSON.stringify({revision:d.revision,previous:insight.previous,changed:changes.length,grouped:changes.filter(r=>r.group).length,
  new:changes.filter(r=>r.from===null).length,moved:changes.filter(r=>r.from!==null&&r.to!==null&&r.from!==r.to).length}));
