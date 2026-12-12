"use strict";
// Reproduce the 2026.12.12.5 native-evidence audit from the preceding Git
// object and this checkout. This script never writes a release or model score.
const assert = require("node:assert/strict");
const {execFileSync} = require("node:child_process");
const vm = require("node:vm");
const base = "42e5288d4d0d4a210a88d9ffe6d2a63dddb485af";
const old = vm.createContext({});
for (const name of ["data","conditions","transfer","estimates","extensions","ranking","families"]) {
  const file = "atlas-"+name+".js";
  vm.runInContext(execFileSync("git",["show",base+":"+file],
    {cwd:__dirname,encoding:"utf8",maxBuffer:8000000}),old,{filename:file});
  require("../"+file);
}
const d = DUPLEX_ATLAS, prior = old.DUPLEX_ATLAS;
assert.equal(prior.revision,"2026.12.12.4");
assert.equal(d.revision,"2026.12.12.5","Use the checkout for the native-evidence revision.");
const before = old.buildAtlasRanking(prior);
const dataOnly = old.buildAtlasRanking(d);
const current = buildAtlasRanking(d);
const runs = new Map(prior.runs.map(r=>[r.id,r]));
const profiles = k => k.models.map(m=>[m.id,m.fdb]).sort();
assert.deepEqual(profiles(current),JSON.parse(JSON.stringify(profiles(before))),"matched FDB changed");
const sameEvidence = structuredClone(d);
for (const r of sameEvidence.runs) {
  const prev = runs.get(r.id);
  if (!prev || r.id.startsWith("aa-speech-")) {
    r.rows = prev ? structuredClone(prev.rows) : [];
    if (prev) {
      r.metrics = [...prev.metrics];
      delete r.sourceTableScores;
    }
  } else {
    for (const w of r.rows) {
      const v = prev.rows.find(x=>x.model===w.model);
      w.values = r.metrics.map(m=>v?.values[prev.metrics.indexOf(m)] ?? null);
    }
  }
}
// The old release never registered a separate AA configuration for GPT-Live.
sameEvidence.boardConfigurations = structuredClone(prior.boardConfigurations);
sameEvidence.boardEvidenceOnlyRuns = structuredClone(prior.boardEvidenceOnlyRuns);
const retained = buildAtlasRanking(sameEvidence);
function without(...metrics) {
  const copy = structuredClone(d);
  for (const r of copy.runs) for (const w of r.rows) r.metrics.forEach((m,i)=>{
    if (metrics.includes(m)) w.values[i] = null;
  });
  return buildAtlasRanking(copy);
}
// Mask by original cells, so a lower-priority native alternative can take over.
// Source-level credit remains possible through the surviving original evidence.
const exclusions = {
  noFacts:without("vbSdqa","amphVbSd","d2Sdqa"),
  noReasoning:without("aaSpeechReason","mossBbaAcc","duplexBba","sophon4Bba","sophonBbaReported","rnHeard"),
  noOriginal:without("amphTauOverall","tauOrigReal","toAir","toRetail","toTele"),
  noNewV2:without("aaVoice2"),
  noUndisclosedQA:without("amphVbSd","mossBbaAcc","duplexBba"),
  reversed:buildAtlasRanking(d,buildAtlasEstimates(d),{reverseRoutes:true})
};
const count = (rows, fn) => rows.filter(fn).length;
function group(rows) {
  return new Map(groupAtlasVariants(rows,rows).map(g=>[g.id,g]));
}
function diff(a,b) {
  const pairs = [...a].filter(([id])=>b.has(id)).map(([id,g])=>[g,b.get(id)]);
  const changed = ([g,h])=>Math.abs(g.leader.score-h.leader.score)>1e-7;
  return {
    entered:b.size-pairs.length, left:a.size-pairs.length,
    scores:count(pairs,changed), ranks:count(pairs,([g,h])=>g.rank!==h.rank),
    rankOnly:count(pairs,p=>!changed(p)&&p[0].rank!==p[1].rank),
    switch:count(pairs,([g,h])=>g.leader.id!==h.leader.id),
    gained:count(pairs,([g,h])=>!g.leader.inputs.length && h.leader.inputs.length),
    lost:count(pairs,([g,h])=>g.leader.inputs.length && !h.leader.inputs.length)
  };
}
const round = n=>+n.toFixed(5);
const reports = [];
for (const basis of ["mixed","measured"]) for (const repeat of ["latest","mean"]) {
  const read = engine => engine.atlasBoard(basis,repeat);
  const oldRows = read(before), a = group(oldRows), b = group(read(current));
  const gridOnly = group(oldRows.map(r=>{
    if(!Number.isFinite(r.score))return r;
    const adjustment = r.inputs.reduce((n,i)=>n + i.performancePoints *
      (i.axis==="dialogue"?1/3:i.scenarioId==="endToEndTask"?1/2:0),0);
    return {...r,score:r.score-adjustment};
  }));
  const baseline = group(read(dataOnly)), reuse = group(read(retained));
  const dataChange = diff(a,baseline);
  assert.equal(dataChange.scores+dataChange.ranks,0,"original rules changed on data refresh");
  const losses = [];
  const selected = [];
  const list = [];
  for (const [id,g] of a) {
    const h=b.get(id), w=gridOnly.get(id);
    const delta = h.leader.score-g.leader.score;
    const dilution = g.leader.score-w.leader.score;
    if (delta < -1e-7 && Math.abs(delta+dilution)<1e-7) losses.push(id);
    const used=h.leader.inputs.filter(i=>i.scenarioId==="spokenQA"||i.scenarioId==="endToEndTask"&&i.metricId!=="tau");
    selected.push(...used.map(i=>i.metricId));
    list.push({id,rank:g.rank,newRank:h.rank,representative:g.leader.id,now:h.leader.id,
      before:round(g.leader.score),fixedBudgetOnly:round(w.leader.score),previousRaw:round(reuse.get(id).leader.score),
      after:round(h.leader.score),used:used.map(i=>i.metricId)});
  }
  const sensitivity = {};
  for(const [name,engine] of Object.entries(exclusions)){
    const alt = group(read(engine));
    const leaders = [...alt.values()].filter(g=>g.rank===1).map(g=>g.id);
    sensitivity[name]={...diff(b,alt),leaders,checks:["mini","mossLive"].map(id=>[id,alt.get(id).rank,round(alt.get(id).leader.score)])};
  }
  reports.push({basis,repeat,series:b.size,dataChange,gridOnly:diff(a,gridOnly),retainedEvidence:diff(gridOnly,reuse),
    addedEvidence:diff(reuse,b),overall:diff(a,b),losses,inputs:Object.fromEntries([...new Set(selected)].sort().map(m=>[m,selected.filter(e=>e===m).length])),
    sensitivity,rows:process.argv.includes("--all")?list:undefined});
}
console.log(JSON.stringify(reports,null,2));
