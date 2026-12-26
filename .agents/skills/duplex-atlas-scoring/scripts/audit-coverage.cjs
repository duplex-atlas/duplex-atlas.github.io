"use strict";

// Review real, grouped release records. No results are written to the dataset.
const assert = require("node:assert/strict");
const path = require("node:path");
// The same skill can run from the checkout or an installed copy.
const fs = require("node:fs");
const bundled = path.resolve(__dirname, "../../../..");
const root = [bundled, process.cwd()].find(dir => ["atlas-data.js", "atlas-ranking.js", "atlas-transfer.js"].every(f => fs.existsSync(path.join(dir, f))));
assert.ok(root, "Run this audit from the Duplex Atlas repository root.");
for (const moduleName of ["data", "conditions", "transfer", "estimates", "extensions", "ranking", "families"]) {
  require(path.join(root, "atlas-" + moduleName + ".js"));
}
const data = globalThis.DUPLEX_ATLAS;
const registry = atlasTransferProtocol(data);
const runs = new Map(data.runs.map(run => [run.id, run]));
const modes = ["mixed", "measured"].flatMap(basis => ["mean", "latest"].map(repeat => [basis, repeat]));
const sum = xs => xs.reduce((s, v) => s + v, 0);
const unique = xs => [...new Set(xs)];
const close = (x,y,tag) => assert.ok(Number.isFinite(x) && Math.abs(x-y) < 1e-8, tag);
const keyOf = m => m.family + "/" + m.metricId;

// A condition may be a single endpoint, native alternatives or an ordered
// full-suite/subset array. Neither alternatives nor subsets add a condition.
function performanceRoutes(engine) {
  const routes = new Map();
  for (const [axis, scenarios] of Object.entries(engine.boardScenarios)) {
    for (const s of scenarios) for (const [index, condition] of s.protocols.entries()) {
      const options = condition.routes || [].concat(condition);
      assert.ok(options.length, "empty condition " + s.id);
      for (const [priority, endpoint] of options.entries()) {
        const key = keyOf(endpoint);
        assert.ok(endpoint.family && endpoint.metricId && !routes.has(key), "invalid or duplicate endpoint " + key);
        assert.ok([].concat(engine.endorsementAxes.get(key)).includes(axis), "endpoint missing evidence mapping " + key);
        const share = engine.axisShares[axis] / (scenarios.length * s.protocols.length);
        routes.set(key, {axis, behavior:s.id, condition:index, priority, share});
      }
    }
  }
  return routes;
}

function sortedGroups(rows) {
  return groupAtlasVariants(rows, rows).sort((a,b) => b.leader.score - a.leader.score || a.leader.id.localeCompare(b.leader.id));
}

function status(ability) {
  if (!ability.inputs.length) return ability.measuredEvidence.length ? "credit-only" : ability.otherRecords?.length ? "version-only" : "unmeasured";
  const measured = ability.inputs.some(i => i.kind === "observed");
  const predicted = ability.inputs.some(i => i.kind === "estimated");
  return predicted ? (measured ? "mixed" : "estimated") : "observed";
}

function summarize(engine, groups) {
  const axes = {};
  for (const axis of engine.boardScoreAxes) {
    const abilities = groups.map(g => g.leader.abilities[axis]);
    const count = fn => abilities.filter(fn).length;
    const behaviors = engine.boardScenarios[axis].map((s,index) => {
      const tests = abilities.map(a => a.scenarios[index]);
      assert.ok(tests.every(t => t.id === s.id));
      const maximum = engine.performanceBudget * engine.axisShares[axis] * 2/(engine.boardScenarios[axis].length+1);
      // Count complete conditions using nominal coverage. A layer's maximum
      // marginal points differ from the test's share of the evidence map.
      const nominal = engine.axisShares[axis] / engine.boardScenarios[axis].length;
      const weight = t => t.combinedId ? nominal : sum(t.inputs.map(i => i.weight));
      const covered = tests.filter(t => t.inputs.length || t.combinedId);
      const all = covered.filter(t => Math.abs(weight(t) - nominal) < 1e-8);
      for (const test of tests) {
        assert.ok(weight(test) <= nominal + 1e-8, "excess weight " + s.id);
        assert.equal(test.score === null, !test.inputs.length, "zero versus unknown " + s.id);
      }
      return {id:s.id, nominal, maximumBeforeBalance:maximum, any:covered.length, complete:all.length,
        combinedOnly:tests.filter(t => t.combinedId).length,
        measured:tests.filter(t => t.combinedId || t.inputs.some(i => i.kind === "observed")).length,
        estimated:tests.filter(t => t.inputs.some(i => i.kind === "estimated")).length,
        zero:covered.filter(t => t.score === 0).length};
    });
    const creditOnly = count(a => status(a) === "credit-only");
    const measured = count(a => a.measuredEvidence.length);
    const performance = count(a => a.inputs.length);
    const unknown = count(a => status(a) === "unmeasured");
    const versionOnly = count(a => status(a) === "version-only");
    const complete = count(a => Math.abs(sum(a.inputs.map(i => i.weight)) / engine.axisShares[axis] - 1) < 1e-8);
    assert.equal(creditOnly + versionOnly + unknown + performance, groups.length, axis);
    const creditRecords = groups.filter(g => status(g.leader.abilities[axis]) === "credit-only");
    const sources = new Map();
    for (const {leader:row} of creditRecords) {
      for (const e of row.abilities[axis].measuredEvidence) {
        const key = e.runId ? e.runId + ":" + e.metricId : "table:" + e.family;
        if (!sources.has(key)) sources.set(key, new Set());
        sources.get(key).add(row.id);
      }
    }
    const endpoints = [...sources].map(([endpoint, ids]) => ({endpoint, records:[...ids]}))
      .sort((a,b) => b.records.length - a.records.length || a.endpoint.localeCompare(b.endpoint, "en"));
    axes[axis] = {measured, performance, creditOnly, versionOnly, unknown, complete, behaviors, endpoints};
  }
  return axes;
}

function checkContracts(engine, rows) {
  const routes = performanceRoutes(engine);
  for (const row of rows) {
    const conditions = new Set();
    for (const i of row.inputs) {
      if (i.combinedBehaviors) {
        const rule = engine.meanPolicies.find(c => c.id === i.scenarioId && c.metricId === i.metricId && c.runId === i.runId);
        assert.ok(rule && i.kind === "observed" && !routes.has(keyOf(i)), "invalid combined input " + i.metricId);
        assert.deepEqual(i.combinedBehaviors, rule.behaviors);
        let budget = 0;
        for (const behavior of rule.behaviors) {
          const axis = engine.boardScoreAxes.find(id => engine.boardScenarios[id].some(s => s.id === behavior));
          const key = axis + "/" + behavior + "/0";
          const test = row.abilities[axis].scenarios.find(t => t.id === behavior);
          assert.ok(!conditions.has(key) && test?.combinedId === rule.id && test.score === null && !test.inputs.length, key);
          conditions.add(key);
          budget += engine.axisShares[axis] / engine.boardScenarios[axis].length;
        }
        close(i.weight, budget, i.scenarioId);
        continue;
      }
      const route = routes.get(keyOf(i));
      assert.ok(route && route.axis === i.axis && route.behavior === i.scenarioId, "unregistered scored endpoint " + keyOf(i));
      assert.equal(i.conditionIndex, route.condition, "incorrect condition index for " + keyOf(i));
      const key = route.axis + "/" + route.behavior + "/" + route.condition;
      assert.ok(!conditions.has(key), "duplicate condition " + row.id + "/" + key);
      conditions.add(key);
      close(i.weight, route.share * i.scope, "scope changed " + key);
    }
    if (!Number.isFinite(row.score)) continue;
    for (const axis of engine.boardScoreAxes) {
      const a = row.abilities[axis];
      if (status(a) === "version-only") {
        assert.equal(a.score,null);
        assert.ok(!a.measuredEvidence.length && a.otherRecords.length);
        close(a.versionCredit,0,row.id);
        close(a.coverageCredit,0,row.id);
        close(a.performancePoints,0,row.id);
      }
      if (status(a) === "credit-only") {
        close(a.score, engine.directCreditBudget, row.id + " credit-only score");
        close(a.performancePoints, 0, row.id + " unmeasured performance");
        assert.ok(a.scenarios.every(s => s.score === null), "unknown must stay null");
      }
    }
  }
  return routes;
}

// Stress-test distinct additional behaviors on the recorded configuration.
// Only existing direct evidence can enter. This cannot approve a new route.
function trialPlan(engine, axis, ids) {
  assert.ok(engine.boardScoreAxes.includes(axis) && ids.length, "supply an axis and one or more run:metric pairs");
  const routes = performanceRoutes(engine), studies = new Set();
  return ids.map(key => {
    const [runId, metricId, ...extra] = key.split(":");
    const run = runs.get(runId), m = data.metrics[metricId];
    assert.ok(!extra.length && run?.metrics.includes(metricId), "unknown endpoint " + key);
    const route = run.family + "/" + metricId;
    assert.ok(!routes.has(route) && !engine.meanPolicies.some(c => c.metricId === metricId) &&
      engine.endorsementAxes.get(route) === axis, "use distinct, direct off-grid evidence " + key);
    assert.ok(["%", "/100"].includes(m.unit) && m.direction === "up", "requires a higher-is-better native 0–100 outcome " + key);
    const study = registry.studyKey(data.sources[run.metricSources?.[metricId] || run.citation].url);
    assert.ok(study && !studies.has(study), "one trial endpoint per study to avoid duplicating components " + key);
    studies.add(study);
    const cohorts = unique(run.rows.filter(r => Number.isFinite(r.values[run.metrics.indexOf(metricId)]))
      .map(r => JSON.stringify([r.cohort, r.languages, r.inputModalities])));
    assert.equal(cohorts.length, 1, "split mixed cohorts before testing " + key);
    return {runId, metricId, study};
  });
}

function simulate(engine, rows, axis, plan) {
  const oldCount = engine.boardScenarios[axis].length;
  const before = sortedGroups(rows);
  const queue = groupAtlasVariants(rows, rows, "awaiting");
  const byId = new Map([...before,...queue].map(g => [g.id, g]));
  const extra = new Map();
  const projected = rows.map(row => {
    if (!Number.isFinite(row.score)) return row;
    const a = row.abilities[axis], hits = [];
    for (const {runId, metricId} of plan) {
      const evidence = a.measuredEvidence.find(e => e.runId === runId && e.metricId === metricId);
      if (!evidence) continue;
      const source = registry.cell(runId, row.model.id, metricId);
      assert.ok(source && !source.copy && source.value === evidence.raw && source.value >= 0 && source.value <= 100, row.id);
      assert.ok(!row.inputs.some(i => i.sourceRunId === runId && i.sourceMetricId === metricId), "already used by a score " + row.id);
      hits.push({runId, metricId, raw:source.value});
    }
    // Replay every existing slot at the expanded denominator, then add
    // observed tests. This also re-solves any cross-ability joint floor.
    const extraSlots={[axis]:plan.length};
    const recalc=items=>engine.projectPerformance(items,row.means,{},false,extraSlots).points;
    const retained=recalc(row.inputs);
    const dilution=row.measuredPerformance+row.estimatedPerformance-retained;
    const trialInputs=hits.map(h=>({axis,weight:engine.axisShares[axis]/oldCount,score:h.raw}));
    const scenario=engine.projectPerformance(row.inputs.concat(trialInputs),row.means,{},false,extraSlots);
    hits.forEach((hit,j)=>{
      const item=scenario.axes[axis].blocks.find(b=>b.input===trialInputs[j]);
      assert.ok(item && Number.isFinite(item.points));
      hit.ledgerPoints=item.points;
    });
    const after=scenario.points;
    const gain=after-retained;
    const score=row.coverageCredit+after;
    close(score, row.score-dilution+gain, "budget " + row.id);
    extra.set(row.id, {hits, dilution, gain});
    return hits.length && row.tier==="evidence" ? {...row,score,tier:"composite",rank:1} : {...row, score};
  });
  const after = sortedGroups(projected);
  assert.ok(before.every(g=>after.some(h=>h.id===g.id)));
  const entered = after.filter(g=>byId.get(g.id)?.awaiting).map(g=>g.id);
  const changes = after.map(group => {
    const prior = byId.get(group.id), row = group.leader, old = prior.leader;
    const {hits, dilution, gain} = extra.get(row.id);
    const original = prior.members.find(m => m.id === row.id);
    const representativeEffect = original.score - old.score;
    close(row.score - old.score, representativeEffect + gain - dilution, "representative " + group.id);
    return {id:group.id, name:group.name, oldRecord:old.id, record:row.id, oldRank:prior.rank, rank:group.rank,
      oldScore:old.score, score:row.score, representativeEffect, dilution, gain, hits,
      wasCovered:!!old.abilities[axis].inputs.length, covered:!!(row.abilities[axis].inputs.length || hits.length),
      complete:hits.length === plan.length && Math.abs(sum(row.abilities[axis].inputs.map(i => i.weight)) / engine.axisShares[axis] - 1) < 1e-8};
  });
  const n = predicate => changes.filter(predicate).length;
  return {axis, plan, entered, before:n(c => c.wasCovered), after:n(c => c.covered), complete:n(c => c.complete),
    changedRanks:n(c => c.oldRank && c.rank !== c.oldRank), representatives:n(c => c.oldRank && c.oldRecord !== c.record),
    higher:n(c => c.score > c.oldScore + 1e-8), lower:n(c => c.score < c.oldScore - 1e-8),
    dilutedOnly:n(c => c.gain === 0 && c.dilution > 0 && c.oldRecord === c.record), changes};
}

function coverage(engine, trial) {
  const reports = [];
  for (const [basis, repeat] of modes) {
    const rows = engine.atlasBoard(basis, repeat);
    const routes = checkContracts(engine, rows);
    const groups = sortedGroups(rows);
    const axes = summarize(engine, groups);
    const records = groups.map(g => ({id:g.id, name:g.name, record:g.leader.id, rank:g.rank, score:g.leader.score,
      versionCredit:g.leader.versionCredit, measuredWeight:g.leader.measuredWeight, estimatedWeight:g.leader.estimatedWeight,
      axes:Object.fromEntries(engine.boardScoreAxes.map(axis => [axis, status(g.leader.abilities[axis])]))}));
    const experiment = trial ? simulate(engine, rows, trial.axis, trial.plan) : undefined;
    const awaiting=groupAtlasVariants(rows,rows,"awaiting");
    const verification=groupAtlasVariants(rows,rows,"verification");
    const released=rows.filter(r=>atlasRecordTrack(r.model)==="release"&&Number.isFinite(r.score));
    assert.deepEqual([...groups,...awaiting,...verification].flatMap(g=>g.members.map(r=>r.id)).sort(),
      released.map(r=>r.id).sort(),"Check every configuration with evidence");
    reports.push({basis,repeat,series:groups.length,configurations:sum(groups.map(g=>g.members.length)),
      scoredConfigurations:sum(groups.map(g=>g.members.filter(r=>r.inputs.length).length)),
      awaitingSeries:awaiting.length,awaitingRecords:awaiting.flatMap(g=>g.members.map(r=>r.id)),
      totalPublicWithEvidence:released.length,
      verificationRecords:verification.flatMap(g=>g.members.map(r=>r.id)),
      pendingScores:released.filter(r=>r.tier==="verification").map(r=>r.id),
      blocked:released.filter(r=>r.review?.withheld.length).map(r=>({id:r.id,tier:r.tier,items:r.review.withheld})),
      routes:routes.size, creditOnly:sum(Object.values(axes).map(a => a.creditOnly)), versionOnly:sum(Object.values(axes).map(a=>a.versionOnly)), axes, records, experiment});
  }
  return {revision:data.revision, reports};
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const json = args[0] === "--json";
  if (json) args.shift();
  const engine = buildAtlasRanking(data);
  let trial;
  if (args.length) {
    assert.ok(args.shift() === "--trial", "Usage: audit-coverage.cjs [--json] [--trial axis run:metric ...]");
    const axis = args.shift();
    trial = {axis, plan:trialPlan(engine, axis, args)};
  }
  const result = coverage(engine, trial);
  if (json) console.log(JSON.stringify(result, null, 2));
  else for (const r of result.reports) {
    console.log(result.revision, r.basis, r.repeat, "series", r.series, "configurations", r.configurations,
      "scoring endpoints", r.routes, "credit-only ability cells", r.creditOnly);
    if (r === result.reports[0]) console.table(Object.entries(r.axes).map(([axis, a]) =>
      ({axis, measured:a.measured, performance:a.performance, creditOnly:a.creditOnly, versionOnly:a.versionOnly, unknown:a.unknown, complete:a.complete})));
    if (r.experiment) {
      const {changes, plan, ...summary} = r.experiment;
      console.log("Offline trial", summary);
    }
  }
}

module.exports = {performanceRoutes, coverage, checkContracts, sortedGroups, status, trialPlan, simulate, modes};
