"use strict";

// Inspect the same source selection as the site, then check its arithmetic from the selected inputs.
const assert = require("node:assert/strict");
const path = require("node:path");
// The same skill can run from the checkout or an installed copy.
const fs = require("node:fs");
const bundled = path.resolve(__dirname, "../../../..");
const root = [bundled, process.cwd()].find(dir => ["atlas-data.js", "atlas-ranking.js", "atlas-transfer.js"].every(f => fs.existsSync(path.join(dir, f))));
assert.ok(root, "Run this audit from the Duplex Atlas repository root.");
for (const file of ["atlas-data.js", "atlas-conditions.js", "atlas-transfer.js", "atlas-estimates.js", "atlas-extensions.js", "atlas-ranking.js", "atlas-families.js"]) {
  require(path.join(root, file));
}
const {performanceRoutes, coverage, status, trialPlan} = require("./audit-coverage.cjs");
const data = globalThis.DUPLEX_ATLAS;
const estimates = globalThis.buildAtlasEstimates(data);
const ranking = globalThis.buildAtlasRanking(data, estimates);
const runs = new Map(data.runs.map(run => [run.id, run]));
const mean = values => values.reduce((a, b) => a + b, 0) / values.length;
const fmt = value => Number.isFinite(value) ? value.toFixed(1) : "—";

const validTestCalibration = {rankEligible:true, mode:"multi-anchor", anchorCount:3, validation:{folds:[{},{},{}],
  familyFolds:[{},{},{}], mae:2, identityMae:4, baselineMae:7, familyMae:3, familyIdentityMae:5, familyBaselineMae:8}};

function close(actual, expected, label) {
  assert.ok(Number.isFinite(actual) && Math.abs(actual - expected) < 1e-8,
    `${label}: got ${actual}, expected ${expected}`);
}

function observed(model, runId, metricId) {
  const run = runs.get(runId);
  const source = run?.rows.find(row => row.model === model);
  if (!source) return undefined;
  if (/^sierraPass(10|11|55)$/.test(metricId)) {
    const n = [50, 114, 114];
    const rates = ["toAir", "toRetail", "toTele"].map(id => source.values[run.metrics.indexOf(id)]);
    if (!rates.every(Number.isFinite)) return undefined;
    return rates.reduce((sum, rate, i) => sum + rate * n[i], 0) / 278;
  }
  if (metricId === "esdJudgeMean") {
    const values = ["esdMatchEmotion2vec", "esdMatchQwen3", "esdMatchWavlm"]
      .map(judge => source.values[run.metrics.indexOf(judge)]);
    return values.every(v => Number.isFinite(v) && v >= 0 && v <= 100) ? mean(values) : undefined;
  }
  return source.values[run.metrics.indexOf(metricId)];
}

// Fixed conditions per behavior. Equivalent native routes compete for a single condition.
const testsPerBehavior = {
  interrupt: {newRequest: 1, selectiveYield: 1},
  continuation: {acknowledgment: 1, sideTalk: 1, backgroundSpeech: 1},
  turn: {replyWindow: 1, naturalPause: 1, naturalEnding: 1, scriptedPause: 1, groupStart: 1},
  dialogue: {grounding: 1, spokenResult: 1, spokenQA: 2},
  tools: {strictCalls: 1, multiTool: 1, changedRequest: 1, endToEndTask: 2},
  control: {instructedSilence: 2, proactiveStart: 1, listenerFeedback: 2},
  extensions: {visualQA: 1, emotionRecognition: 1, emotionGeneration: 1},
};

assert.deepEqual(ranking.boardScoreAxes, Object.keys(testsPerBehavior));
assert.equal(Object.values(testsPerBehavior).flatMap(Object.keys).length, 23);
// Include alternatives even when the chosen release currently has no scored
// examples on that route. The reference must preserve the registered order.
const guide = fs.readFileSync(path.join(__dirname, "../references/scoring-rules.md"), "utf8");
const documented = guide.split(/\r?\n/).filter(line => line.startsWith("| ") && line.includes(" · "));
const routes = performanceRoutes(ranking);
for (const id of Object.values(testsPerBehavior).flatMap(Object.keys)) {
  const lines = documented.filter(line => line.split("|")[2]?.includes("\x60" + id + "\x60"));
  assert.equal(lines.length, 1, "document one row for " + id);
  const actual = [...lines[0].matchAll(/\x60([\w-]+\/[\w-]+)\x60/g)].map(m => m[1]);
  const expected = [...routes].filter(([, value]) => value.behavior === id).map(([key]) => key);
  assert.deepEqual(actual, expected, "endpoint order differs in scoring-rules.md for " + id);
}
// An independent threshold-integral oracle. The engine uses sorted marginal
// shares. Here each interval is scored using the mass above its lower edge.
const nominal={interrupt:.2,continuation:.2,turn:.2,dialogue:.15,tools:.1,control:.1,extensions:.05};
assert.deepEqual(ranking.axisShares,nominal);
const support=c=>2*c/(1+c);
function verifyLayers(row,perfect=false){
  const core=["interrupt","continuation","turn"];
  const total=(a,f)=>a.reduce((s,i)=>s+f(i),0);
  const joint=row.inputs.find(i=>i.jointFloor);
  const k=joint?.combinedBehaviors.length-1, sum=(k+1)*joint?.raw;
  const bounds=joint?[Math.max(0,sum-100*k),Math.min(100,sum)]:[0];
  // Only interruption scores and resistance scores can cross an unknown rate.
  // Also test the interior explicitly as an independent search for violations.
  if (joint) {
    const [lo,hi]=bounds;
    for(const item of row.inputs){
      if(item===joint)continue;
      const x=item.axis==="interrupt"?item.score:sum-k*item.score;
      if (lo<x && x<hi) bounds.push(x);
    }
    for(let i=1;i<20;i++)bounds.push(lo+(hi-lo)*i/20);
  }
  const candidates=bounds.map(x=>{
    const cols={},costs=new Map();
    for(const [key,w] of Object.entries(nominal)){
      const parts=row.abilities[key].inputs.map(i=>({i,width:i.weight/w,
        v:!i.jointFloor?i.score:key==="interrupt"?x:(sum-x)/k}));
      const covered=total(parts,p=>p.width);
      if(perfect && covered<1-1e-10)parts.push({width:1-covered,v:100});
      const cuts=[...new Set([0,...parts.map(p=>p.v)])].sort((a,b)=>a-b);
      const q=cuts.slice(1).reduce((s,t,j)=>s+(t-cuts[j])*support(total(parts.filter(p=>p.v>=t),p=>p.width)),0);
      cols[key]={q,parts,covered};
    }
    const bottom=Math.min(...core.map(a=>cols[a].q));
    const points=total(Object.keys(nominal),a=>{
      const col=cols[a], isCore=core.includes(a);
      const factor=.95*(isCore?.16:nominal[a]), bonus=isCore?.038*bottom:0;
      col.points=factor*col.q+bonus;
      for(const p of col.parts) {
        const above=total(col.parts.filter(b=>b.v>p.v),b=>b.width);
        const tied=total(col.parts.filter(b=>b.v===p.v),b=>b.width);
        const piece=p.v*p.width/tied*(support(above+tied)-support(above));
        costs.set(p.i,col.q?col.points*piece/col.q:0);
      }
      return col.points;
    });
    return {points,cols,costs};
  });
  const lowest=Math.min(...candidates.map(v=>v.points));
  if(perfect)return lowest;
  const answer=candidates.find(v=>Math.abs(v.points-lowest)<1e-7 &&
    Object.entries(v.cols).every(([a,c])=>Math.abs(c.q-row.abilities[a].strength)<1e-7));
  assert.ok(answer,"unverified minimum "+row.id);
  for(const [a,c] of Object.entries(answer.cols)){
    c.lower=Math.min(...candidates.map(v=>v.cols[a].q));
    close(c.lower,row.abilities[a].guaranteed,row.id+"/"+a+" independent column floor");
    close(c.covered,row.abilities[a].coveredWeight,row.id+"/"+a);
    close(c.points,row.abilities[a].performancePoints,row.id+"/"+a);
    for(const {i} of c.parts)close(answer.costs.get(i),i.performancePoints,row.id+"/"+i.scenarioId);
  }
  return answer;
}
const axes = 7;
// Recompute against the published weights independently of the production engine.
const performanceBudget = 95;
const directCreditBudget = 5;
const performanceFraction = performanceBudget / 100;
assert.equal(ranking.performanceBudget, performanceBudget);
assert.equal(ranking.directCreditBudget, directCreditBudget);

function auditRow(row, basis, policy, all) {
  const label = `${basis}/${policy}/${row.id}`;
  const modelId = row.model.id;
  const scoped = runId => assert.ok(!row.config || row.config.runIds.includes(runId), `${label} used ${runId} outside its deployment`);
  const proof=verifyLayers(row);
  const sourceKeys = new Set(), sourceFamilies = new Set();
  let measured = 0, estimated = 0, axesUsed = 0, measuredAxes = 0;
  let measuredWeight = 0, estimatedWeight = 0, measuredPerformance = 0, estimatedPerformance = 0;
  for (const [id, counts] of Object.entries(testsPerBehavior)) {
    const axis = row.abilities[id];
    const numBehaviors = Object.keys(counts).length;
    const behaviorWeight = nominal[id]/numBehaviors;
    assert.deepEqual(axis.scenarios.map(s => s.id), Object.keys(counts), label);
    const evidenceKeys = new Set();
    for (const witness of axis.measuredEvidence) {
      if (witness.supplement) {
        const item = witness.supplement;
        assert.equal(id, "extensions", label);
        assert.ok(!row.config && !witness.runId && !witness.metricId, label);
        assert.ok(item.sourceUrl && item.label && item.unit, label);
        if (item.tableId) assert.equal(data.publishedTables.find(t => t.id === item.tableId)?.url, item.sourceUrl, label);
        else assert.equal(data.sources.dailyServing?.url, item.sourceUrl, label);
        close(witness.raw, item.value, label);
        evidenceKeys.add(JSON.stringify([witness.family,item.label]));
        sourceFamilies.add(witness.family);
        continue;
      }
      const run = runs.get(witness.runId);
      scoped(witness.runId);
      assert.ok(run && data.sources[run.citation]?.url, `${label} lacks public endorsement source`);
      assert.ok([].concat(ranking.endorsementAxes.get(run.family + "/" + witness.metricId)).includes(id), label);
      const key = JSON.stringify([witness.runId, witness.metricId]);
      assert.ok(!evidenceKeys.has(key), `${label} repeats endorsement ${key}`);
      evidenceKeys.add(key);
      close(witness.raw, observed(modelId, witness.runId, witness.metricId), label);
      sourceFamilies.add(run.family);
    }
    const credited = evidenceKeys.size > 0;
    const axisCredit = credited ? directCreditBudget / axes : 0;
    if (credited) measuredAxes++;
    close(axis.coverageCredit, axisCredit, label);
    const ids = data.creditCohorts?.[modelId] || [];
    const cohort = !credited && ids.includes(row.id) && Number.isFinite(row.score) && row.measuredAxisCount &&
      atlasRecordTrack(row.model) === "release" ? ids : [];
    const expected = cohort.filter(rid => {
      const peer = all.get(rid);
      return peer && peer.model.id === modelId && Number.isFinite(peer.score) &&
        atlasRecordTrack(peer.model) === "release" && peer.abilities[id].measuredEvidence.length;
    });
    assert.deepEqual(axis.otherRecords, expected, label);
    close(axis.versionCredit, 0, label);
    let used = 0, axisPoints = 0;
    const grouped = new Set();
    for (const i of axis.inputs.filter(input => input.combinedBehaviors)) {
      const claim = row.means.find(c => c.id === i.scenarioId && c.status === (i.jointFloor ? "floor" : "combined"));
      const policy = ranking.meanPolicies.find(p => p.runId === i.runId && p.metricId === i.metricId);
      scoped(i.runId);
      const key = JSON.stringify([i.sourceRunId,i.sourceMetricId]);
      const ledger = row.inputs.filter(item => item.sourceRunId === i.runId && item.sourceMetricId === i.metricId);
      assert.ok(claim && policy && ledger.length === 1 && evidenceKeys.has(key), label);
      const primary = ledger[0].axis === id;
      if (primary) {
        assert.ok(!sourceKeys.has(key), label);
        sourceKeys.add(key);
        measured++;
      }
      assert.equal(i.kind, "observed", label);
      assert.equal(i.metricId, i.sourceMetricId, label);
      assert.equal(i.runId, i.sourceRunId, label);
      assert.deepEqual(i.combinedBehaviors, policy.behaviors, label);
      const here = policy.behaviors.filter(behavior => Object.hasOwn(counts, behavior));
      assert.deepEqual(i.allocatedBehaviors || i.combinedBehaviors, here, label);
      for (const behavior of here) {
        const s = axis.scenarios.find(t => t.id === behavior);
        assert.ok(!grouped.has(behavior) && s?.combinedId === claim.id && counts[behavior] === 1, label);
        assert.equal(s.inputs.length, 0, label);
        assert.equal(s.score, null, label);
        grouped.add(behavior);
      }
      const weights = policy.behaviors.map(behavior => {
        const [a,def]=Object.entries(testsPerBehavior).find(([,t])=>Object.hasOwn(t,behavior));
        return nominal[a]/Object.keys(def).length;
      });
      const weight=behaviorWeight*here.length,budget=weights.reduce((x,y)=>x+y,0);
      const raw=observed(modelId,i.runId,i.metricId),points=proof.costs.get(i);
      close(i.raw,raw,label); close(i.score,raw,label);
      close(i.weight,weight,label); close(i.performancePoints,points,label);
      close(i.contribution,points,label); close(ledger[0].weight,budget,label);
      close(ledger[0].performancePoints,claim.awarded,label);
      const pieces=Object.values(row.abilities).flatMap(a=>a.inputs).filter(j=>j.scenarioId===claim.id);
      close(pieces.reduce((v,j)=>v+proof.costs.get(j),0),claim.awarded,label);
      measuredWeight += weight;
      measuredPerformance += points;
      axisPoints += points;
      used += here.length;
    }
    for (const scenario of axis.scenarios) {
      assert.equal(!!scenario.combinedId,grouped.has(scenario.id),label);
      const testCount = counts[scenario.id];
      assert.equal(scenario.testCount, testCount, label);
      assert.ok(scenario.inputs.length <= testCount, label);
      if (!scenario.inputs.length) {
        assert.equal(scenario.score, null, label);
        continue;
      }
      used++;
      let points = 0;
      for (const input of scenario.inputs) {
        scoped(input.runId);
        const repeat = input.repeatSelection;
        const sourceIds = repeat?.usedRunIds || [input.sourceRunId];
        if (repeat) {
          assert.equal(repeat.policy, policy, label);
          assert.equal(new Set(repeat.readings.map(r => r.reportId)).size, repeat.readings.length, label);
          const latestDate = repeat.readings.map(r => r.date).sort().at(-1);
          for (const r of repeat.readings) {
            scoped(r.runId);
            close(r.value, observed(modelId, r.runId, input.metricId), label);
            assert.ok(data.sources[r.sourceId]?.url, label);
          }
          assert.deepEqual(new Set(sourceIds), new Set(repeat.readings
            .filter(r => policy === "mean" || r.date === latestDate).map(r => r.runId)), label);
        }
        for (const id of sourceIds) {
          scoped(id);
          const key = JSON.stringify([id, input.sourceMetricId]);
          assert.ok(!sourceKeys.has(key), `${label} repeats source ${key}`);
          sourceKeys.add(key);
          sourceFamilies.add(runs.get(id).family);
        }
        const source = mean(sourceIds.map(id => {
          const value = observed(modelId, id, input.sourceMetricId);
          assert.ok(Number.isFinite(value), `${label} lacks source ${id}/${input.sourceMetricId}`);
          return value;
        }));
        // Tables 2 and 4 of the original FDB v3 report uniquely determine 36 single-step cases out of 100.
        const scope = input.metricId === "f3EasyPass" ? 36 / 100 :
          input.metricId === "d2Sdqa" ? 200 / 553 :
          input.metricId === "sophon4Bba" ? 500 / 1000 :
          input.metricId === "rnHeard" ? 100 / 1000 :
          input.metricId === "amphTauOverall" && modelId === "qAudio31Plus" ? 100 / 278 : 1;
        close(input.scope, scope, label);
        if (/^sierraPass/.test(input.metricId)) {
          assert.equal(input.kind, "observed");
          assert.deepEqual(input.components.map(c => c.trials), [50, 114, 114]);
          assert.deepEqual(input.components.map(c => c.metricId), ["toAir", "toRetail", "toTele"]);
          for (const c of input.components) {
            assert.ok(Number.isInteger(c.passes) && c.passes >= 0 && c.passes <= c.trials, label);
            close(c.value, observed(modelId, c.runId, c.metricId), label);
            close(c.passes * 100 / c.trials, c.value, label);
          }
        }
        const weight = scope * behaviorWeight / testCount;
        if (input.metricId === "esdJudgeMean" && input.kind === "observed") {
          const judgeIds = ["esdMatchEmotion2vec", "esdMatchQwen3", "esdMatchWavlm"];
          assert.equal(input.components.length, judgeIds.length * sourceIds.length, label);
          for (const id of sourceIds) {
            const judges = input.components.filter(component => component.runId === id);
            assert.deepEqual(new Set(judges.map(c => c.metricId)), new Set(judgeIds), label);
            for (const c of judges) close(c.value, observed(modelId, id, c.metricId), label);
          }
          close(input.raw, mean(input.components.map(c => c.value)), label);
        }
        let score = data.metrics[input.metricId].direction === "down" ? 100 - input.raw : input.raw;
        if(input.family==="multi"){
          const [yes,no]=input.metricId==="stopBA"?["yield","falseYield"]:["start","falseStart"];
          assert.equal(input.kind,"observed",label);
          assert.equal(input.contrast.pairs.length,sourceIds.length,label);
          score=mean(sourceIds.map(id=>{
            const hit=observed(modelId,id,yes), reject=100-observed(modelId,id,no);
            const component=input.contrast.pairs.find(p=>p.runId===id);
            assert.ok(component && Math.abs(observed(modelId,id,input.metricId)-(hit+reject)/2)<=.1000001,label);
            close(component.hit,hit,label); close(component.reject,reject,label);
            return hit && reject ? 2/(1/hit+1/reject) : 0;
          }));
        }
        close(input.score, score, label);
        close(input.weight, weight, label);
        const performance = proof.costs.get(input);
        if (input.kind === "observed") {
          measured++;
          measuredWeight += weight;
          measuredPerformance += performance;
          close(input.raw, source, label);
        } else {
          assert.equal(input.kind, "estimated", label);
          assert.equal(basis, "mixed", label);
          const candidates = (estimates.byModel.get(modelId) || []).filter(e => e.id === input.estimateId &&
            e.transfer?.target.metricId === input.metricId && e.transfer.target.runId === input.runId);
          assert.equal(candidates.length, 1, label);
          const transfer = candidates[0].transfer;
          assert.equal(transfer.mode, "multi-anchor", label);
          assert.ok(transfer.rankEligible && transfer.estimator === "local-median" && transfer.external?.passed, label);
          assert.ok(transfer.anchorCount >= 4 && transfer.validation.folds.length === transfer.anchorCount &&
            transfer.validation.familyFolds.length === transfer.anchorCount, label);
          for (const [error, identity, baseline] of [["mae","identityMae","baselineMae"],
            ["familyMae","familyIdentityMae","familyBaselineMae"]]) {
            assert.ok(transfer.validation[error] < Math.min(transfer.validation[identity], transfer.validation[baseline]), label);
          }
          if (transfer.sourceObservation) {
            close(transfer.sourceObservation.value, source, label);
            close(transfer.sourceValue, 100 - source, label);
          } else {
            close(transfer.sourceValue, source, label);
          }
          close(input.raw, candidates[0].value, label);
          estimated++;
          estimatedWeight += weight;
          estimatedPerformance += performance;
        }
        close(input.coveragePoints, 0, label);
        close(input.performancePoints, performance, label);
        close(input.contribution, performance, label);
        points += performance;
      }
      close(scenario.score, scenario.inputs.reduce((z,i)=>z+i.score*i.scope/testCount,0), label);
      axisPoints += points;
    }
    assert.equal(axis.coveredScenarios, used, label);
    close(axis.performancePoints, axisPoints, label);
    if (used || credited) {
      axesUsed++;
      close(axis.score, performanceFraction * proof.cols[id].lower + axes*axisCredit, label);
    } else {
      assert.equal(axis.score, null, label);
    }
  }
  assert.equal(row.axisCount, axesUsed, label);
  assert.equal(row.measuredAxisCount, measuredAxes, label);
  assert.equal(row.observedCount, measured, label);
  assert.equal(row.estimatedCount, estimated, label);
  assert.deepEqual(new Set(row.sourceFamilies), sourceFamilies, label);
  close(row.measuredWeight, measuredWeight, label);
  close(row.estimatedWeight, estimatedWeight, label);
  const unknownWeight = 1 - measuredWeight - estimatedWeight;
  close(row.unknownWeight, unknownWeight, label);
  assert.ok(unknownWeight >= -1e-8, label);
  close(row.measuredPerformance, measuredPerformance, label);
  close(row.estimatedPerformance, estimatedPerformance, label);
  assert.equal(row.creditAxisCount, measuredAxes, label);
  close(row.versionCredit, 0, label);
  const coverageCredit = directCreditBudget * (measuredAxes) / axes;
  close(row.coverageCredit, coverageCredit, label);
  if (!axesUsed || row.configurationConflict) {
    assert.equal(row.tier, "unscored", label);
    assert.equal(row.score, null, label);
    assert.equal(row.rank, null, label);
    assert.equal(row.fullCoverageRange, null, label);
    return;
  }
  const held=data.rankAdmission?.selfReportHolds.includes(row.id) ||
    data.rankAdmission?.additionalByView?.[basis+"/"+policy]?.includes(row.id);
  assert.equal(row.tier, measured + estimated ? (held ? "verification" : "composite") : "evidence", label);
  if (held) assert.equal(row.rank,null,label);
  if (!measured && !estimated) assert.equal(row.rank,null,label);
  const total = measuredPerformance + estimatedPerformance + coverageCredit;
  close(row.score, total, label);
  close(row.fullCoverageRange[0], total, label);
  close(row.fullCoverageRange[1], Math.min(100,verifyLayers(row,true)+directCreditBudget), label);
}

// Use one published run at a time so later independent measurements cannot fill the same slot.
function isolatedRow(modelId, runId, values) {
  const copy = structuredClone(data);
  const run = copy.runs.find(r => r.id === runId);
  const model = run.rows.find(r => r.model === modelId);
  model.values = run.metrics.map(metric => values[metric] ?? null);
  copy.runs = [run];
  copy.publishedTables = copy.publishedTables.filter(table => table.id === run.publishedTable);
  copy.servingComparison = null;
  copy.transferSpecs = [];
  // Retain the verified original FDB partition even though this fixture contains a single run.
  const subsetOnly = {rows: [], byModel: new Map(), fdbSingleStepShare: estimates.fdbSingleStepShare};
  return globalThis.buildAtlasRanking(copy, subsetOnly).atlasBoard("measured").find(r => r.id === modelId);
}

function auditEndorsements() {
  const first = isolatedRow("mini", "act", {initN: 0});
  close(first.score, directCreditBudget / axes, "first direct zero");
  close(first.measuredPerformance, 0, "zero-success performance");
  assert.equal(first.measuredAxisCount, 1);
  assert.equal(isolatedRow("mini", "act", {}).score, null);

  // A second direct test of the same ability improves the evidence without repeating the credit.
  const silent = observed("mini", "act", "silentP");
  const once = isolatedRow("mini", "act", {silentP: silent});
  const twice = isolatedRow("mini", "act", {silentP: silent, initN: 0});
  assert.equal(twice.abilities.control.measuredEvidence.length, 2);
  close(twice.score, once.score, "additional zero in an already tested ability");
  close(twice.coverageCredit, directCreditBudget / axes, "one credit for both tests");

  const englishOnly = isolatedRow("vita15", "act", {silentP: 100});
  assert.equal(englishOnly.inputs.length, 0, "English-only silence cannot fill the bilingual performance slot");
  close(englishOnly.coverageCredit, directCreditBudget / axes, "English-only silence establishes control");
  const contentAndTiming = isolatedRow("vita15", "act-content-timing", {actUserContent: 3, actUserLatency: 2});
  assert.equal(contentAndTiming.inputs.length, 0);
  close(contentAndTiming.score, directCreditBudget / axes, "native content establishes dialogue quality");
  assert.equal(contentAndTiming.abilities.dialogue.measuredEvidence[0].metricId, "actUserContent");

  const other = isolatedRow("qao30", "f15-qwen", {bc: 98, side: 82});
  const weak = isolatedRow("qao30", "f15-qwen", {bc: 98, side: 82, bg: 26});
  close(weak.coverageCredit, other.coverageCredit, "same continuation credit");
  close(weak.score - other.score, performanceFraction * .16 * 26 * .2, "weak result adds performance");
  close(weak.measuredPerformance, performanceFraction * .16 * (98*.5 + 82*.3 + 26*.2), "98%, 82%, 26% fill all three continuation behaviors");

  const rawOnly = isolatedRow("grok3", "joi-tools", {joiPassSingle: 96.67});
  assert.equal(rawOnly.inputs.length, 0, "Joi single tool is outside the fixed performance grid");
  close(rawOnly.measuredWeight, 0, "raw-only evidence");
  close(rawOnly.score, directCreditBudget / axes, "raw-only tool result establishes the ability");
  assert.equal(rawOnly.abilities.tools.measuredEvidence[0].metricId, "joiPassSingle");

  const tau = isolatedRow("gem4", "tau", {tau: 79.6});
  assert.equal(tau.inputs.length, 1, "one native end-to-end performance result");
  assert.equal(tau.abilities.tools.measuredEvidence[0].metricId, "tau");
  assert.equal(tau.inputs[0].scenarioId, "endToEndTask");
  close(tau.measuredPerformance, performanceFraction * 79.6 / 45, "79.6% of the v2 half of service completion");
  close(tau.coverageCredit, directCreditBudget / axes, "one task-execution credit");
  close(tau.score, performanceFraction * 79.6 / 45 + directCreditBudget / axes, "Tau native task performance and ability credit");

  const easy = isolatedRow("rt15", "f3-difficulty", {f3EasyPass: 75});
  close(easy.measuredWeight, 0.36 / 40, "36 of 100 original FDB cases");
  close(easy.measuredPerformance, performanceFraction * .1 * 75 * support(.36/4), "single-step performance scope");
  close(easy.coverageCredit, directCreditBudget / axes, "full task-execution credit from one direct subset");
  assert.equal(isolatedRow("qao30", "f15-qwen", {stop: 0.5}).score, null, "timing alone");

  const mixed = ranking.atlasBoard("mixed");
  for (const measured of ranking.atlasBoard("measured")) {
    const counterpart = mixed.find(r => r.id === measured.id);
    assert.equal(counterpart.measuredAxisCount, measured.measuredAxisCount, measured.id);
    close(counterpart.coverageCredit, measured.coverageCredit, measured.id);
    for (const axis of ranking.boardScoreAxes) {
      assert.deepEqual(counterpart.abilities[axis].measuredEvidence, measured.abilities[axis].measuredEvidence, measured.id);
    }
  }
}

function auditNativeRoutes() {
  const copy = structuredClone(data);
  const primary = copy.runs.find(run => run.id === "f15-orig");
  const secondary = copy.runs.find(run => run.id === "interaction-timing");
  copy.runs = [primary, secondary];
  copy.transferSpecs = [];
  for (const run of copy.runs) {
    run.rows = run.rows.filter(row => row.model === "freeze");
    run.rows[0].values.fill(null);
  }
  const set = (run, id, value) => { run.rows[0].values[run.metrics.indexOf(id)] = value; };
  const select = (mode = "measured", prediction) => globalThis.buildAtlasRanking(copy, prediction)
    .atlasBoard(mode).find(row => row.id === "freeze");
  for (const [metricId, otherMetric, weight] of [
    ["interrupt", "ibInterruptPass", .1], ["bc", "ibUserBcPass", .2/3]
  ]) {
    set(primary, metricId, 0);
    set(secondary, otherMetric, 95);
    const both = select();
    assert.equal(both.inputs.length, 1, "two reports fill one behavior");
    assert.equal(both.inputs[0].metricId, metricId, "registered primary wins even at zero");
    close(both.inputs[0].weight, weight, "full behavior share");
    close(both.measuredPerformance, 0, "zero remains visible");
    assert.equal(both.inputs[0].alternateRoutes[0].metricId, otherMetric);
    close(both.inputs[0].alternateRoutes[0].raw, 95, "secondary result stays inspectable");
    set(primary, metricId, null);
    const alternate = select();
    assert.equal(alternate.inputs[0].metricId, otherMetric, "secondary alone supplies the native result");
    close(alternate.measuredPerformance, performanceFraction * 95 * .16 * support(weight/.2), "no penalty for absent primary");
    close(alternate.coverageCredit, both.coverageCredit, "duplicate reports do not raise endorsement");
    const transfer = {id: "audit-only", value: 99, transfer: {...validTestCalibration,
      source: {runId: secondary.id, metricId: otherMetric}, target: {runId: primary.id, metricId}
    }};
    const prediction = {rows: [transfer], byModel: new Map([["freeze", [transfer]]])};
    assert.equal(select("mixed", prediction).inputs[0].metricId, otherMetric, "direct secondary precedes estimated primary");
    set(secondary, otherMetric, null);
  }
  set(primary, "bc", 34);
  const repeat = structuredClone(primary);
  repeat.id = "audit-repeat";
  repeat.rows[0].values[repeat.metrics.indexOf("bc")] = 88;
  copy.runs.push(repeat);
  assert.equal(select().inputs.length, 0, "conflicting independent repeats do not yield a best-of result");
  repeat.rows[0].values[repeat.metrics.indexOf("bc")] = 34;
  repeat.rows[0].citedFromRun = primary.id;
  assert.equal(select().inputs.length, 1, "an explicitly attributed copy does not occupy another route");
  const pre = isolatedRow("mini", "act", {silentP: 100});
  const preAndIn = isolatedRow("mini", "act", {silentP: 100, silentI: 100});
  close(pre.measuredPerformance, performanceBudget * .1 * support(1/6), "pre-session silence is one of two distinct conditions");
  close(preAndIn.measuredPerformance, performanceBudget * .1 * support(1/3), "both distinct silence conditions fill the behavior");
}

function auditAmphionNativeRoutes() {
  const model = "amphionLive9b";
  const overlap = isolatedRow(model, "amphion-fdb15", {
    interrupt:88, bc:92.9, side:5, bg:13, f15SideRespond:88, f15BgRespond:80, stop:0.99, reply:1.22
  });
  assert.deepEqual(overlap.inputs.map(i => [i.scenarioId, i.score, i.kind, i.family]), [
    ["newRequest",88,"observed","amphionFdb15"], ["acknowledgment",92.9,"observed","amphionFdb15"],
    ["sideTalk",5,"observed","amphionFdb15"], ["backgroundSpeech",13,"observed","amphionFdb15"]
  ]);
  close(overlap.measuredPerformance, performanceFraction * .16 * (88*2/3 + 92.9*.5+5*.2+13*.3),
    "one full slot for each classified outcome, including both low continuation rates");
  close(overlap.coverageCredit, 2 * directCreditBudget / axes, "two directly tested overlap abilities");
  const turn = isolatedRow(model, "amphion-fdb1", {
    amphCandorPause:39.8, amphSyntheticPause:13.1, amphTimelyTake:97.5, amphEarlyCut:4.2, amphNoResponse:0.8
  });
  assert.deepEqual(turn.inputs.map(i => i.scenarioId), ["naturalPause","naturalEnding"]);
  close(turn.inputs[0].score, 60.2, "complement only the measured premature takeovers on recorded pauses");
  close(turn.inputs[1].score, 97.5, "timely takes apply only to the completed CANDOR turns");
  close(turn.measuredPerformance, performanceFraction * .16 * (97.5/3 + 60.2*(4/7-1/3)), "two distinct turn behaviors");

  const copy = structuredClone(data);
  copy.runs = copy.runs.filter(run => ["f10-original","f10-raon","amphion-fdb1","f15-raon","amphion-fdb15"].includes(run.id));
  const transfer = {id:"audit-only", value:31, transfer:{...validTestCalibration,
    target:{runId:"f10-original", metricId:"pauseCandorTOR"},
    source:{runId:"amphion-fdb1", metricId:"amphCandorPause"}
  }};
  const fixture = {rows:[transfer], byModel:new Map([[model,[transfer]]])};
  for (const policy of ["latest", "mean"]) {
    const board = globalThis.buildAtlasRanking(copy, fixture).atlasBoard("mixed",policy);
    const selected = board.find(r => r.id === model).inputs.find(i => i.scenarioId === "naturalPause");
    assert.equal(selected.family, "amphionFdb1", "native secondary takes priority over a predicted primary");
    assert.equal(selected.kind, "observed");
    const primary = board.find(r => r.id === "freeze").inputs.find(i => i.scenarioId === "naturalPause");
    assert.equal(primary.runId, "f10-original", "an eligible reference observation retains priority");
    assert.ok(primary.alternateRoutes.some(i => i.runId === "amphion-fdb1"), "secondary native reading remains visible");
    const alternate = board.find(r => r.id === "freeze").inputs.find(i => i.scenarioId === "sideTalk");
    assert.equal(alternate.runId, "f15-raon", "Raon precedes Amphion for every eligible model");
    assert.ok(alternate.alternateRoutes.some(i => i.runId === "amphion-fdb15"));
  }
}

function auditExtensionSources() {
  const sourceColumn = (id, sourceName, column, condition) => {
    const table = data.publishedTables.find(table => table.id === id);
    const index = name => table.columns.findIndex(col => col[0] === name);
    const rows = table.rows.filter(row => row[0] === sourceName &&
      (!condition || row[index(condition[0])] === condition[1]));
    assert.equal(rows.length, 1, id);
    assert.ok(index(column) >= 0, id);
    return rows[0][index(column)];
  };
  const sourceCells = [
    ["q3", "daily-av-author", "daily", "dailyomni-av", "Qwen3-Omni-30B-A3B-Instruct (Open)", "Average"],
    ["vita15", "world-av-author", "world", "worldsense-official", "VITA-1.5", "Average", ["Modality","A+V"]],
    ["vita15", "streamingbench-er-author", "sbEmotionAcc", "streamingbench-omnisource", "VITA-1.5", "ER"]
  ];
  for (const [model, run, metric, table, name, column, condition] of sourceCells) {
    close(observed(model, run, metric), sourceColumn(table, name, column, condition), run);
  }
  const copies = [
    ["mini", "openbmb-clip-qa", "daily", 80.2],
    ["mini", "openbmb-clip-qa", "world", 55.7],
    ["mini", "affect-generation", "esdMatchEmotion2vec", 2.07],
    ["mini", "affect-generation", "esdMatchQwen3", 7.88],
    ["mini", "affect-generation", "esdMatchWavlm", 4.39]
  ];
  for (const [model, run, metric, value] of copies) close(observed(model, run, metric), value, run);

  const measuredZero = isolatedRow("mini", "openbmb-clip-qa", {daily:0, world:100});
  close(measuredZero.abilities.extensions.performancePoints, 0, "zero on preferred audiovisual dataset");
  close(measuredZero.coverageCredit, directCreditBudget / axes, "seventh-axis measured zero earns credit");
  assert.equal(measuredZero.inputs[0].metricId, "daily");
  const fallback = isolatedRow("mini", "openbmb-clip-qa", {world:100});
  assert.equal(fallback.inputs[0].metricId, "world");
  close(fallback.measuredPerformance, performanceBudget * .05 * support(1/3), "documented fallback fills one behavior");
  const unverifiedTrack = isolatedRow("vo", "visoff", {daily:100});
  close(unverifiedTrack.score, directCreditBudget / axes, "unverified input modality establishes evidence only");
  const native = isolatedRow("mini", "affect-perception", {meldEmotion:100});
  assert.equal(native.inputs.length, 0, "native MELD score has no registered percent scale");
  close(native.score, directCreditBudget / axes, "MELD establishes the seventh ability");
  const styleOnly = isolatedRow("mini", "affect-generation-openbmb", {expressoControl:100});
  assert.equal(styleOnly.score, null, "style alone does not establish emotion");
  const synthesis = isolatedRow("mini", "affect-generation-openbmb", {esdControl:100});
  close(synthesis.score, directCreditBudget / axes, "synthesis earns only direct credit");
  const partial = isolatedRow("mini", "affect-generation", {esdMatchEmotion2vec:100, esdMatchWavlm:75, esdJudgeMean:100});
  assert.equal(partial.inputs.length, 0, "two judges cannot supply a complete panel");
  close(partial.score, directCreditBudget / axes, "partial measured judge panel earns direct credit");
  const empty = isolatedRow("mini", "affect-generation", {esdJudgeMean:100});
  assert.equal(empty.score, null, "an unsupported derived number cannot establish direct evidence");
  const esdRun = runs.get("affect-generation");
  assert.ok(!esdRun.metrics.includes("esdJudgeMean"), "an Atlas mean is not a fourth source metric");
  for (const row of esdRun.rows) assert.equal(row.values.length, esdRun.metrics.length, "one raw cell per original metric");
  const adjusted = isolatedRow("mini", "affect-generation",
    {esdMatchEmotion2vec:20, esdMatchQwen3:35, esdMatchWavlm:50});
  close(adjusted.inputs[0].raw, 35, "the derived input follows the three original judge rates");
  const allZero = isolatedRow("mini", "affect-generation",
    {esdMatchEmotion2vec:0, esdMatchQwen3:0, esdMatchWavlm:0, esdJudgeMean:0});
  close(allZero.abilities.extensions.performancePoints, 0, "three measured zeroes are retained");
  assert.equal(allZero.inputs[0].components.length, 3);
  assert.equal(allZero.inputs.length, 1, "three judges share one behavior");
  close(allZero.score, directCreditBudget / axes, "judges earn a single direct credit");

  const copy = structuredClone(data);
  copy.boardConfigurations = [
    {id:"audit-mini-visual", modelId:"mini", label:"Vision", sourceIds:["miniMeld"], runIds:["openbmb-clip-qa"]},
    {id:"audit-mini-speech", modelId:"mini", label:"Speech", sourceIds:["esdEmotionBaseline"], runIds:["affect-generation"]}
  ];
  const engine = globalThis.buildAtlasRanking(copy, {byModel:new Map()});
  for (const basis of ["measured", "mixed"]) for (const policy of ["latest","mean"]) {
    const board = engine.atlasBoard(basis, policy);
    const visual = board.find(row => row.id === "audit-mini-visual");
    const speech = board.find(row => row.id === "audit-mini-speech");
    assert.deepEqual(visual.inputs.map(i => i.scenarioId), ["visualQA"]);
    assert.deepEqual(speech.inputs.map(i => i.scenarioId), ["emotionGeneration"]);
    close(visual.score, performanceFraction * 80.2 / 40 + directCreditBudget / axes, "only visual performance");
    close(speech.score, performanceFraction * 4.78 / 40 + directCreditBudget / axes, "only voice conversion");
    for (const row of [visual, speech]) {
      assert.equal(row.measuredAxisCount, 1);
      assert.equal(row.estimatedCount, 0);
      assert.ok(row.abilities.extensions.measuredEvidence.every(w => row.config.runIds.includes(w.runId)));
    }
  }
}

function auditUnscoredExtensionEvidence() {
  const copy = structuredClone(data);
  copy.runs = [];
  copy.publishedTables = copy.publishedTables.filter(table => table.id === "dailyomni-v");
  copy.servingComparison = null;
  const table = copy.publishedTables[0];
  const row = table.rows.find(row => row[0] === "Qwen3-Omni-30B-A3B-Instruct (Open)");
  const score = table.columns.findIndex(c => c[0] === "Average");
  assert.ok(row && score >= 0);
  const get = (basis, policy) => globalThis.buildAtlasRanking(copy, {byModel:new Map()})
    .atlasBoard(basis, policy).find(model => model.id === "q3");
  for (const value of [row[score], 0]) {
    row[score] = value;
    for (const basis of ["mixed", "measured"]) for (const policy of ["latest", "mean"]) {
      const result = get(basis, policy);
      assert.equal(result.inputs.length, 0, "video-only QA keeps its native track");
      close(result.score, directCreditBudget / axes, "standalone published table establishes the seventh ability");
      assert.equal(result.measuredAxisCount, 1);
      assert.equal(result.observedCount, 0, "off-grid evidence has no independent performance input");
      close(result.unknownWeight, 1, "the full performance weight is still unknown");
      const witnesses = result.abilities.extensions.measuredEvidence;
      assert.equal(witnesses.length, 1);
      assert.equal(witnesses[0].supplement.tableId, table.id);
      assert.equal(witnesses[0].supplement.sourceUrl, table.url);
      close(witnesses[0].raw, value, table.id);
    }
  }
  row[score] = null;
  assert.equal(get("measured", "latest").score, null, "empty author-table score supplies no credit");
}

function auditExtensionRepeatedPanels() {
  const copy = structuredClone(data);
  const first = copy.runs.find(run => run.id === "affect-generation");
  const second = structuredClone(first);
  second.id = "audit-repeat-emotion";
  second.rows = [{model:"mini", values:second.metrics.map(key => ({
    esdMatchEmotion2vec:30, esdMatchQwen3:60, esdMatchWavlm:90, esdJudgeMean:60
  })[key] ?? null)}];
  copy.runs = [first, second];
  copy.repeatPanels = [{family:first.family, models:["mini"], metrics:["esdJudgeMean"], reports:[
    {runId:first.id, reportId:first.id, date:"2025-11-01"},
    {runId:second.id, reportId:second.id, date:"2026-11-01"}
  ]}];
  const engine = globalThis.buildAtlasRanking(copy, {byModel:new Map()});
  for (const basis of ["mixed", "measured"]) {
    for (const [policy, value, count] of [["latest",60,3], ["mean",(60 + 4.78) / 2,6]]) {
      const row = engine.atlasBoard(basis, policy).find(row => row.id === "mini");
      assert.equal(row.observedCount, 1, "repeated ESD panels fill one behavior");
      assert.equal(row.inputs[0].components.length, count, "the selected reports retain all underlying judge readings");
      close(row.inputs[0].raw, value, "complete native panels carry equal report weights");
      close(row.score, performanceFraction * value / 40 + directCreditBudget / axes, "one extension ability endorsement across reports");
    }
  }
}

function auditCollapsedBoard(rows) {
  const groupRows = globalThis.groupAtlasVariants;
  const groups = groupRows(rows, rows);
  const waiting=groupRows(rows,rows,"awaiting");
  const records=rows.filter(r=>Number.isFinite(r.score) && atlasRecordTrack(r.model)==="release");
  const review=groupRows(rows,rows,"verification");
  assert.ok(review.every(g=>g.rank===null && g.leader.tier==="verification" && g.members.every(r=>r.rank===null)));
  assert.deepEqual([...groups,...waiting,...review].flatMap(g=>g.members.map(r=>r.id)).sort(),records.map(r=>r.id).sort(),
    "each setting occurs exactly once across ranked, awaiting and held records");
  assert.ok(waiting.every(g=>g.rank===null && g.members.every(r=>!r.inputs.length && r.rank===null)));
  assert.ok(groups.every(g=>g.leader.inputs.length && g.leader.rank>0));
  assert.ok(!waiting.some(g=>groups.some(h=>g.id===h.id)));
  const modelFor = new Map();
  const allRanks = new Map();
  const highest = group => Math.max(...group.members.filter(r=>r.inputs.length).map(row => row.score));
  const descending = groups.slice().sort((a,b) => highest(b) - highest(a));
  let expectedRank;
  descending.forEach((group, index) => {
    if (index === 0 || fmt(highest(group)) !== fmt(highest(descending[index-1]))) expectedRank = index + 1;
    assert.equal(group.rank, expectedRank, "one competition rank per model release");
    assert.equal(group.representative, group.leader);
    assert.equal(group.totalMembers, group.members.length);
    assert.equal(group.leader.score, highest(group));
    if (group.members.length > 1) assert.ok(group.kinds.length, group.id);
    for (const row of group.members) {
      assert.equal(modelFor.get(row.model.id) ?? group.id, group.id,
        "all partial reports for a canonical model stay under the same parent");
      modelFor.set(row.model.id, group.id);
      allRanks.set(row.id, group.rank);
    }
  });
  for (const group of [...review,...waiting]) for (const row of group.members) {
    assert.equal(modelFor.get(row.model.id) ?? group.id, group.id);
    modelFor.set(row.model.id,group.id);
  }
  assert.equal(groupRows(rows,review.flatMap(g=>g.members)).length,0);
  for (const versions of [["gptlive", "gptlive11"], ["qao30", "qaudio"],
     ["moska","moshikaRl"]]) {
    const [a,b] = versions.map(id => modelFor.get(id));
    assert.ok(a && b && a !== b, versions.join(" and ") + " stay separate");
  }
  for (const aliases of [["rtSpeko","rtFdb2025","rtFdbV2","rtMiniSpeko"], ["va","vo"], ["moska","mosko"],
    ["sophon4Flash","sophon32Flash","sophon4Tag","sophon4E2E"], ["elevenRtMax","elevenRtMini"], ["rt21","rt21mini"],
    ["qao30","qwen30PlusMoss","qwen30FlashMoss"], ["qaudio","qAudio31Plus"],
    ["moska","moshikaBayling"], ["amphionLive06b","amphionLive9b"], ["gem31Min","gem31High","gem31"]]) {
    const ids = aliases.map(id => modelFor.get(id));
    assert.ok(ids.every(id => id && id === ids[0]), aliases.join(", "));
  }
  const reversed = groupRows(rows, rows.slice().reverse());
  assert.deepEqual(reversed.map(g => g.representative.id), groups.map(g => g.representative.id).reverse());
  const subset = rows.filter(row => ["gem31High", "gem31Min"].includes(row.id));
  const [narrowed] = groupRows(rows, subset);
  assert.deepEqual(narrowed.members, subset);
  assert.equal(narrowed.representative.score, highest(narrowed));
  assert.equal(narrowed.rank, allRanks.get(narrowed.representative.id));
  assert.ok(narrowed.totalMembers > subset.length && !subset.includes(narrowed.leader));
}

function auditRanks(rows) {
  const expected = [...rows].sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
  let rank;
  expected.forEach((row, index) => {
    if (!index || fmt(row.score) !== fmt(expected[index - 1].score)) rank = index + 1;
    assert.equal(row.rank, rank, row.id);
    assert.equal(rows[index].id, row.id);
  });
}

// Deliberately limit the fixture to the two FDB endpoints measured in both reports.
// Changes to other benchmarks or the production registry cannot mask these cases.
function auditRepeatPolicies() {
  const copy = structuredClone(data);
  const older = copy.runs.find(run => run.id === "f15-orig");
  const newer = copy.runs.find(run => run.id === "f15-lychee");
  copy.runs = [older, newer];
  const metrics = ["interrupt", "bc"];
  for (const run of copy.runs) {
    run.rows = run.rows.filter(row => row.model === "mos");
    run.rows[0].values = run.rows[0].values.map((value, i) => metrics.includes(run.metrics[i]) ? value : null);
  }
  const panel = {family:"f15", models:["mos"], metrics, reports:[
    {runId:older.id, reportId:"original", date:"2025-07-30"},
    {runId:newer.id, reportId:"lychee", date:"2026-07-07"}
  ]};
  copy.repeatPanels = [panel];
  const select = (policy = "latest", basis = "mixed") => globalThis.buildAtlasRanking(copy, {byModel:new Map()})
    .atlasBoard(basis, policy).find(row => row.id === "mos");
  const rates = row => metrics.map(key => row.inputs.find(i => i.metricId === key)?.raw);
  for (const basis of ["mixed", "measured"]) {
    const latest = select("latest", basis), avg = select("mean", basis);
    assert.deepEqual(rates(latest), [61, 26]);
    assert.deepEqual(rates(avg), [55.5, 16]);
    close(latest.measuredPerformance, performanceFraction * .16 * (61*2/3 + 26/2), "Moshi latest performance");
    close(avg.measuredPerformance, performanceFraction * .16 * (55.5*2/3 + 16/2), "Moshi equal-report performance");
    close(latest.coverageCredit, 2 * directCreditBudget / axes, "two directly evidenced abilities");
    close(latest.coverageCredit, avg.coverageCredit, "equal endorsement across policies");
    close(latest.measuredWeight, avg.measuredWeight, "one weight per observed behavior");
    assert.equal(latest.observedCount, 2);
    assert.equal(avg.observedCount, 2);
    for (const input of latest.inputs) {
      assert.deepEqual(input.repeatSelection.usedRunIds, [newer.id]);
      assert.deepEqual(input.repeatSelection.readings.map(r => r.runId), [newer.id, older.id]);
    }
  }
  copy.runs.reverse();
  assert.deepEqual(rates(select()), [61, 26], "latest is independent of ingestion order");
  const copyOfNewer = structuredClone(newer);
  copyOfNewer.id = "audit-repeat-table";
  copy.runs.push(copyOfNewer);
  panel.reports.push({...panel.reports[1], runId:copyOfNewer.id});
  assert.deepEqual(rates(select("mean")), [55.5, 16], "two tables from one report cast a single vote");
  copy.runs.pop();
  panel.reports.pop();
  // An official scoreboard replaces only the specific measurements it revises.
  // A newer published zero is a measurement. It must not erase a missing peer.
  const saved=structuredClone(panel.reports[1]), original=structuredClone(panel.reports[0]);
  const savedValues=[...newer.rows[0].values];
  Object.assign(panel.reports[0],{officialSeries:"board",revisionSource:older.citation});
  Object.assign(panel.reports[1],{officialSeries:"board",revisionSource:newer.citation,reportId:"original"});
  for (const mode of ["mean","latest"]) assert.deepEqual(rates(select(mode)),[61,26]);
  newer.rows[0].values[newer.metrics.indexOf("interrupt")]=0;
  newer.rows[0].values[newer.metrics.indexOf("bc")]=null;
  assert.deepEqual(rates(select("mean")),[0,6]);
  newer.rows[0].values=savedValues;
  assert.equal(select("mean").inputs[0].repeatSelection.superseded[0].replacedBy,newer.id);
  panel.reports[1].date=panel.reports[0].date;
  assert.equal(select("mean").inputs.length,0,"conflicting updates with the same date require review");
  panel.reports[1].date=saved.date;
  panel.reports[1].revisionSource="missing";
  assert.equal(select("mean").inputs.length,0,"an unverified edit cannot outrank an original");
  panel.reports[1].revisionSource=newer.citation;
  copy.runs.push(copyOfNewer);
  const third=copyOfNewer.rows[0].values;
  third[copyOfNewer.metrics.indexOf("interrupt")]=20;
  panel.reports.push({runId:copyOfNewer.id,reportId:"independent",date:"2026-08-01"});
  assert.deepEqual(rates(select("mean")),[40.5,26],"the corrected board has one vote among independent studies");
  assert.deepEqual(rates(select("latest")),[20,26],"the independent rerun is the most recent");
  copy.runs.pop();
  panel.reports=[original,saved];
  const date = panel.reports[1].date;
  panel.reports[1].date = panel.reports[0].date;
  assert.deepEqual(rates(select()), [55.5, 16], "equally recent reports share the slot");
  panel.reports[1].date = null;
  assert.equal(select().inputs.length, 0, "missing report date cannot establish recency");
  assert.deepEqual(rates(select("mean")), [55.5, 16], "an equal-report mean does not require chronological order");
  panel.reports[1].date = "2026-02-31";
  assert.equal(select().inputs.length, 0, "invalid calendar date cannot establish recency");
  panel.reports[1].date = date;
  newer.rows[0].values[newer.metrics.indexOf("interrupt")] = 0;
  newer.rows[0].values[newer.metrics.indexOf("bc")] = null;
  assert.deepEqual(rates(select()), [0, 6], "a newer zero counts and unreported endpoints retain their own evidence");
  newer.rows[0].inferenceConfig = {backend:"B", sourceIds:[newer.citation]};
  older.rows[0].inferenceConfig = {backend:"A", sourceIds:[older.citation]};
  for (const policy of ["latest", "mean"]) {
    assert.deepEqual(rates(select(policy)), [undefined, 6], "different known deployments cannot share one result");
  }
  delete newer.rows[0].inferenceConfig;
  delete older.rows[0].inferenceConfig;
  panel.excludedRunIds = [newer.id];
  assert.deepEqual(rates(select()), [50, 6], "an identified ineligible table cannot displace reviewed data");
  older.rows[0].values[older.metrics.indexOf("interrupt")] = null;
  assert.deepEqual(rates(select()), [undefined, 6], "a lone ineligible table still cannot supply performance");
}

function auditMatchedUpdates(){
  const copy=structuredClone(data);
  const orig=copy.runs.find(t=>t.id==="f3-qwen"),fresh=structuredClone(orig);
  fresh.id="audit-official-v3";
  const record=fresh.rows.find(r=>r.model==="rt2");
  fresh.rows=[record];
  record.values=record.values.map((v,i)=>fresh.metrics[i]==="pass"?0:null);
  copy.runs.push(fresh);
  copy.repeatPanels.push({models:["rt2"],family:"f3",metrics:["pass","respQual"],
    reports:[orig,fresh].map((r,i)=>({runId:r.id,reportId:"matched",officialSeries:"paired",
      revisionSource:r.citation,date:"2026-10-0"+(i+1)}))});
  for(const mode of ["latest","mean"]){
    const engine=buildAtlasRanking(copy);
    const matched=engine.ranked().find(i=>i.id==="rt2").panel;
    assert.equal(matched.tools,0,"the matched FDB view must use the corrected pass rate");
    assert.equal(matched.metricRuns.pass,fresh.id);
    close(matched.overall,(matched.interrupt+matched.continuation)/3,"matched zero");
    const r=engine.atlasBoard("mixed",mode).find(r=>r.id==="rt2");
    const tool=r.inputs.find(i=>i.metricId==="pass"), spoken=r.inputs.find(i=>i.metricId==="respQual");
    assert.equal(tool.raw,0,"matched FDB must not resurrect a corrected number");
    assert.equal(tool.runId,fresh.id);
    assert.equal(spoken.runId,orig.id,"partial update preserves the older partner");
  }
  const transfer=atlasTransferProtocol(copy);
  assert.equal(transfer.cell(orig.id,"rt2","pass"),null,"the old value cannot train a transfer");
  assert.equal(transfer.cell(fresh.id,"rt2","pass").value,0);
  assert.ok(transfer.cell(orig.id,"rt2","respQual"),"unchanged columns remain eligible");
  const overlap=copy.runs.find(r=>r.id==="f15-qwen"), updated=structuredClone(overlap);
  updated.id="audit-revised-overlap";
  updated.rows=updated.rows.filter(r=>r.model==="rt2");
  updated.rows[0].values=updated.metrics.map(m=>m==="interrupt"?35:null);
  copy.runs.push(updated);
  copy.repeatPanels.push({models:["rt2"],family:"f15",metrics:["interrupt","bc"],
    reports:[overlap,updated].map((r,i)=>({runId:r.id,reportId:"overlap",officialSeries:"paired-overlap",
      revisionSource:r.citation,date:"2026-10-0"+(i+1)}))});
  const engine=buildAtlasRanking(copy), fixed=engine.ranked().find(i=>i.id==="rt2").panel;
  assert.equal(fixed.interrupt,35);
  assert.equal(fixed.metricRuns.interrupt,updated.id);
  assert.equal(fixed.metricRuns.bc,overlap.id);
  assert.equal(engine.atlasBoard().find(r=>r.id==="rt2").inputs.find(i=>i.metricId==="pass").raw,0);
  const first=orig.rows.find(r=>r.model==="rt2");
  for(const key of ["thinking","vad","backend","precision"]){
    first.inferenceConfig={sourceIds:[orig.citation],[key]:"A"};
    record.inferenceConfig={sourceIds:[fresh.citation],[key]:"B"};
    const invalid=buildAtlasRanking(copy);
    assert.ok(!invalid.ranked().some(i=>i.id==="rt2"),key+" conflict cannot revise the paired report");
    assert.ok(!invalid.atlasBoard().find(r=>r.id==="rt2").inputs.some(i=>i.metricId==="pass"));
    for(const src of [orig,fresh])assert.equal(atlasTransferProtocol(copy).cell(src.id,"rt2","pass"),null);
  }
}
function auditPairedDecisions(){
  const copy=structuredClone(data), first=copy.runs.find(t=>t.id==="multi"),second=structuredClone(first);
  second.id="audit-repeat-decision";
  copy.runs=[first,second];
  const reports=[first,second].map((r,i)=>{
    const row=r.rows.find(j=>j.model==="mini");
    r.rows=[row];
    const values={yield:i*100,falseYield:i*100,stopBA:50};
    row.values=r.metrics.map(id=>values[id]??null);
    return {runId:r.id,reportId:r.id,date:"2026-09-0"+(i+1)};
  });
  copy.repeatPanels=[{models:["mini"],family:"multi",metrics:["stopBA"],reports}];
  const result=()=>buildAtlasRanking(copy).atlasBoard().find(r=>r.id==="mini").inputs.find(i=>i.metricId==="stopBA");
  assert.equal(result().raw,50);
  assert.equal(result().score,0,"opposite failures cannot form a balanced pair");
  second.rows[0].values[second.metrics.indexOf("falseYield")]=null;
  assert.equal(result(),undefined,"no pair can be formed from a missing component");
  second.rows[0].values[second.metrics.indexOf("falseYield")]=0;
  assert.equal(result(),undefined,"the published balanced accuracy must agree");
}
auditMatchedUpdates();
auditPairedDecisions();

function auditFdb() {
  for (const model of ranking.models) for (const panel of model.panels) {
    const get = metric => observed(model.id, panel.metricRuns[metric], metric);
    const cohorts = new Set(Object.values(panel.metricRuns).map(runId =>
      runs.get(runId).rows.find(row=>row.model===model.id).cohort || ""));
    const interrupt = get("interrupt"), continuation = ["bc", "side", "bg"].map(get);
    const pass = get("pass");
    if ([interrupt, ...continuation, pass].every(Number.isFinite) && cohorts.size===1) {
      close(panel.overall, mean([interrupt, mean(continuation), pass]), `FDB/${model.id}/${panel.report}`);
    } else {
      assert.equal(panel.overall, null, model.id);
    }
  }
  auditRanks(ranking.ranked());
  for (const report of ranking.reports) auditRanks(ranking.ranked("overall", report));
}

function auditConfigurations() {
  const configs = data.boardConfigurations || [];
  const rowIds = new Set(Object.keys(data.models));
  for (const config of configs) {
    assert.ok(config.id && !rowIds.has(config.id) && data.models[config.modelId] && config.label, "unique, named configuration");
    rowIds.add(config.id);
    assert.ok(config.sourceIds.length && config.sourceIds.every(id => data.sources[id]?.url), config.id);
    assert.ok(config.runIds.length, config.id);
  }
  for (const modelId of new Set(configs.map(config => config.modelId))) {
    const modelConfigs = configs.filter(config => config.modelId === modelId);
    const claimed = modelConfigs.flatMap(config => config.runIds);
    const reviewed = [...claimed, ...(data.boardEvidenceOnlyRuns?.[modelId] || [])];
    assert.equal(new Set(reviewed).size, reviewed.length, `${modelId} observation assigned twice`);
    for (const id of reviewed) assert.ok(runs.get(id)?.rows.some(row => row.model === modelId), `${modelId} missing in ${id}`);
    if (modelConfigs.every(config => config.alongsideDefault)) {
      for (const basis of ["measured", "mixed"]) for (const policy of ["latest", "mean"]) {
        const original = ranking.atlasBoard(basis, policy).find(row => row.id === modelId);
        assert.ok(original && !original.config, `${modelId} lost its original leaderboard entry`);
        const inputs = Object.values(original.model.evidence).flat().concat(original.model.auxiliary, original.inputs);
        assert.ok(inputs.every(input => !reviewed.includes(input.runId) && !reviewed.includes(input.sourceRunId)),
          `${modelId} used a separately reported deployment`);
        for (const axis of Object.values(original.abilities)) {
          assert.ok(axis.measuredEvidence.every(item => !reviewed.includes(item.runId)), modelId);
        }
      }
      continue;
    }
    for (const run of runs.values()) {
      const row = run.rows.find(row => row.model === modelId);
      if (row && !reviewed.includes(run.id) && run.metrics.some((key, i) =>
        Number.isFinite(row.values[i]) && ranking.endorsementAxes.has(run.family + "/" + key))) {
        console.warn(`Review ${modelId}/${run.id}: public ability evidence awaits assignment to a configuration or the evidence-only register.`);
      }
    }
  }
}

function auditRepeatRegistry() {
  const claimed = new Set();
  for (const panel of data.repeatPanels || []) {
    const ids = panel.reports.map(report => report.runId).concat(panel.excludedRunIds || []);
    assert.equal(new Set(ids).size, ids.length, `duplicate or excluded report in ${panel.family}`);
    for (const id of ids) assert.equal(runs.get(id)?.family, panel.family, id);
    const tracks=new Map();
    for (const report of panel.reports) {
      if(report.officialSeries || report.revisionSource){
        assert.ok(report.date && report.date<=data.asOf && report.officialSeries?.trim() &&
          data.sources[report.revisionSource]?.url, report.runId+" official revision evidence");
        if(tracks.has(report.officialSeries))assert.equal(tracks.get(report.officialSeries),report.reportId);
        tracks.set(report.officialSeries,report.reportId);
      }
      assert.ok(report.reportId && data.sources[report.sourceId || runs.get(report.runId).citation]?.url, report.runId);
      if (report.date != null) {
        assert.ok(Number.isFinite(Date.parse(report.date)), report.runId);
        assert.equal(new Date(report.date).toISOString().slice(0, 10), report.date, report.runId);
      }
    }
    for (const id of panel.models) for (const metric of panel.metrics) {
      assert.ok(data.models[id] && data.metrics[metric], `${id}/${metric}`);
      const key = [panel.family, id, metric].join("/");
      assert.ok(!claimed.has(key), `duplicate repeat registry slot ${key}`);
      claimed.add(key);
      for (const run of runs.values()) {
        if (run.family !== panel.family || ids.includes(run.id)) continue;
        const value = observed(id, run.id, metric);
        if (!Number.isFinite(value)) continue;
        const row = run.rows.find(row => row.model === id);
        if (row.citedFromRun && observed(id, row.citedFromRun, metric) === value) continue;
        console.warn(`Review ${run.id} for ${key}: an additional reading awaits verification of comparability and independence.`);
      }
    }
  }
}

function auditConfigurationIsolation() {
  const copy = structuredClone(data);
  const target = "gptlive";
  const scoped = [
    {id:"audit-deploy-a", modelId:target, label:"A", sourceIds:["ibsetup"], runIds:["interaction-timing"]},
    {id:"audit-deploy-b", modelId:target, label:"B", sourceIds:["tauGptSetup"], runIds:["tau-i18n"]}
  ];
  copy.boardConfigurations = scoped;
  const mockTransfer = {id:"audit-cross-deployment", value:99, transfer:{...validTestCalibration,
    source:{runId:"tau-i18n", metricId:"tau"}, target:{runId:"interaction-timing", metricId:"ibInterruptPass"}
  }};
  const timing = copy.runs.find(run => run.id === "interaction-timing");
  timing.rows.find(row => row.model === target).values[timing.metrics.indexOf("ibInterruptPass")] = null;
  const isolated = globalThis.buildAtlasRanking(copy, {byModel:new Map([[target, [mockTransfer]]])});
  for (const basis of ["mixed", "measured"]) for (const policy of ["latest", "mean"]) {
    const rows = isolated.atlasBoard(basis, policy);
    assert.ok(!rows.some(row => row.id === target), "canonical model cannot take a third place");
    const variants = rows.filter(row => row.model.id === target);
    assert.equal(variants.length, 2);
    for (const row of variants) {
      assert.ok(row.rank > 0 && Number.isFinite(row.score), row.id);
      assert.equal(row.configurationConflict, false, row.id);
      assert.equal(row.estimatedCount, 0, "no transfer crosses deployment membership");
      const allowed = scoped.find(config => config.id === row.id).runIds;
      for (const observation of Object.values(row.model.evidence).flat().concat(row.model.auxiliary, row.inputs)) {
        assert.ok(allowed.includes(observation.runId), `${row.id} copied unrelated results`);
      }
      for (const axis of Object.values(row.abilities)) {
        assert.ok(axis.measuredEvidence.every(witness => allowed.includes(witness.runId)), row.id);
      }
    }
    const taskOnly = variants.find(row => row.id === scoped[1].id);
    close(taskOnly.score, performanceFraction * observed(target, "tau-i18n", "tau") / 45 + directCreditBudget / axes, "source-isolated task deployment");
  }
  assert.ok(isolated.models.find(model => model.id === target).evidence.tools.some(item => item.runId === "f3-openai"),
    "unassigned evidence remains accessible on the canonical model");
}

function auditPairedVoiceReports() {
  for (const [id, values] of [["gptlive", [1137,1358,3.4,0,100]], ["gptlive11", [1326,1428,2.9,0,100]]]) {
    const endpoints = ["spekoFirstSoundMs", "spekoAnswerMs", "spekoOvertalk", "spekoEarlyAnswer", "spekoResponseCoverage"];
    assert.deepEqual(endpoints.map(metric => observed(id, "speko-duplex-20261120", metric)), values);
    for (const [report, creditedAxes] of [["speko", ["turn"]], ["cellcog", ["tools","control"]], ["platin", ["dialogue"]], ["ck-task", ["turn","tools"]]]) {
      const row = ranking.atlasBoard().find(row => row.id === id + "-" + report);
      assert.deepEqual(ranking.boardScoreAxes.filter(axis => row.abilities[axis].measuredEvidence.length), creditedAxes);
      const service = report === "ck-task";
      assert.deepEqual(row.inputs.map(i => i.metricId), service ? ["ckTaskCompletion"] : []);
      const earned = service ? performanceFraction * observed(id,"ck-task-live","ckTaskCompletion") / 45 : 0;
      close(row.score - row.versionCredit, earned + creditedAxes.length * directCreditBudget / axes, id + "/" + report);
      if (report === "ck-task") {
        assert.ok(row.model.evidence.latency.some(reading => reading.metricId === "ckTaskP50"));
        for (const metric of ["ckTaskHearing", "ckTaskSpeaking"]) {
          assert.ok(row.model.auxiliary.some(reading => reading.metricId === metric), metric);
        }
      }
    }
  }
}

function explain(row, basis, policy) {
  console.log(`\n${row.model.name} (${row.id}) · ${basis} · ${policy}: ${fmt(row.score)} · ${row.tier} · rank ${row.rank ?? "—"}`);
  const allRows = ranking.atlasBoard(basis, policy);
  const series = groupAtlasVariants(allRows, allRows).find(g => g.members.some(m => m.id === row.id));
  console.log(series ? `Series rank ${series.rank} · representative ${series.leader.id} · ${fmt(series.leader.score)}` : "Outside the release leaderboard");
  console.log(`Sources: ${row.observedCount} observed, ${row.estimatedCount} estimated; tested protocols: ${row.sourceFamilies.join(", ") || "—"}`);
  if (row.configurationConflict) console.log("Conflicting reported configurations suppress the composite.");
  if (row.fullCoverageRange) {
    console.log(`Performance: ${fmt(row.measuredPerformance)} measured + ${fmt(row.estimatedPerformance)} estimated; ability credit: ${fmt(row.coverageCredit)} points (${row.measuredAxisCount}/${axes} here, ${row.creditAxisCount}/${axes} in this release)`);
    console.log(`Nominal test coverage: ${fmt(100 * row.measuredWeight)}% measured, ${fmt(100 * row.estimatedWeight)}% estimated, ${fmt(100 * row.unknownWeight)}% unknown`);
    console.log("Current total to perfect results on unknown tests and evidence for every remaining ability:", row.fullCoverageRange.map(fmt).join(" to "));
  }
  for (const axis of ranking.boardScoreAxes) {
    const ability = row.abilities[axis];
    console.log(`  ${axis} ${fmt(ability.score)} · ${status(ability)} · ${ability.measuredEvidence.length} direct readings · ${ability.coveredScenarios}/${ability.scenarios.length} behaviors · ${ability.performancePoints.toFixed(3)} performance + ${ability.coverageCredit.toFixed(3)} credit`);
    if (ability.otherRecords.length) console.log("    Other settings (no points)", ability.otherRecords.join(", "));
    if (ability.coveredScenarios < ability.scenarios.length) console.log("    Unknown behaviors:", ability.scenarios.filter(s => !s.inputs.length && !s.combinedId).map(s => s.id).join(", "));
    for (const c of row.means.filter(c => c.parts[0].axis === axis))
      console.log("    Reported mean", c.metricId, c.raw, c.behaviors.join(" + "), c.status,
        c.awarded?.toFixed(4) ?? "excluded", "· component rates unavailable");
    for (const witness of ability.measuredEvidence) {
      const source = witness.supplement ? witness.supplement.sourceUrl : witness.runId + "/" + witness.metricId;
      console.log(`    direct ability evidence · ${source} · raw ${witness.raw}`);
    }
    for (const item of ability.inputs) {
      if (item.jointFloor) {
        console.log("    Joint floor, ledger allocation", item.performancePoints.toFixed(4), "points · no split rate");
        continue;
      }
      const source = item.estimateId ? ` from ${item.sourceRunId}/${item.sourceMetricId} via ${item.estimateId}` : "";
      console.log(`    ${item.scenarioId} · ${item.runId}/${item.metricId} · ${item.kind}${source} · raw ${item.raw} · score ${fmt(item.score)} · weight ${(100 * item.weight).toFixed(2)}% · points ${item.contribution.toFixed(3)}`);
      if (item.repeatSelection) {
        for (const r of item.repeatSelection.superseded || []) console.log("      replaced",r.runId,"by",r.replacedBy);
        for (const r of item.repeatSelection.readings) {
          const used = item.repeatSelection.usedRunIds.includes(r.runId) ? "used" : "retained";
          console.log(`      ${used} · ${r.runId} · ${r.date || "undated"} · ${r.value}`);
        }
      }
    }
  }
}

// A published cross-task mean confirms only the named, independently tested builds.
const fdbCoverage = ranking.atlasBoard("measured");
for (const row of fdbCoverage) {
  const credited = ranking.boardScoreAxes.filter(axis =>
    row.abilities[axis].measuredEvidence.some(witness => witness.runId === "sophon-fdb-v1-coverage"));
  const tested = ["sophon4E2E", "sophon4Tag", "sophon4Flash", "haru4"].includes(row.id);
  assert.deepEqual(credited, tested ? ["interrupt", "turn"] : [], row.id);
  assert.ok(row.inputs.every(input => input.metricId !== "sophonFdbFourTaskMean"), row.id);
}

const args = process.argv.slice(2);
const reports = coverage(ranking).reports;
{
  const hall = "hallufdb-en-content:hallContent", latest = "ledger-memory:ledgerLatest";
  assert.throws(() => trialPlan(ranking, "dialogue", [hall, "hallufdb-en-content:hallACC"]), /one trial endpoint/);
  assert.throws(() => trialPlan(ranking, "tools", ["amphion-tau-voice:amphTauOverall"]), /off-grid/);
  assert.throws(() => trialPlan(ranking, "dialogue", ["interaction:ground"]), /off-grid/);
  assert.throws(() => trialPlan(ranking, "dialogue", ["ledger-memory:ledgerStale"]), /higher-is-better/);
  const trial = coverage(ranking, {axis:"dialogue", plan:trialPlan(ranking, "dialogue", [hall, latest])});
  const snapshot = trial.reports[0].experiment;
  if (data.revision === "2026.12.20.1") {
    // Counterfactual only. Adding one interruption behavior makes the two
    // unequal shares equal, so the minimum must become the exact mean total.
    const test = coverage(ranking,{axis:"interrupt",
      plan:trialPlan(ranking,"interrupt",["cekura-turn-primary-clean:ckTurnYield"])});
    const q = test.reports[0].experiment.changes.find(x=>x.record==="gptlive12quip-release");
    close(q.score,15/7 + .95*(2*(94.9+18.5)/21 + 84.7/56),"reweighted paired minimum");
  }
  assert.equal(snapshot.before, reports[0].axes.dialogue.performance);
  const gained = snapshot.changes.filter(c => !c.wasCovered && c.covered);
  const lost = snapshot.changes.filter(c => c.wasCovered && !c.covered);
  // Adding a condition dilutes the old tests and can switch the winning record.
  assert.ok(lost.every(c => c.record !== c.oldRecord));
  assert.equal(snapshot.after, snapshot.before + gained.length - lost.length);
  assert.ok(snapshot.complete <= snapshot.after);
  if (data.revision === "2026.12.20.1") {
    assert.deepEqual(gained.map(c=>c.id), ["lychee"]);
    assert.deepEqual(lost.map(c=>c.id).sort(), ["gptlive12","nova2sonic"]);
  }
  close(snapshot.changes.find(x => x.record === "mini").gain, 95*.15*(.418*(support(.3)-support(.1))+.043*(support(.6)-support(.4))+.36*(support(.4)-support(.3)-support(.2)+support(.1))), "two separate outcomes");
  // The dilution fixture is a numerical counterfactual even when this
  // configuration is withheld from the published ranking.
  const unfiltered=globalThis.buildAtlasRanking({...data,rankAdmission:null},estimates);
  const raw=coverage(unfiltered,{axis:"dialogue",plan:trialPlan(unfiltered,"dialogue",[hall,latest])}).reports[0].experiment;
  if (data.rankAdmission?.selfReportHolds.includes("mossLive"))
    assert.ok(!snapshot.changes.some(x=>x.record==="mossLive"));
  close(raw.changes.find(x => x.record === "mossLive").dilution, 95*.15*(.884*(support(1/6)-support(.1))+.83*(support(.5)-support(1/6)-support(.3)+support(.1))), "existing weight lost");
  assert.deepEqual(coverage(ranking).reports, reports, "trial cannot modify the production board");
}
for (const report of reports) {
  console.log(`${report.basis}/${report.repeat} · ${report.routes} registered endpoints · ${report.series} series · ${report.creditOnly} credit-only ability cells`);
}
// This is a scoring property, separate from reselecting a route or a report.
// Keep the roster, credit, other inputs and configuration fixed. Treat a
// combined constraint as one observation. Test increases in oriented quality.
let omissions=0, boosts=0;
function checkMonotonicity(row) {
  if (!Number.isFinite(row.score)) return;
  const project=inputs=>ranking.projectPerformance(inputs,row.means).points;
  const before=project(row.inputs);
  close(before+row.coverageCredit,row.score,row.id+" fixed ledger");
  for (const input of row.inputs) {
    const remaining=row.inputs.filter(i=>i!==input);
    const label=row.id+"/"+input.scenarioId;
    assert.ok(project(remaining)<=before+1e-8,label+" rewarded hiding a result");
    omissions++;
    for (const step of [.01,1,100]) {
      const better={...input,score:Math.min(100,input.score+step)};
      if (input.jointFloor) better.raw=better.score;
      assert.ok(project([...remaining,better])>=before-1e-8,label+" penalized a better result");
      boosts++;
    }
  }
}
const boardIds = ranking.boardModels.map(m => m.boardConfig?.id || m.id);
if (args.length > 1 || (args.length && ![...boardIds, ...ranking.models.map(m => m.id)].includes(args[0]))) {
  console.error("Usage: node audit-scores.cjs [model-or-configuration-id]\nBoard IDs:", boardIds.join(", "));
  process.exit(2);
}
for (const basis of ["mixed", "measured"]) for (const policy of ["latest", "mean"]) {
  const rows = ranking.atlasBoard(basis, policy);
  auditCollapsedBoard(rows);
  rows.forEach(checkMonotonicity);
  assert.deepEqual(new Set(rows.map(row => row.id)), new Set(boardIds));
  assert.equal(rows.length, boardIds.length);
  const all = new Map(rows.map(r => [r.id,r]));
  for (const row of rows) auditRow(row, basis, policy, all);
  auditRanks(rows.filter(row => row.tier === "composite"));
  const eligible = new Map(rows.filter(row => row.rank).map(row => [row.id, row]));
  for (const credit of [directCreditBudget, 10, 15]) {
    const projected = ranking.atlasCreditSensitivity(credit, basis, policy);
    assert.equal(projected.filter(p=>p.rank).length, eligible.size);
    assert.equal(projected.length, rows.filter(r=>Number.isFinite(r.score)).length);
    for (const projection of projected) {
      const row = all.get(projection.id);
      assert.equal(Boolean(row.rank),Boolean(projection.rank));
      const performance = (row.measuredPerformance + row.estimatedPerformance) / performanceBudget;
      close(projection.score, (100 - credit) * performance + credit * row.creditAxisCount / axes, row.id);
      if (credit === directCreditBudget) assert.equal(projection.rank, row.rank, row.id);
    }
    auditRanks(projected.filter(p=>p.rank));
  }
  if (args.length) for (const row of rows.filter(row => row.id === args[0] || row.model.id === args[0])) explain(row, basis, policy);
  console.log(`Verified ${rows.length} ${basis}/${policy} board rows.`);
}
console.log("Verified "+omissions+" fixed-input omissions and "+boosts+" upward perturbations across all four views.");
auditEndorsements();
console.log("Verified first direct zero, same-ability repeats, weak measurements, off-grid evidence and identical credit on both boards.");
auditNativeRoutes();
auditAmphionNativeRoutes();
auditExtensionSources();
auditExtensionRepeatedPanels();
auditUnscoredExtensionEvidence();
console.log("Verified audiovisual input modes, source-table columns, seven fixed credit shares, three-judge panels and modality-specific deployments.");
console.log("Verified native route precedence, held-out reports, estimates, conflicting repeats, silence conditions and end-to-end task points.");
auditRepeatPolicies();
auditRepeatRegistry();
console.log("Verified dated Moshi repeats, equal-report means, ties, zeroes, missing endpoints, study duplicates and deployment conflicts.");
auditConfigurations();
auditConfigurationIsolation();
auditPairedVoiceReports();
console.log("Verified configuration registration, isolated ranks, ability credit, source evidence and transfer boundaries.");
auditFdb();
if (args.length) {
  const item = ranking.ranked().find(entry => entry.id === args[0]);
  if (item) {
    const {metricRuns, interrupt, tools, report} = item.panel;
    const rates = ["bc", "side", "bg"].map(key => observed(item.id, metricRuns[key], key));
    console.log(`FDB three-part score: (${interrupt} + (${rates.join(" + ")}) / 3 + ${tools}) / 3 ≈ ${fmt(item.score)} · ${report} · rank ${item.rank}`);
  } else {
    console.log("FDB three-part score: —");
  }
}
console.log(`Verified FDB report panels and ranks for snapshot ${data.revision}.`);
