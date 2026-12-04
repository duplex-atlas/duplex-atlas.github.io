"use strict";

// The evidence matrix preserves native measurements. The Atlas index and FDB
// composite below are distinct calculations over those public results.
globalThis.buildAtlasRanking = function buildAtlasRanking(data) {
  const metricGroups = {
    interrupt: ["interrupt", "userN", "yield", "resume"],
    continuation: ["bc", "side", "bg", "resistN", "falseYield"],
    turn: ["timing", "startBA", "stopBA", "start", "falseStart", "silentP", "silentI", "initN"],
    latency: ["stop", "reply", "jint", "firstAudio", "toolS", "toolM", "annS", "annM"],
    dialogue: ["task", "ground", "cohere", "whisper", "mtEN", "mtZH", "mtWho", "mtNoise", "mtTotal"],
    tools: ["pass", "toolf1", "args", "status", "change", "finish", "omit", "tau"]
  };
  const capabilities = Object.keys(metricGroups);
  const capabilityFor = new Map();
  for (const [capability, metrics] of Object.entries(metricGroups)) {
    for (const metric of metrics) capabilityFor.set(metric, capability);
  }

  // The groups explicitly identify the matched experiments in this data release.
  // Another evaluation of either protocol must not silently enter a model's panel.
  const suites = [
    {report: "orig", overlapRunId: "f15-orig", toolRunId: "f3-orig"},
    {report: "venus", overlapRunId: "f15-venus", toolRunId: "f3-venus"},
    {report: "qwen", overlapRunId: "f15-qwen", toolRunId: "f3-qwen"}
  ];
  const accessTypes = {
    "Open weights": "open", "开放权重": "open",
    "Hosted API": "hosted", "托管 API": "hosted",
    "Research baseline": "baseline", "研究基线": "baseline"
  };
  const modelsById = new Map();
  for (const [id, profile] of Object.entries(data.models)) {
    modelsById.set(id, {
      id, profile, name: profile.name, access: accessTypes[profile.access] || "unknown",
      evidence: Object.fromEntries(capabilities.map(key => [key, []])),
      auxiliary: [], coverage: 0, fdb: null, panels: []
    });
  }

  const runs = new Map();
  for (const run of data.runs) {
    runs.set(run.id, run);
    for (const row of run.rows) {
      const model = modelsById.get(row.model);
      run.metrics.forEach((metricId, index) => {
        const value = row.values[index];
        if (!Number.isFinite(value)) return;
        const entries = model.evidence[capabilityFor.get(metricId)] || model.auxiliary;
        entries.push({runId: run.id, metricId, value});
      });
    }
  }

  function valueFor(run, row, metric) {
    if (!row) return null;
    const value = row.values[run.metrics.indexOf(metric)];
    return Number.isFinite(value) ? value : null;
  }

  for (const model of modelsById.values()) {
    model.coverage = capabilities.filter(key => model.evidence[key].length > 0).length;
    for (const suite of suites) {
      const overlapRun = runs.get(suite.overlapRunId);
      const toolRun = runs.get(suite.toolRunId);
      const overlapRow = overlapRun?.rows.find(row => row.model === model.id);
      const toolRow = toolRun?.rows.find(row => row.model === model.id);
      if (!overlapRow && !toolRow) continue;
      const interrupt = valueFor(overlapRun, overlapRow, "interrupt");
      const continuationRates = ["bc", "side", "bg"].map(key => valueFor(overlapRun, overlapRow, key));
      const continuation = continuationRates.every(Number.isFinite)
        ? continuationRates.reduce((sum, value) => sum + value, 0) / 3 : null;
      const tools = valueFor(toolRun, toolRow, "pass");
      const sameCohort = (overlapRow?.cohort || "") === (toolRow?.cohort || "");
      const overall = Number.isFinite(interrupt) && Number.isFinite(continuation) && Number.isFinite(tools) && sameCohort
        ? (interrupt + continuation + tools) / 3 : null;
      model.panels.push({...suite, interrupt, continuation, tools, overall});
    }
    const complete = model.panels.filter(panel => panel.overall !== null);
    // A future repeat measurement can be ranked within its report. Do not choose
    // the best of multiple complete panels for the cross-report ranking.
    if (complete.length === 1) model.fdb = complete[0];
    else if (model.panels.length === 1) model.fdb = model.panels[0];
  }

  const entries = Array.from(modelsById.values());
  const models = entries.filter(model => model.access !== "baseline");
  const baselines = entries.filter(model => model.access === "baseline");

  // One complete entry per run and ability. An aggregate and its component
  // measures never count as separate votes in the same ability.
  const atlasMeasures = {
    f15: {interrupt: ["interrupt"], continuation: ["bc", "side", "bg"], latency: ["stop", "reply"]},
    f3: {tools: ["pass"]},
    act: {interrupt: ["userN"], continuation: ["resistN"], turn: ["silentP", "silentI", "initN"]},
    joi: {interrupt: ["resume"], latency: ["jint"], tools: ["change", "finish"]},
    interaction: {turn: ["timing"], dialogue: ["task", "ground", "cohere"]},
    multi: {interrupt: ["yield"], continuation: ["falseYield"], turn: ["startBA"]},
    mtalk: {dialogue: ["mtTotal"]}
  };
  const mean = values => values.reduce((sum, value) => sum + value, 0) / values.length;

  function atlasInput(run, row, metricId, ability) {
    const raw = valueFor(run, row, metricId);
    if (raw === null || raw < 0) return null;
    const cohort = row.cohort || "";
    const input = {metricId, raw, converted: raw, median: null, peerCount: null, cohort};
    if (ability !== "latency") {
      if (raw > 100) return null;
      if (metricId === "falseYield") input.converted = 100 - raw;
      return input;
    }
    // A reference time belongs to one endpoint, report and clock. Never pool
    // first audio, stopping, replying or a second clock into the reference.
    const times = run.rows
      .filter(peer => (peer.cohort || "") === cohort && modelsById.get(peer.model).access !== "baseline")
      .map(peer => valueFor(run, peer, metricId))
      .filter(time => Number.isFinite(time) && time >= 0)
      .sort((a, b) => a - b);
    if (times.length < 2) return null;
    const middle = Math.floor(times.length / 2);
    const median = times.length % 2 ? times[middle] : (times[middle - 1] + times[middle]) / 2;
    if (median <= 0) return null;
    return {...input, converted: 100 * median / (median + raw), median, peerCount: times.length};
  }

  function atlasAbility(model, ability) {
    const byFamily = new Map();
    for (const run of data.runs) {
      const metricIds = atlasMeasures[run.family]?.[ability];
      if (!metricIds) continue;
      const row = run.rows.find(row => row.model === model.id);
      if (!row) continue;
      const metrics = metricIds.map(id => atlasInput(run, row, id, ability));
      if (metrics.some(metric => metric === null)) continue;
      if (!byFamily.has(run.family)) byFamily.set(run.family, []);
      byFamily.get(run.family).push({runId: run.id, score: mean(metrics.map(metric => metric.converted)), metrics});
    }
    const families = Array.from(byFamily, ([family, runs]) => ({
      family, runs, score: mean(runs.map(run => run.score))
    }));
    if (families.length) {
      return {status: "derived", score: mean(families.map(family => family.score)), families};
    }
    return {status: model.evidence[ability].length ? "raw-only" : "unmeasured", score: null, families};
  }

  for (const model of entries) {
    const abilities = Object.fromEntries(capabilities.map(key => [key, atlasAbility(model, key)]));
    const derived = Object.values(abilities).filter(ability => ability.score !== null);
    const coverage = derived.length;
    const families = [...new Set(derived.flatMap(ability => ability.families.map(item => item.family)))];
    const eligible = model.access !== "baseline" && coverage >= 3 && families.length >= 2;
    const sum = derived.reduce((sum, ability) => sum + ability.score, 0);
    const total = capabilities.length;
    // These endpoints show the mathematical effect of untested abilities. They
    // are not model estimates or statistical confidence limits.
    const range = coverage ? [sum / total, (sum + (total - coverage) * 100) / total] : null;
    model.atlas = {abilities, coverage, families, eligible, overall: eligible ? sum / coverage : null, range, rank: null};
  }

  function assignRanks(results) {
    results.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
    let previous, rank;
    results.forEach((item, index) => {
      const displayed = item.score.toFixed(1);
      if (displayed !== previous) rank = index + 1;
      item.rank = rank;
      previous = displayed;
    });
    return results;
  }

  const atlasResults = assignRanks(models.filter(model => model.atlas.eligible)
    .map(model => ({id: model.id, model, score: model.atlas.overall, rank: null})));
  for (const item of atlasResults) item.model.atlas.rank = item.rank;

  function ranked(metric = "overall", report = null) {
    if (!["overall", "interrupt", "continuation", "tools"].includes(metric)) return [];
    const results = [];
    for (const model of models) {
      const panel = report ? model.panels.find(item => item.report === report) : model.fdb;
      if (Number.isFinite(panel?.overall)) {
        results.push({id: model.id, model, panel, score: panel[metric], rank: null});
      }
    }
    return assignRanks(results);
  }

  return {models, baselines, capabilities, reports: suites.map(suite => suite.report), ranked,
    atlasRanked: () => atlasResults.slice()};
};
