"use strict";

// Check the source-table extraction and the public leaderboard's native behavior selection.
const assert = require("node:assert/strict");
for (const file of ["data", "conditions", "transfer", "estimates", "extensions", "ranking", "families"]) {
  require("../atlas-" + file + ".js");
}
// Exercise the native routes even when publisher review withholds a score.
// Check the resulting public routes independently below.
const data = {...globalThis.DUPLEX_ATLAS,rankAdmission:null};
const runs = new Map(data.runs.map(run => [run.id, run]));
const tables = new Map(data.publishedTables.map(table => [table.id, table]));
const ranking = buildAtlasRanking(data);
const board = ranking.atlasBoard("mixed","latest");
const members = new Map(board.map(row => [row.id, row]));

function observed(run, row, metric) {
  const index = run.metrics.indexOf(metric);
  assert.notEqual(index, -1, run.id + "/" + metric);
  return row.values[index];
}

function verifyRoute(row, scenarioId, run, metric, value) {
  const cells=members.get(row.model)?.inputs.filter(i=>i.scenarioId===scenarioId);
  assert.ok(cells?.length,row.model+"/"+scenarioId);
  const readings=cells.flatMap(c=>[c,...(c.alternateRoutes||[])]);
  const cell=cells.find(c=>[c,...(c.alternateRoutes||[])].some(item=>item.runId===run.id&&item.metricId===metric));
  const matches = readings.filter(item => item.runId === run.id && item.metricId === metric);
  assert.equal(matches.length, 1, row.model + "/" + metric + " measured once");
  assert.equal(matches[0].raw, value, row.model + "/" + metric + " traces to source");
  assert.equal(cell.kind, "observed", row.model + "/" + metric + " takes precedence over estimates");
}

const speaker = runs.get("bridge-speaker-base");
const models = {mini:9, freeze:10, mos:11, lychee:12};
const conditions = [
  ["R6", "bridgeShiftJoint", "newRequest"], ["H3", "bridgeAckJoint", "acknowledgment"],
  ["H2", "bridgeSideJoint", "sideTalk"], ["H1", "bridgeBackgroundJoint", "backgroundSpeech"]
];
for (const row of speaker.rows) {
  const table = tables.get("bridge-conditions-" + models[row.model]);
  const joint = table.columns.findIndex(heading => heading[0] === "Base J (%)");
  assert.ok(joint >= 0);
  for (const [code, metric, scenario] of conditions) {
    const applicable = table.rows.filter(source => source[0] === code);
    assert.equal(applicable.length, 1);
    const expected = applicable[0][joint];
    assert.equal(observed(speaker, row, metric), expected);
    verifyRoute(row, scenario, speaker, metric, expected);
  }
}

// Dong et al. Table 16 reports the percentage of immediate successes I/N,
// the percentage of semantic successes S/I, and I, for Recover / Shift topic.
// Match integer ratios to the table's nearest tenth, including rounding ties.
function matchesTenth(numerator, denominator, reported) {
  const tenths = Math.round(reported * 10);
  return 2 * Math.abs(1000 * numerator - tenths * denominator) <= denominator;
}

function jointSolutions(immediateRate, semanticRate, immediateCount) {
  assert.ok(immediateRate > 0.05);
  const solutions = [];
  // Any larger N would round below the source rate even at its lower bound.
  const max = Math.ceil(immediateCount * 100 / (immediateRate - 0.05));
  for (let total = immediateCount; total <= max; total++) {
    if (!matchesTenth(immediateCount, total, immediateRate)) continue;
    for (let successful = 0; successful <= immediateCount; successful++) {
      if (matchesTenth(successful, immediateCount, semanticRate)) solutions.push([successful, total]);
    }
  }
  return solutions;
}

const original = runs.get("duplexact-actions");
const actionTable = tables.get("duplexact-conditions");
const affirmative = runs.get("dong-affirmative-listener");
let recovered = 0;
let ambiguous = 0;
for (const row of original.rows) {
  const feedback = affirmative.rows.find(item => item.model === row.model);
  assert.ok(feedback, row.model);
  const label = feedback.sourceTableName;
  assert.ok(label.endsWith(" · Backchannel / Affirmative"), label);
  const affirmativeSource = actionTable.rows.find(record => record[0] === label);
  assert.equal(observed(affirmative, feedback, "daAffirmativeI"), affirmativeSource[1]);
  verifyRoute(feedback, "listenerFeedback", affirmative, "daAffirmativeI", affirmativeSource[1]);

  const name = label.replace(" · Backchannel / Affirmative", " · Recover / Shift topic");
  const source = actionTable.rows.find(record => record[0] === name);
  const value = observed(original, row, "daShiftJoint");
  if (!source) {
    assert.equal(value, null, name + " without a source");
    continue;
  }
  const solutions = jointSolutions(...source.slice(1));
  assert.ok(solutions.length, name + " source consistency");
  if (solutions.length > 1) {
    assert.equal(value, null, name + " has multiple compatible counts");
    if (row.model === "flmAudio") assert.deepEqual(solutions, [[3,159], [3,160], [3,161]]);
    ambiguous++;
    continue;
  }
  const [successful, total] = solutions[0];
  assert.ok(Math.abs(value - 100 * successful / total) < 1e-10, name);
  verifyRoute(row, "newRequest", original, "daShiftJoint", value);
  recovered++;
}
assert.ok(recovered > 0 && ambiguous > 0);

const listener = runs.get("bridge-affirmative-listener");
const listeningTable = tables.get("bridge-listening-conditions");
const affirmativeB1 = listeningTable.rows.find(row => row[0] === "B1");
const columns = {mini:"MiniCPM-o 4.5", freeze:"Freeze-Omni", mos:"Moshi", lychee:"Lychee-FD (13B)"};
for (const row of listener.rows) {
  const index = listeningTable.columns.findIndex(header => header[0].startsWith(columns[row.model] + " (I / J"));
  assert.ok(index >= 0);
  const match = /^\d+(?:\.\d+)?→\d+(?:\.\d+)? \/ (\d+(?:\.\d+)?)→\d+(?:\.\d+)?$/.exec(affirmativeB1[index]);
  assert.ok(match, "Table 13 native I to gated I / native J to gated J");
  const nativeJoint = Number(match[1]);
  assert.equal(observed(listener, row, "bridgeAffirmativeJoint"), nativeJoint);
  verifyRoute(row, "listenerFeedback", listener, "bridgeAffirmativeJoint", nativeJoint);
}

const act = runs.get("act");
const registered = new Map();
for (const row of board) {
  for (const input of row.inputs) {
    for (const route of [input, ...(input.alternateRoutes || [])]) {
      const key = [row.model.id, route.runId, route.metricId].join("/");
      registered.set(key, input.scenarioId);
    }
  }
}
for (const row of act.rows) {
  for (const [metric, scenario] of [["userN", "newRequest"], ["actBcN", "listenerFeedback"]]) {
    const eligible = ["en", "zh"].every(lang => row.languages.includes(lang)) && Number.isFinite(observed(act, row, metric));
    const selected = registered.get([row.model, act.id, metric].join("/"));
    if (eligible) assert.equal(selected, scenario, row.model + "/" + metric);
    else assert.equal(selected, undefined, row.model + " outside the registered bilingual ACT cohort");
  }
}

// Every credited negative example remains traceable, without filling a performance slot.
const evidenceOnly = {
  avDuplex: {avAudioNqrr:"interrupt", avAudioIsr:"interrupt", avBcFir:"continuation", avBgFir:"continuation", avTurnTtr:"turn"},
  ckTurn: {ckTurnContinue:"continuation"}, mtalk: {mtLiveAck:"continuation", mtLiveSide:"continuation"},
  humdialChallenge: {hdInterrupt:"interrupt"}, duplexActions: {daHoldI:"continuation", daHoldS:"continuation"}
};
for (const [family, evidence] of Object.entries(evidenceOnly)) {
  for (const [metric, axis] of Object.entries(evidence)) {
    assert.equal(ranking.endorsementAxes.get(family + "/" + metric), axis);
    const reports = data.runs.filter(run => run.family === family && run.metrics.includes(metric));
    assert.ok(reports.some(run => run.rows.some(row => Number.isFinite(observed(run, row, metric)))), metric);
    for (const run of reports) {
      for (const row of run.rows) assert.ok(!registered.has([row.model, run.id, metric].join("/")), metric + " remains evidence-only");
    }
  }
}
console.log("Verified native behavior routes against BRIDGE Tables 9–13, Dong Table 16 and the bilingual ACT panel. Dong unique recoveries: " + recovered + "; ambiguous: " + ambiguous + ".");

// Verify native question-answering, task versioning and published denominators.
// No alternate, incomplete selection or citation can inflate a condition.
const selected = (id, metric) => members.get(id).inputs.find(i=>i.metricId===metric);
const almost = (a,b) => assert.ok(Number.isFinite(a) && Math.abs(a-b)<1e-8, String(a)+" ≠ "+b);
// A single paired BBA observation may score. The written base, alternate
// deadline, uncounted cue outcomes and other configurations cannot fill gaps.
for (const [record,model,value,place] of [
  ["familiar1","familiar1",87.4,1],["gptlive11-familiar-luna","gptlive11",78.9,2]
]) {
  const item = members.get(record), input = selected(record,"famBba");
  assert.equal(input.raw,value);
  assert.equal(input.runId,"familiar-qa");
  almost(input.weight,1/40);
  assert.equal(item.inputs.length,1);
  assert.equal(item.estimatedCount,0);
  almost(item.abilities.dialogue.score,5+0.95*value*2/7);
  assert.equal(item.abilities.continuation.inputs.length,0);
  const paired=atlasConditions.reportStanding(data,runs.get("familiar-qa"),model,"famBba");
  assert.equal(paired.current.rank,place);
  assert.deepEqual(paired.peers.map(p=>p.value),[87.4,78.9]);
  for (const metric of ["famMmsu","famGpqa","famIfeval"]) {
    assert.equal(atlasConditions.reportStanding(data,runs.get("familiar-qa"),model,metric).peers.length,2);
  }
}
assert.equal(atlasConditions.configFor(runs.get("familiar-qa"),"gptlive11","famBba").backend,"gpt-6-luna");
const clocks=["famWord","famRecover","famStop"].map(metric=>{
  assert.ok(atlasConditions.isTimeMetric(metric));
  return atlasConditions.configFor(runs.get("familiar-timing"),"familiar1",metric).experiment;
});
assert.equal(new Set(clocks).size,3,"different word, recovery and server clocks");
assert.ok(!members.get("gptlive11-roark-luna").inputs.length);
assert.equal(members.get("gptlive11-roark-luna").abilities.interrupt.score,5);
assert.equal(members.get("gptlive11-roark-luna").abilities.continuation.coverageCredit,0);
assert.equal(members.get("phonic1-roark-v14").abilities.interrupt.coverageCredit,0);
// The hosted Mini now has AA task and reasoning results. The ATD research
// cascade uses Drama 3, so none of its measurements apply to the hosted row.
const fish = members.get("fishRealtimeMini");
almost(fish.abilities.tools.score,5+0.95*80.666667*2/9);
assert.deepEqual(fish.inputs.map(i=>i.metricId).sort(),
  ["aaSpeechReason","aaVoice2","bc","bg","interrupt","pauseCandorTOR","side","smoothTOR"]);
assert.equal(selected("fishRealtimeMini","aaSpeechReason").raw,99.7);
assert.ok(fish.inputs.every(i=>["aa-speech-speed","f10-fish-api","f15-fish-api"].includes(i.runId)));
assert.equal(selected("fishRealtimeMini","interrupt").raw,85);
assert.equal(selected("fishRealtimeMini","smoothTOR").raw,99.2);
assert.equal(selected("qAudio31Flash","aaVoice2").raw,76);
assert.equal(selected("qAudio31Flash","aaSpeechReason").raw,98.6);
assert.equal(selected("lingLive1","lingBba").raw,96.8);
assert.equal(selected("lingLive1","aaVoice2").raw,80.666667);
assert.equal(selected("gpt4o","aaVoice2"),undefined,"legacy-only AA task result");
assert.ok(members.get("gpt4o").abilities.tools.measuredEvidence.some(e=>e.metricId==="aaVoiceLegacy"));
assert.ok(board.every(m=>m.inputs.every(i=>i.metricId!=="aaVoiceLegacy")),"legacy column cannot score as v2");
assert.equal(selected("gemLive1","tau").raw,88);
assert.equal(selected("gemLive1","tau").alternateRoutes[0].raw,86.888889);
// OpenAI's December release, Sierra and the AA dashboard overlap. Only
// the matched high-effort task route is selected, once per configuration.
const liveHigh=members.get("gptlive12-high"), quip=members.get("gptlive12quip-release");
assert.equal(liveHigh.model.access,"hosted");
assert.equal(quip.model.access,"app");
assert.equal(liveHigh.measuredAxisCount,5);
assert.equal(liveHigh.estimatedCount,0);
assert.equal(selected(liveHigh.id,"aaSpeechReason").raw,97.4);
const liveTask=selected(liveHigh.id,"tau");
assert.equal(liveTask.raw,88.3);
assert.deepEqual(liveTask.alternateRoutes.map(t=>[t.metricId,t.raw]),[["aaVoice2",89.111111]]);
assert.equal(liveHigh.inputs.length,6);
assert.deepEqual(liveHigh.inputs.slice(0,4).map(i=>[i.metricId,i.raw]),[
  ["aaInterruption",94.974874],["aaKeep",95.876289],["aaWait",97.080292],["aaTake",87.288136]]);
assert.equal(liveHigh.creditAxisCount,5);
assert.equal(liveHigh.versionCredit,0);
assert.equal(liveHigh.abilities.extensions.versionCredit,0);
assert.deepEqual(liveHigh.abilities.extensions.otherRecords,["gptlive12-release","gptlive12-ck-eq"]);
assert.deepEqual(members.get("gptlive12-ck-eq").inputs,[], "Human affect ratings stay on their original scale");
assert.equal(liveHigh.abilities.extensions.score,null);
assert.equal(liveHigh.model.fdb,null);
assert.equal(selected(quip.id,"tau").raw,84.7);
assert.equal(quip.inputs.length,3);
// Of the feasible interruption / acknowledgment pairs, 89.8 and 100
// minimize this setting's joint score. Neither is a component observation.
almost(quip.abilities.interrupt.score,5+.95*89.8*2/3);
// The resistance column minimizes resistance independently. Verify that
// it never reports the larger allocation used by the total-score ledger.
almost(quip.abilities.continuation.strength,(100+18.5)/2);
almost(quip.abilities.continuation.score,5+.95*(89.8+18.5)/2);
assert.deepEqual(selected(quip.id,"liveDistractors").combinedBehaviors,["sideTalk","backgroundSpeech"]);
assert.equal(quip.abilities.extensions.score,null);
assert.equal(members.get("gptlive12-release").abilities.extensions.measuredEvidence.length,5);
assert.deepEqual(members.get("gptlive12-ck-task").inputs.map(i=>[i.metricId,i.raw]),[["ckTaskCompletion",90.5]]);
for(const [id,v] of [["gptlive",81.9],["gptlive11",83.8],["gptlive12",90.5]]) {
  const r = members.get(id+"-ck-task");
  assert.equal(atlasRecordTrack(r.model),"release");
  almost(selected(r.id,"ckTaskCompletion").performancePoints,.95*v/45);
}
const combined=board.flatMap(row=>row.inputs.filter(i=>runs.get(i.runId)?.family==="live12"));
assert.equal(combined.filter(i=>i.metricId==="liveDistractors" && !i.jointFloor).length,7);
assert.equal(combined.filter(i=>i.metricId==="livePair" && i.jointFloor).length,4);
assert.equal(combined.length,11);
assert.ok(combined.every(i=>i.runId==="live12-overlap" && i.kind==="observed" && i.combinedBehaviors?.length===2));
const liveVoice=tables.get("live12-voice"), liveVideo=tables.get("live12-video");
assert.deepEqual(liveVoice.rows[0].slice(1,6),[88.3,91.3,60.8,95.5,94]);
assert.deepEqual(liveVoice.rows[2].slice(1,6),[84.7,83.3,37.3,94.9,18.5]);
assert.equal(liveVideo.rows[0][1],52.3);
assert.equal(liveVideo.rows[0][6],50.6);
assert.equal(liveVideo.rows[2][1],null);
assert.equal(liveVideo.rows[2][6],49.8);
for(const id of ["live12-video","live12-overlap","live12-tau"]){
  const run=runs.get(id), table=tables.get(run.publishedTable);
  for(const row of run.rows){
    const raw=table.rows.find(r=>r[0]===row.sourceTableName);
    for(const [i,metric] of run.metrics.entries()){
      const col=table.columns.findIndex(c=>c[0]===run.sourceTableScores[metric]);
      assert.ok(col>0);
      const marked=table===liveVoice && data.models[row.model].provider!=="OpenAI";
      const admitted=!marked || raw[6]?.split(", ").includes(table.columns[col][0].split(" · ")[0]);
      assert.equal(row.values[i],admitted?raw[col]:null,id+" "+row.model+"/"+metric);
    }
  }
}
assert.equal(selected("gemDuplex1","tau").alternateRoutes[0].raw,84.666667);
assert.equal(selected("gemDuplex1","tau").runId,"live12-tau");
assert.equal(selected("gemDuplex1","tau").raw,82);
assert.ok(!members.get("gemDuplex1").abilities.interrupt.measuredEvidence.some(
  e=>e.runId==="aa-dynamics-speed"),"disputed AA/Google interruption must be held");
assert.equal(selected("pers","interrupt").raw,92);
assert.equal(selected("pers","interrupt").sourceRunId,"f15-anchor");
// The new panel has no side-talk or background rows. These still use
// Bridge-Duplex on the latest view. Both December 19 Mini reports are tied.
assert.equal(selected("pers","side").sourceRunId,"f15-bridge-duplex");
assert.equal(selected("mini","interrupt").raw,(74+39)/2);
for(const basis of ["mixed","measured"]) for(const repeats of ["mean","latest"]){
  const configs = new Map(ranking.atlasBoard(basis,repeats).map(r=>[r.id,r]));
  const input = (id,k)=>configs.get(id).inputs.find(x=>x.metricId===k);
  const fixed = input("higgs15","interrupt");
  assert.equal(fixed.raw,91);
  assert.equal(fixed.sourceRunId,"f15-fish-api");
  assert.deepEqual(Array.from(fixed.repeatSelection.readings,r=>r.value),[91]);
  assert.deepEqual(Array.from(fixed.repeatSelection.superseded,r=>r.value),[86]);
  assert.equal(input("higgs15","bg").raw,32);
  assert.equal(input("higgs15","pauseCandorTOR").raw,39.4);
  assert.equal(input("gem31","interrupt").raw,repeats==="mean" ? 84 : 91);
  assert.equal(input("freeze","interrupt").raw,repeats==="mean" ? (72+27+83)/3 : 83);
  assert.equal(input("rt21-anchor","interrupt").raw,88);
  assert.equal(input("rt21-anchor","bc").raw,93);
  assert.equal(input("rt21-bandera","interrupt"),undefined);
}
// Table 10 has two Candor headers. The pause rate is the second one.
for (const [id,rate] of [["moshiRag",46.8],["pers",32.4],["fActor",70.4],["moska",100]]) {
  const pause=selected(id,"pauseCandorTOR");
  assert.equal(pause.sourceRunId,"f10-bridge-duplex");
  assert.equal(pause.raw,rate);
  almost(pause.weight,0.2/5);
  almost(pause.score,100-rate);
}
assert.equal(selected("mossLive11","side").raw,85);
assert.equal(selected("higgs15","bg").raw,32);
assert.equal(selected("gem4-atd","interrupt").raw,90);
assert.equal(selected("gem4","interrupt"),undefined,"do not transfer Fast to High");
const mini = members.get("mini");
almost(mini.abilities.dialogue.score,5+0.95*(51*2/7+36*(.5-2/7)));
almost(mini.abilities.tools.score,5+0.95*10.1*2/9);
almost(members.get("mossLive").abilities.dialogue.score,5+0.95*(88.4*2/7+83*(2/3-2/7)));
assert.equal(members.get("mossLive").abilities.tools.inputs.length,0,"unversioned rate cannot stand in for original or v2");
assert.equal(members.get("mossLive").abilities.tools.score,5);
assert.equal(selected("mini","amphVbSd").alternateRoutes[0].metricId,"d2Sdqa");
almost(selected("mini","amphVbSd").alternateRoutes[0].scope,200/553);
almost(selected("bayling","d2Sdqa").weight,200/553/40);
almost(selected("haru4","sophon4Bba").weight,500/1000/40);
almost(selected("rightNowV0","rnHeard").weight,100/1000/40);
assert.equal(selected("rightNowV0","rnHeard").raw,86);
assert.equal(selected("rightNowV0","rnText"),undefined,"do not substitute text for spoken correctness");
almost(selected("qAudio31Plus","amphTauOverall").weight,100/278/80);
assert.equal(selected("sophon4Flash","sophonBbaReported").raw,44.3);
assert.equal(selected("sophon4Flash","sophonBbaReported").alternateRoutes[0].raw,45.4);
assert.equal(selected("sophon29v2","sophonBbaReported").runId,"sophon29-bba-release");
assert.equal(selected("rt2-tml-xhigh","aaSpeechReason"),undefined,"high cannot supply xhigh");
assert.equal(selected("rt2-tml-minimal","aaVoice2").runId,"aa-speech-alt");
for(const m of ["tauOrigReal","aaVoice2"])almost(selected("rt15",m).weight,1/80);
assert.equal(selected("gem4","tau"),undefined,"Two unmatched native reports cannot silently pick a winner");
assert.equal(observed(runs.get("tau"),runs.get("tau").rows.find(r=>r.model==="gem4"),"tau"),79.6);
const taskV1=selected("rt2-tml-xhigh","sierraPass10");
assert.ok(taskV1.raw<taskV1.alternateRoutes[0].raw,"caller order must be independent of performance");
almost(taskV1.raw,100*(29+54+25)/278);

const originalPanels=data.runs.filter(r=>r.id.startsWith("sierra-tasks-"));
const submissions=originalPanels.flatMap(r=>r.rows.map(w=>[r,w]));
for(const [run,row] of submissions){
  const source=ranking.models.find(m=>m.id===row.model);
  const recovered=source.evidence.tools.filter(o=>o.runId===run.id&&o.components);
  assert.equal(recovered.length,1,run.id+"/"+row.model);
  const parts=recovered[0].components;
  assert.deepEqual(parts.map(c=>c.trials),[50,114,114]);
  almost(recovered[0].value,100*parts.reduce((n,c)=>n+c.passes,0)/278);
}
function perturbed(edit) {
  const copy=structuredClone(data);
  edit(copy.runs,copy.publishedTables);
  const records=buildAtlasRanking(copy).atlasBoard("measured");
  return (id,metric)=>records.find(r=>r.id===id).inputs.find(i=>i.metricId===metric);
}
// Only the generated speech field belongs to the full VoiceBench spoken run.
// A field swap must fail even if an importer also replaces all the scores.
const lwsQA=selected("lws","vbSdqa");
assert.equal(lwsQA.raw,48.23);
almost(lwsQA.weight,1/40);
for(const cause of ["writing","wrong heading","source","duplicate"]){
  const check=perturbed((rs,ts)=>{
    const r=rs.find(s=>s.id==="lws-voicebench-spoken");
    const t=ts.find(s=>s.id==="lws-voicebench"), row=r.rows[0];
    if(cause==="writing"){
      row.sourceTableName=t.rows[0][0];
      row.values=t.rows[0].slice(1);
    }
    if(cause==="wrong heading")r.sourceTableScores.vbSdqa="Overall (%)";
    if(cause==="source")row.inferenceConfig.sourceIds=[];
    if(cause==="duplicate")t.rows.push(structuredClone(t.rows[1]));
  });
  assert.equal(check("lws","vbSdqa"),undefined,cause);
}
assert.equal(selected("lws","pauseCandorTOR").raw,1);
for(const [kind,pause,smooth] of [["merge",38.9,90.8],["direct",31.9,84]]){
  const id="taste2-"+kind, run=runs.get("f10-taste-"+kind);
  assert.equal(selected(id,"pauseCandorTOR").raw,pause);
  assert.equal(selected(id,"smoothTOR").raw,smooth);
  assert.deepEqual(run.rows[0].values.slice(2,5),[null,null,null]);
  assert.equal(members.get(id).abilities.extensions.score,5);
  assert.equal(members.get(id).abilities.dialogue.score,5);
  assert.equal(members.get(id).inputs.length,2);
}
// Compare headers to source order and exercise the zero-valued Qwen rows.
for(const id of ["f15-sage","f15-sage-xhigh"]){
  const report=runs.get(id), t=tables.get("sage-audio");
  assert.deepEqual(t.columns.slice(5,7).map(c=>c[0]),["Background resume (%)","Side resume (%)"]);
  for(const w of report.rows){
    const ref=t.rows.find(r=>r[0]===w.sourceTableName);
    assert.equal(observed(report,w,"side"),ref[6]);
    assert.equal(observed(report,w,"bg"),ref[5]);
    almost(observed(report,w,"interrupt"),ref[3]);
    almost(observed(report,w,"bc"),ref[4]);
  }
}
for(const metric of ["bg","side"])assert.equal(selected("q38-sage",metric).raw,0);
for(const [id,value] of [["aliceLive",96.4],["higgs15",95.9],["sophon29v2",97.7],["sageInteraction",58.3]]){
  const bba=selected(id+"-alice-bba","aliceBbaAcc");
  assert.equal(bba.raw,value);
  almost(bba.weight,1/40);
}
assert.equal(members.get("aliceLive-voice-v1").creditAxisCount,1);
almost(selected("aliceLive-voice-v1","aliceVoicePass").raw,22900/278);
for(const field of ["aliceVoicePass","aliceBbaAcc"])assert.equal(selected("aliceLive-fdb",field),undefined);
for(const bad of ["wrong backend","wrong trial count","wrong pass count","swapped domains","wrong scope"]){
  const check=perturbed((rs,ts)=>{
    const voice=rs.find(r=>r.id==="alice-voice-paper").rows[0];
    const tau=ts.find(t=>t.id==="alice-tau").rows[0];
    const bba=rs.find(r=>r.id==="alice-thinking-bba").rows.find(w=>w.model==="aliceLive");
    if(bad==="wrong backend") voice.inferenceConfig.backend="Qwen3.8-27B";
    if(bad==="wrong trial count") tau[6]=2;
    if(bad==="wrong pass count") tau[7]=null;
    if(bad==="swapped domains") [tau[8],tau[9]]=[tau[9],tau[8]];
    if(bad==="wrong scope"){
      bba.sourceTableConditions["BBA items"]=500;
      ts.find(t=>t.id==="alice-audio").rows.find(r=>r[0]==="ALICE-Live")[7]=500;
    }
  });
  if(bad==="wrong scope") assert.equal(check("aliceLive-alice-bba","aliceBbaAcc"),undefined);
  else assert.equal(check("aliceLive-voice-v1","aliceVoicePass"),undefined,bad);
}
for(const corrupt of ["wrong version","wrong provider","duplicate","wrong domains","wrong trial count","wrong field"]){
  const check=perturbed((rs,ts)=>{
    const r=rs.find(r=>r.id==="aa-speech-speed"), row=r.rows.find(w=>w.model==="lingLive1");
    const table=ts.find(t=>t.id==="aa-voice-versions");
    const match=table.rows.find(p=>p[0]===row.sourceTableName && p[3]==="tauVoiceV2");
    assert.ok(match);
    if(corrupt==="wrong version")match[3]="tauVoiceV1";
    if(corrupt==="wrong provider")match[1]="another provider";
    if(corrupt==="duplicate")table.rows.push([...match]);
    if(corrupt==="wrong domains")match[6]=null;
    if(corrupt==="wrong trial count")match[4]=1;
    if(corrupt==="wrong field")delete r.sourceTableScores.aaVoice2;
  });
  assert.equal(check("lingLive1","aaVoice2"),undefined,corrupt);
  assert.equal(check("lingLive1","lingBba").raw,96.8,"independent BBA remains available");
}
for(const corrupt of ["missing","duplicate","wrong count","wrong key","fractional pass count"]){
  const check=perturbed((rs,ts)=>{
    const r=rs.find(r=>r.id==="sierra-tasks-v10"),w=r.rows.find(w=>w.model==="gem31High");
    const matches=p=>p[0]===w.sourceTableName && p[1]===w.sourceTableConditions.Submission;
    const table=ts.find(t=>t.id==="tau-voice-counts"),i=table.rows.findIndex(p=>matches(p)&&p[2]==="airline");
    assert.ok(i>=0);
    if(corrupt==="missing")table.rows.splice(i,1);
    if(corrupt==="duplicate")table.rows.push([...table.rows[i]]);
    if(corrupt==="wrong count")table.rows[i][3]=51;
    if(corrupt==="wrong key")table.rows[i][1]="another submission";
    if(corrupt==="fractional pass count"){
      const source=ts.find(t=>t.id==="tau-voice");
      source.rows.find(matches)[source.columns.findIndex(c=>c[0]===r.sourceTableScores.toAir)]=61;
      w.values[r.metrics.indexOf("toAir")]=61;
    }
  });
  assert.equal(check("gem31High","sierraPass10"),undefined,corrupt);
}
const wrongScope=perturbed(rs=>{
  rs.find(r=>r.id==="amphion-tau-voice").rows.find(w=>w.model==="qAudio31Plus").sourceTableConditions.Tasks=278;
});
assert.equal(wrongScope("qAudio31Plus","amphTauOverall"),undefined);
const stale=perturbed(rs=>{
  const r=rs.find(r=>r.id==="amphion-spoken-qa");
  r.rows.find(w=>w.model==="mini").values[r.metrics.indexOf("amphVbSd")]=99;
});
assert.equal(stale("mini","amphVbSd"),undefined);
almost(stale("mini","d2Sdqa").scope,200/553);
for(const r of data.runs.filter(r=>r.id.startsWith("aa-speech-"))){
  for(const w of r.rows){
    const cfg=m=>atlasConditions.configFor(r,w.model,m);
    if(cfg("firstAudio")&&cfg("aaSpeechReason"))assert.equal(cfg("firstAudio").experiment,cfg("aaSpeechReason").experiment);
    if(cfg("firstAudio")&&cfg("aaVoice2"))assert.notEqual(cfg("firstAudio").experiment,cfg("aaVoice2").experiment);
  }
}
console.log("Verified native QA, caller priority, two task versions, subset scope, AA clocks and "+submissions.length+" Sierra submissions.");

// Numeric inputs and source identities must survive localization. Exercise
// both policies and bases without relying on a specific displayed rank.
function projection(engine) {
  return ["mixed","measured"].flatMap(b=>["latest","mean"].map(p=>engine.atlasBoard(b,p)
    .map(r=>[r.id,r.rank,r.score,r.coverageCredit,r.inputs.map(i=>[i.runId,i.metricId,i.scope,i.weight,i.raw])])));
}
const originalScores=projection(ranking);
require("../atlas-zh.js");
assert.deepEqual(projection(buildAtlasRanking(data)),originalScores);
console.log("Localized scores and inputs agree for both report policies and evidence bases.");

const publicBoard=buildAtlasRanking(DUPLEX_ATLAS).atlasBoard("mixed","latest");
const publicRow=id=>publicBoard.find(x=>x.id===id);
for(const [id,key,other,raw] of [
  ["gptlive12-high","tau","aaVoice2",89.111111], ["gemLive1","tau","aaVoice2",86.888889],
  ["lingLive1","lingBba","aaVoice2",80.666667], ["rt21","pass","respQual",88]
]){
  const r=publicRow(id);
  assert.equal(r.inputs.find(i=>i.metricId===other)?.raw,raw,id+" preserved independent reading");
  assert.ok(!r.inputs.some(i=>i.metricId===key),id+" provider cell leaked into performance");
  assert.ok(r.review.withheld.some(i=>i.metricId===key&&i.reason==="unmatched"));
}
assert.deepEqual(publicRow("fishRealtimeMini").inputs.map(i=>i.metricId).sort(),["aaSpeechReason","aaVoice2"]);
assert.equal(publicRow("fishRealtimeMini").review.withheld.length,6);
assert.equal(publicRow("fishRealtimeMini").abilities.interrupt.score,5);
const gemTau=publicRow("gem4").inputs.find(i=>i.metricId==="tau");
assert.deepEqual([gemTau.raw,gemTau.sourceRunId,gemTau.alternateRoutes[0].metricId],[79,"live12-tau","aaVoice2"]);
