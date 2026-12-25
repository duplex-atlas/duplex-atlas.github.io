"use strict";

// Refit the same public data under all eight combinations of the three policy
// changes. The extra two runs isolate AA and Cekura on top of the other rules.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
for (const name of ["data","conditions","transfer","estimates","extensions","ranking","families"])
  require("../atlas-" + name + ".js");
const d = DUPLEX_ATLAS, estimates = buildAtlasEstimates(d);
const release = d.revision === "2026.12.20.1";
const near = (x,y,label) => assert.ok(Number.isFinite(x) && Number.isFinite(y) && Math.abs(x-y)<1e-8,label);
const byId = rows => new Map(rows.map(r=>[r.id,r]));
const board = rows => byId(groupAtlasVariants(rows,rows));
const metrics = new Set(["aaInterruption","aaKeep","aaWait","aaTake","ckTaskCompletion","ckTurnTake"]);
const scoreKeys = ["legacyCredit","legacyCreditFloor","settingCredit","settingCreditFloor","legacyCreditPanels","legacyCreditFloorPanels","settingCreditPanels","all","withoutAA","withoutCekura"];
const engines = scoreKeys.map((key,i) => buildAtlasRanking(d,estimates,i < 8 ?
  {disableFloor:!(i&1),legacyVersionCredit:!(i&2),disablePanels:!(i&4)} :
  {disableAA:key==="withoutAA",disableCK:key==="withoutCekura"}));
const current = engines[7];
const hostRows=new Set(), members=new Set();
for (const [id,roster] of Object.entries(d.nativePanelRows)) {
  const run=d.runs.find(r=>r.id===id);
  for(const [model,key] of Object.entries(roster)) {
    const host=run.family+"/"+(Array.isArray(key)?key[1]:key);
    assert.ok(!hostRows.has(host),"repeated panel endpoint "+host);
    hostRows.add(host);
    assert.equal(run.rows.filter(r=>r.model===model).length,1);
  }
}
const configs=byId(current.atlasBoard("measured"));
for(const [model,ids] of Object.entries(d.creditCohorts)) {
  assert.ok(ids.length>1);
  for(const id of ids) {
    assert.ok(!members.has(id),"duplicate participation record "+id);
    members.add(id);
    const r=configs.get(id);
    assert.equal(r?.model.id,model,id);
    assert.equal(atlasRecordTrack(r.model),"release",id);
    assert.ok(Number.isFinite(r.score) && r.measuredAxisCount,id);
  }
}
const tests = [["mixed","latest"],["mixed","mean"],["measured","latest"],["measured","mean"]];
const summary = [], csv = [["series","basis","reports",...scoreKeys.flatMap(k=>[k+"_rank",k+"_score",k+"_record"])]];
const fdb = engine => engine.ranked().map(r=>[r.id,r.rank,r.score]);
for (const e of engines) assert.deepEqual(fdb(e),fdb(current));
const scores = r => [r.measuredPerformance,r.estimatedPerformance,r.measuredWeight,r.estimatedWeight,r.measuredAxisCount];
const cell = (run,model,metric) => [run,model,metric].join("/");
const selected = r => r.inputs.map(i=>[i.runId,i.metricId,i.raw,i.weight,i.kind,i.performancePoints]);

for (const [basis,repeat] of tests) {
  const rows = engines.map(e=>e.atlasBoard(basis,repeat)), boards = rows.map(board);
  const before = boards[0], after = boards[7], index = rows.map(byId);
  const records = [...after.values()].flatMap(g=>g.members);
  for (const r of rows[7]) {
    for (const i of [0,1,4,5]) {
      const direct = index[i+2].get(r.id), credited = index[i].get(r.id);
      assert.equal(direct.versionCredit,0);
      assert.deepEqual(selected(direct),selected(credited));
      assert.deepEqual(scores(direct),scores(credited));
      assert.equal(direct.tier,credited.tier);
      if (Number.isFinite(credited.score)) near(credited.score-direct.score,credited.versionCredit,r.id);
    }
    assert.equal(r.versionCredit,0);
    assert.equal(r.creditAxisCount,r.measuredAxisCount);
    const legacy=index[5].get(r.id);
    for (const [axis,a] of Object.entries(legacy.abilities)) {
      assert.deepEqual(r.abilities[axis].otherRecords,a.otherRecords);
      assert.equal(r.abilities[axis].versionCredit,0);
      if (a.versionCredit) {
        assert.equal(a.measuredEvidence.length,0);
        near(a.versionCredit,5/7,r.id);
        assert.ok(a.otherRecords.length && !a.inputs.some(i=>i.kind==="observed"));
        for (const id of a.otherRecords) {
          const peer = index[7].get(id);
          assert.equal(peer.model.id,r.model.id);
          assert.equal(atlasRecordTrack(peer.model),"release");
          assert.ok(peer.abilities[axis].measuredEvidence.length);
        }
      }
    }
    assert.ok(r.coverageCredit<=5 && r.creditAxisCount<=7);
    for (const i of r.inputs.filter(i=>i.kind==="estimated")) {
      for (const id of [i.metricId,i.sourceMetricId]) {
        assert.ok(!d.metrics[id]?.aggregate && !metrics.has(id) && !d.metrics[id]?.directOnly,r.id+"/"+id);
      }
    }
    if (release) {
      assert.deepEqual(selected(r).filter(x=>x[4]==="estimated"),
        selected(index[0].get(r.id)).filter(x=>x[4]==="estimated"));
    }
  }
  const consumed = new Set(), counts = {selected:0,alternate:0,zero:0};
  for (const r of records) for (const input of r.inputs) {
    for (const i of [input,...(input.alternateRoutes||[])]) {
      if (!metrics.has(i.metricId)) continue;
      const key = cell(i.runId,r.model.id,i.metricId);
      assert.ok(d.nativePanelRows[i.runId][r.model.id] && d.metrics[i.metricId].directOnly && !consumed.has(key),key);
      assert.ok(!r.model.allowedRuns || r.model.allowedRuns.has(i.runId));
      consumed.add(key);
      if (i===input) {
        assert.equal(i.kind,"observed");
        assert.equal(i.routeStatus,"alternate");
        near(i.score,i.raw,key);
        const ability=r.abilities[i.axis];
        const width=i.weight/current.axisShares[i.axis];
        const above=ability.inputs.filter(v=>v.score>i.score).reduce((n,v)=>n+v.weight/current.axisShares[i.axis],0);
        const same=ability.inputs.filter(v=>v.score===i.score).reduce((n,v)=>n+v.weight/current.axisShares[i.axis],0);
        const h=c=>2*c/(1+c);
        const independent=ability.strength?ability.performancePoints/ability.strength*i.raw*(h(above+same)-h(above))*width/same:0;
        near(i.performancePoints,independent,key);
        if (!i.raw) counts.zero++;
        counts.selected++;
      } else counts.alternate++;
    }
  }
  // Fail if a previously reviewed, present zero or other direct rate quietly
  // disappears, even when that row cannot change the representative's score.
  for (const [id,roster] of Object.entries(d.nativePanelRows)) {
    const run = d.runs.find(r=>r.id===id);
    for (const model of Object.keys(roster)) {
      const matches=run.rows.filter(r=>r.model===model);
      assert.equal(matches.length,1);
      run.metrics.forEach((m,i)=>{
        if (metrics.has(m) && Number.isFinite(matches[0].values[i])) assert.ok(consumed.has(cell(id,model,m)),cell(id,model,m));
      });
    }
  }
  if (release) {
    assert.equal(records.length,257);
    assert.deepEqual(counts,{selected:153,alternate:29,zero:2});
    assert.equal(after.size,83);
    if (basis==="mixed" && repeat==="latest") {
      const frozen = require("../research/releases/2026.12.19.2.json").board;
      assert.equal(frozen.length,before.size);
      for(const {release:id,rank,record,score} of frozen) {
        const g=before.get(id);
        assert.deepEqual([g.rank,g.leader.id,+g.leader.score.toFixed(4)],[rank,record,score],id);
      }
    }
  }
  for (const id of [...new Set(boards.flatMap(b=>[...b.keys()]))].sort()) {
    csv.push([id,basis,repeat,...boards.flatMap(b=>{
      const g=b.get(id);
      return g ? [g.rank,g.leader.score.toFixed(4),g.leader.id] : ["","",""];
    })]);
  }
  summary.push({basis,repeat,series:after.size,records:records.length,counts,
    versionCredit:records.filter(r=>r.versionCredit).length,
    variants:boards.map((b,i)=>{
      const common=[...b.values()].filter(g=>before.has(g.id)), changed=f=>common.filter(g=>f(g,before.get(g.id))).length;
      const live=b.get("gptlive12");
      return {policy:scoreKeys[i],common:common.length,up:changed((g,p)=>g.rank<p.rank),down:changed((g,p)=>g.rank>p.rank),
        changed:changed((g,p)=>Math.abs(g.leader.score-p.leader.score)>1e-8),
        representatives:changed((g,p)=>g.leader.id!==p.leader.id),
        live:live && [live.rank,+live.leader.score.toFixed(4),live.leader.id]};
    })});
}

// All corruption tests operate on private, in-memory clones.
function altered(edit) {
  const copy=structuredClone(d), runs=byId(copy.runs), tables=byId(copy.publishedTables);
  const row=(id,m)=>runs.get(id).rows.find(r=>r.model===m);
  const table=id=>tables.get(id).rows;
  edit({copy,row,table,runs});
  return byId(buildAtlasRanking(copy).atlasBoard("measured"));
}
const absent=(record,id,edit)=>{
  const r=altered(edit).get(record);
  assert.ok(!r.inputs.some(i=>i.metricId===id || i.alternateRoutes?.some(a=>a.metricId===id)),record+"/"+id);
};
if (release) {
  const live="gptlive12", high=live+"-high", service=live+"-ck-task", run="aa-dynamics-speed";
  for (const edit of [
    ({copy})=>{delete copy.nativePanelRows[run][live];},
    ({row})=>{row(run,live).inferenceConfig.execution="Different effort";},
    ({row})=>{row(run,live).sourceTableConditions["Host model"]="unknown";},
    ({table})=>{const a=table("aa-conversation-details"); a.push([...a.find(x=>x[0].includes("GPT-Live-1.2"))]);},
    ({runs})=>{runs.get(run).sourceTableScores.aaWait="Take turn (%)";}
  ]) absent(high,"aaWait",edit);
  absent("gemDuplex1","aaInterruption",({row})=>{row(run,"gemDuplex1").values[2]=92.5;});
  for (const edit of [
    ({row})=>{row("ck-task-configurations",live).inferenceConfig.execution="high";},
    ({table})=>{table("cekura-ck-task-counts").find(x=>x[0]==="gpt-live-1.2" && x[1]==="all")[2]--;},
    ({table})=>{table("cekura-ck-task-counts").find(x=>x[0]==="gpt-live-1.2" && x[1]==="banking")[4]--;},
    ({row})=>{row("ck-task-configurations",live).sourceTableConditions["Voice"]="different";},
    ({runs})=>{runs.get("ck-task-configurations").sourceTableScores.ckTaskCompletion="Calls passing (%)";}
  ]) absent(service,"ckTaskCompletion",edit);
  for(const [column,value] of [[1,"noise"],[2,"reference"],[10,32],[11,37]]) {
    absent("gptlive-ck-turn","ckTurnTake",({table})=>{
      table("cekura-turn-eot-private").find(a=>a[0]==="GPT-Live 1" && a[1]==="clean")[column]=value;
    });
  }
  for(const edit of [
    ({copy})=>{copy.creditCohorts[live]=[high,"gptlive11-release"];},
    ({copy})=>{copy.creditCohorts[live]=[high,"gptlive12-release","gptlive12-release"];},
    ({copy})=>{copy.boardConfigurations.find(c=>c.id===live+"-release").displayTrack="condition";},
    ({copy})=>{copy.boardConfigurations.find(c=>c.id===live+"-release").sourceIds=["missing"];},
    ({runs})=>{runs.get("live12-video").rows.find(r=>r.model===live).values.fill(null);}
  ]) {
    const r=altered(edit).get(high);
    assert.equal(r.versionCredit,0);
    assert.equal(r.abilities.extensions.score,null);
    assert.deepEqual(r.abilities.extensions.otherRecords,[]);
    near(r.measuredPerformance,19.48731185523809,high);
  }
  const file=path.join(__dirname,"../reviews/"+d.revision+"-rule-replay.csv");
  const serialized=csv.map(row=>row.join(",")).join("\n")+"\n";
  if (process.argv.includes("--write")) fs.writeFileSync(file,serialized);
  else assert.equal(fs.readFileSync(file,"utf8").replace(/\r\n/g,"\n"),serialized,"Policy replay needs refreshing");
}
console.log(process.argv.includes("--json") ? JSON.stringify(summary) :
  "Verified four board modes, eight policy combinations, AA and Cekura withdrawals, and the source and configuration guards.");
