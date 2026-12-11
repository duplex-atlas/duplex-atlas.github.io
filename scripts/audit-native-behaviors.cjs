"use strict";

// Check the source-table extraction and the public leaderboard's native behavior selection.
const assert = require("node:assert/strict");
for (const file of ["data", "conditions", "transfer", "estimates", "extensions", "ranking"]) {
  require("../atlas-" + file + ".js");
}
const data = globalThis.DUPLEX_ATLAS;
const runs = new Map(data.runs.map(run => [run.id, run]));
const tables = new Map(data.publishedTables.map(table => [table.id, table]));
const ranking = buildAtlasRanking(data);
const board = ranking.atlasBoard();
const members = new Map(board.map(row => [row.id, row]));

function observed(run, row, metric) {
  const index = run.metrics.indexOf(metric);
  assert.notEqual(index, -1, run.id + "/" + metric);
  return row.values[index];
}

function verifyRoute(row, scenarioId, run, metric, value) {
  const cell = members.get(row.model)?.inputs.find(input => input.scenarioId === scenarioId);
  assert.ok(cell, row.model + "/" + scenarioId);
  const readings = [cell, ...(cell.alternateRoutes || [])];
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
