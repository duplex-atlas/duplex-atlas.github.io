"use strict";

// Read-only screening. A shared family or an in-range value never authorizes a transfer.
const assert = require("node:assert/strict");
const path = require("node:path");
// The same skill can run from the checkout or an installed copy.
const fs = require("node:fs");
const bundled = path.resolve(__dirname, "../../../..");
const root = [bundled, process.cwd()].find(dir => ["atlas-data.js", "atlas-ranking.js", "atlas-transfer.js"].every(f => fs.existsSync(path.join(dir, f))));
assert.ok(root, "Run this audit from the Duplex Atlas repository root.");
const {performanceRoutes, sortedGroups, status} = require(path.join(root, ".agents/skills/duplex-atlas-scoring/scripts/audit-coverage.cjs"));
const data = globalThis.DUPLEX_ATLAS;
const registry = atlasTransferProtocol(data);
const runs = new Map(data.runs.map(run => [run.id, run]));
const unique = xs => [...new Set(xs.filter(Boolean))];

// Compare source panels with each other and target panels with each other.
// A source and its target usually have different elicitation conditions.
function cohort(run, id) {
  const row = run.rows.find(r => r.model === id);
  assert.ok(row, "missing model in cohort " + run.id + "/" + id);
  const tag = [row.cohort || null, [...(row.languages || run.languages || [])].sort(),
    [...(row.inputModalities || run.inputModalities || [])].sort()];
  return JSON.stringify(tag);
}

function splitCohorts(left, right, overlap) {
  const a = runs.get(left), b = runs.get(right);
  const groups = new Map();
  for (const item of overlap) {
    const source = cohort(a, item.model), target = cohort(b, item.model);
    const key = JSON.stringify([source,target]);
    if (!groups.has(key)) groups.set(key, {source:JSON.parse(source), target:JSON.parse(target), rows:[]});
    groups.get(key).rows.push(item);
  }
  return [...groups.values()].map(group => ({...group,
    lineages:unique(group.rows.filter(i => !i.conflicts.length).map(i => i.lineage)).length}));
}

const configKeys = ["revision", "endpoint", "backend", "precision", "quantization", "weightFormat", "quantizationScope"];
function compareSetup(id, a, b) {
  const setup = endpoint => atlasConditions.configFor(runs.get(endpoint.run), id, endpoint.metric) || {};
  const x = setup(a), y = setup(b);
  return {model:id, lineage:registry.lineage(id),
    conflicts:configKeys.filter(k => x[k] && y[k] && x[k] !== y[k]),
    incomplete:configKeys.filter(k => !x[k] || !y[k])};
}

// Only rates and explicitly reviewed 0–100 endpoints share the numeric
// screen. This does not make their behavior, sample or judge equivalent.
function screenRate(id) {
  if (["stopBA","startBA"].includes(id) || data.metrics[id]?.aggregate) return false;
  return data.metrics[id]?.unit === "%" || ["amphVbSd","sophonBbaReported","rnHeard"].includes(id);
}

function decisions() {
  const codes=new Map(),reasons={};
  for (const {code,pairs,reason} of require(path.join(root, "research/overlap-adjudications.json"))){
    assert.ok(!Object.hasOwn(reasons,code) && reason?.trim(),"a review requires a unique code and reason");
    reasons[code]=reason;
    for(const pattern of pairs){
      const [a,b]=pattern.split("/").map(side=>{const [id,metrics]=side.split(":");return metrics.split(",").map(m=>id+":"+m);});
      for(const left of a)for(const right of b){
        assert.ok(!codes.has(left+"/"+right),"duplicate adjudication");
        codes.set(left+"/"+right,code);
      }
    }
  }
  return {codes, reasons};
}

function gapReview(engine, {model, configurations=false, repeat=engine.defaultRepeats, basis="mixed"} = {}) {
  const {codes, reasons} = decisions();
  const routes = performanceRoutes(engine);
  const board=engine.atlasBoard(basis, repeat);
  const awaiting=groupAtlasVariants(board,board,"awaiting");
  const groups=sortedGroups(board);
  const verification=groupAtlasVariants(board,board,"verification");
  // Held releases need rechecking when the next independent result arrives.
  // Keep their evidence visible to the reviewer without adding training pairs.
  if(configurations || model)groups.push(...awaiting,...verification);
  const rows = groups.flatMap(g => g.members);
  const registryRows = new Map();
  for (const row of rows) {
    if(row.tier==="verification")continue;
    if (!registryRows.has(row.model.id)) registryRows.set(row.model.id, []);
    const observations = new Set(engine.boardScoreAxes.flatMap(axis => row.abilities[axis].measuredEvidence
      .filter(e => e.runId && registry.providerPeers(e.runId,row.model.id,e.metricId)?.length!==0)
      .map(e => e.runId + "/" + e.metricId)));
    registryRows.get(row.model.id).push(observations);
  }
  const targets = [];
  for (const [route, t] of routes) {
    const [family, metric] = route.split("/");
    for (const run of data.runs.filter(r => r.family === family && r.metrics.includes(metric))) {
      targets.push({...t, route, family, metric, run:run.id});
    }
  }

  // Look below the normal four-lineage screen. Count compatible *original*
  // cells in one deployment. Missing setup documentation still needs review.
  function support(row, source, target) {
    const left = runs.get(source.run), right = runs.get(target.run);
    const candidateFamily = registry.lineage(row.model.id);
    const members = [];
    for (const {model:id, citedFromRun} of left.rows) {
      if (citedFromRun || !registryRows.get(id)?.some(s => s.has(source.run+"/"+source.metric) && s.has(target.run+"/"+target.metric))) continue;
      const a = registry.cell(left.id, id, source.metric), b = registry.cell(right.id, id, target.metric);
      if (!a || !b || a.copy || b.copy) continue;
      const match = compareSetup(id, source, target);
      if (!match.lineage || match.conflicts.length) continue;
      members.push({...match, value:a.value});
    }
    if (!members.length) return null;
    const panels = splitCohorts(left.id, right.id, members).map(group => {
      const sourceMatched = JSON.stringify(group.source) === cohort(left, row.model.id);
      const eligible = group.rows.filter(m => sourceMatched && candidateFamily && m.lineage !== candidateFamily);
      const lineages = unique(eligible.map(m => m.lineage));
      const values = eligible.map(m => m.value);
      const range = values.length ? [Math.min(...values), Math.max(...values)] : null;
      const inRange = !!range && source.raw >= range[0] && source.raw <= range[1];
      return {source:group.source, target:group.target, sourceMatched, common:group.rows.map(m => m.model),
        eligible:eligible.map(m => m.model), lineages, range, inRange};
    });
    const from = source.run + ":" + source.metric, to = target.run + ":" + target.metric;
    const decision = codes.get(from + "/" + to);
    return {source:from, raw:source.raw, target:to, behavior:target.behavior, decision:decision || null,
      reason:decision ? reasons[decision] : null,
      rawLineages:unique(members.map(m => m.lineage)).length,
      maxLineages:Math.max(...panels.map(p => p.lineages.length)),
      rangeSupported:panels.some(p => p.lineages.length >= 4 && p.inRange), panels};
  }

  const gaps = [], versionOnly = [];
  let records = 0;
  for (const g of groups) for (const row of configurations ? g.members : [g.leader]) {
    if (model && ![g.id, row.id, row.model.id].includes(model)) continue;
    records++;
    for (const axis of engine.boardScoreAxes) {
      const ability = row.abilities[axis];
      if (status(ability) === "version-only") {
        assert.ok(ability.otherRecords.length && !ability.inputs.length && !ability.measuredEvidence.length);
        versionOnly.push({series:g.id,record:row.id,axis,supportingRecords:ability.otherRecords,
          credit:0,reason:"reference only, no local credit or performance input"});
      }
      if (status(ability) !== "credit-only") continue;
      const overlaps = [], observedTargets = [], skipped = [];
      const candidates = targets.filter(t => t.axis === axis);
      const blocked = new Set();
      for (const t of candidates) {
        const measured = registry.cell(t.run, row.model.id, t.metric);
        if (!measured) continue;
        blocked.add(t.route);
        observedTargets.push({run:t.run, metric:t.metric, raw:measured.value,
          inConfiguration:!row.model.allowedRuns || row.model.allowedRuns.has(t.run), copy:measured.copy});
      }
      for (const e of ability.measuredEvidence) {
        const meta = data.metrics[e.metricId];
        const source = {run:e.runId, metric:e.metricId, raw:e.raw};
        const key = e.runId ? e.runId + ":" + e.metricId : "table:" + e.family;
        if (e.runId && registry.providerPeers(e.runId,row.model.id,e.metricId)?.length===0) {
          skipped.push({key, reason:"provider result lacks an independent match on this dataset and metric"});
          continue;
        }
        if (meta?.directOnly) {
          skipped.push({key, reason:"a reviewed direct-only protocol cannot train a transfer"});
          continue;
        }
        if (meta?.aggregate) {
          skipped.push({key, reason:"a reported mean is not a measured component or transfer anchor"});
          continue;
        }
        if (!e.runId || !screenRate(e.metricId) || !["up","down"].includes(meta.direction)) {
          skipped.push({key, reason:"review native scale separately"});
          continue;
        }
        const eligible = candidates.filter(t => !blocked.has(t.route) && !data.metrics[t.metric].directOnly && screenRate(t.metric)
          && meta.direction === data.metrics[t.metric].direction);
        if (!eligible.length) skipped.push({key, reason:"no unobserved, direction-matched percentage target"});
        else {
          const pairs = eligible.map(t => support(row, source, t)).filter(Boolean);
          if (!pairs.length) skipped.push({key, reason:"no compatible original pair"});
          overlaps.push(...pairs);
        }
      }
      gaps.push({series:g.id, record:row.id, tier:row.tier, rank:g.rank, axis, measurements:ability.measuredEvidence.length,
        maxLineages:Math.max(0, ...overlaps.map(x => x.maxLineages)), rangeSupported:overlaps.some(x => x.rangeSupported),
        observedTargets, skipped, overlaps});
    }
  }
  assert.ok(records, "No matching release. Choose its representative or use --configurations with a record ID.");
  return {revision:data.revision, basis, repeat, records, creditOnly:gaps.length,
    awaiting:awaiting.map(g=>({id:g.id,records:g.members.map(r=>r.id)})),
    verification:verification.map(g=>({id:g.id,records:g.members.map(r=>r.id),
      held:g.members.filter(r=>r.tier==="verification").map(r=>r.id)})),
    versionOnlyCells:versionOnly.length,versionOnly,
    measuredTargetReview:gaps.filter(g => g.observedTargets.length).length,
    fourLineages:gaps.filter(g => g.maxLineages >= 4).length,
    inRange:gaps.filter(g => g.rangeSupported).length,
    note:"Discovery only. Counts are upper bounds per pair of reports, with the candidate lineage removed. Review the event, population, scorer, setup and independent validation. Zero is an observation. No predictions are generated.",
    gaps};
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const options = new Set(["--json", "--configurations", "--mean", "--latest", "--measured"]);
  assert.ok(!(args.includes("--mean") && args.includes("--latest")), "choose one repeat policy");
  const ids = args.filter(a => !options.has(a));
  assert.ok(ids.length <= 1 && !ids[0]?.startsWith("-"),
    "Usage: audit-gaps.cjs [--json] [--configurations] [--measured] [--mean|--latest] [release-or-record-id]");
  const result = gapReview(buildAtlasRanking(data), {model:ids[0], configurations:args.includes("--configurations"),
    basis:args.includes("--measured") ? "measured" : "mixed", repeat:args.includes("--latest") ? "latest" : "mean"});
  if (args.includes("--json")) console.log(JSON.stringify(result, null, 2));
  else {
    const {gaps, ...summary} = result;
    console.log(summary);
    if (ids.length) console.table(gaps.map(g => ({record:g.record, axis:g.axis, readings:g.measurements,
      reviewObserved:g.observedTargets.length, maxLineages:g.maxLineages, inRange:g.rangeSupported})));
  }
}
module.exports = {splitCohorts, compareSetup, gapReview, decisions, screenRate};
