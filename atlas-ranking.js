"use strict";

// The evidence matrix preserves native measurements. The Atlas index and FDB
// composite below are distinct calculations over those public results.
globalThis.buildAtlasRanking = function buildAtlasRanking(data) {
  const metricGroups = {
    interrupt: ["interrupt", "userN", "yield", "resume", "ibInterruptPass", "ibYield"],
    continuation: ["bc", "side", "bg", "resistN", "falseYield", "ibUserBcPass", "ibDerail",
      "f15BcRespond", "f15BcUncertain", "f15BcUnknown"],
    turn: ["timing", "startBA", "stopBA", "start", "falseStart", "silentP", "silentI", "initN",
      "ibAgentBcPass", "ibFloorTake", "ibPausePass", "ibBargeIn", "ibTurnPass",
      "pauseSynTOR", "pauseCandorTOR", "raonPauseSynTOR", "raonPauseCandorTOR", "smoothTOR", "f3TakeTurn", "f3Early"],
    latency: ["stop", "reply", "jint", "firstAudio", "toolS", "toolM", "annS", "annM",
      "ibOnsetMs", "smoothLatency", "f3CompletionLatency", "f3FirstWord", "f3FirstCall",
      "mptStopP10", "mptStopP50", "mptStopP90", "mptOnsetP10", "mptOnsetP50", "mptOnsetP90"],
    dialogue: ["task", "ground", "cohere", "whisper", "mtEN", "mtZH", "mtWho", "mtNoise", "mtTotal"],
    tools: ["pass", "toolf1", "args", "status", "change", "finish", "omit", "tau",
      "f3EasyPass", "f3MediumPass", "f3HardPass",
      "joiConcurrent", "joiPassSingle", "joiPassMulti", "respQual", "f3Filler"]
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
    {report: "qwen", overlapRunId: "f15-qwen", toolRunId: "f3-qwen"},
    {report: "nemotron", overlapRunId: "f15-nemotron", toolRunId: "f3-nemotron"},
    {report: "openai", toolRunId: "f3-openai"}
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

  // Each column uses the same published endpoint for every model. Other
  // measurements in its topic are available in model.evidence.
  const referenceMeasures = {
    interrupt: {family: "f15", metricId: "interrupt"},
    continuation: {family: "f15", metricId: "bc"},
    turn: {family: "interaction", metricId: "ibTurnPass"},
    latency: {family: "f15", metricId: "stop"},
    dialogue: {family: "interaction", metricId: "ground"},
    tools: {family: "f3", metricId: "pass"}
  };
  // A stop time in seconds has no validated cross-report percentage scale.
  // Its native value can still be ranked inside a verified timing group.
  const scoreAxes = capabilities.filter(key => key !== "latency");

  function atlasAbility(model, ability) {
    const {family, metricId} = referenceMeasures[ability];
    const readings = model.evidence[ability].filter(item =>
      item.metricId === metricId && runs.get(item.runId).family === family);
    // Keep independent repeats in their own tables unless a common scale and
    // a matching system configuration have been established for aggregation.
    if (scoreAxes.includes(ability) && readings.length === 1) {
      const {value: score, runId} = readings[0];
      if (score >= 0 && score <= 100) {
        const report = {runId, score, metrics: [{metricId, raw: score}]};
        const run = runs.get(runId);
        const rowConfig = run.rows.find(row => row.model === model.id).inferenceConfig;
        const registered = rowConfig?.sourceIds?.length && rowConfig.sourceIds.every(id => data.sources[id]?.url);
        const backend = globalThis.atlasConditions
          ? globalThis.atlasConditions.configFor(run, model.id, metricId)?.backend
          : registered ? rowConfig.backend : null;
        return {status: "derived", score, backend, families: [{family, score, runs: [report]}]};
      }
    }
    return {status: model.evidence[ability].length ? "raw-only" : "unmeasured", score: null, families: []};
  }

  for (const model of entries) {
    const abilities = Object.fromEntries(capabilities.map(key => [key, atlasAbility(model, key)]));
    const derived = Object.values(abilities).filter(ability => ability.score !== null);
    const coverage = derived.length;
    const families = [...new Set(derived.flatMap(ability => ability.families.map(item => item.family)))];
    const backends = new Set(derived.map(ability => ability.backend).filter(Boolean));
    const configurationConflict = backends.size > 1;
    const eligible = model.access !== "baseline" && coverage >= 3 && families.length >= 2 && !configurationConflict;
    const sum = derived.reduce((sum, ability) => sum + ability.score, 0);
    const total = scoreAxes.length;
    // These endpoints show the mathematical effect of untested abilities. They
    // are not model estimates or statistical confidence limits.
    const range = coverage && !configurationConflict ? [sum / total, (sum + (total - coverage) * 100) / total] : null;
    model.atlas = {abilities, coverage, families, eligible, configurationConflict, overall: eligible ? sum / coverage : null, range, rank: null};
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

  function measuresFor(axis) {
    if (!referenceMeasures[axis]) return [];
    const reference = referenceMeasures[axis];
    const measures = new Map([[reference.family + "/" + reference.metricId, reference]]);
    for (const run of data.runs) {
      for (const metricId of run.metrics) {
        if (capabilityFor.get(metricId) === axis) measures.set(run.family + "/" + metricId, {family:run.family, metricId});
      }
    }
    return [...measures.values()];
  }

  function referenceRuns(axis, measure = referenceMeasures[axis]) {
    return measure ? data.runs.filter(run => run.family === measure.family && run.metrics.includes(measure.metricId)) : [];
  }

  function referenceGroups(axis, run, metricId = referenceMeasures[axis].metricId) {
    const position = run.metrics.indexOf(metricId);
    const entries = run.rows.filter(row => modelsById.get(row.model).access !== "baseline" && Number.isFinite(row.values[position]))
      .map(row => ({model:modelsById.get(row.model), value:row.values[position], rank:null}));
    const conditions = globalThis.atlasConditions;
    const peers = new Map(entries.map(({model}) => [model.id, [model.id]]));
    for (let i = 0; i < entries.length; i++) {
      for (const second of entries.slice(i + 1)) {
        const a = entries[i].model.id, b = second.model.id;
        if (axis === "latency") {
          const group = conditions?.timingGroup(run, a, metricId);
          if (!group || group !== conditions.timingGroup(run, b, metricId)) continue;
        }
        if (conditions?.compare(run, metricId, a, b).status !== "matched") continue;
        peers.get(a).push(b);
        peers.get(b).push(a);
      }
    }
    // Identical peer sets guarantee every member has a verified direct match
    // to every other member. Never infer A–C comparability via a shared B.
    const groups = new Map();
    for (const entry of entries) {
      const signature = peers.get(entry.model.id).sort().join("|");
      if (!groups.has(signature)) groups.set(signature, []);
      groups.get(signature).push(entry);
    }
    const rankedGroups = [...groups.values()].filter(group => group.length > 1);
    for (const group of rankedGroups) {
      const direction = data.metrics[metricId].direction === "down" ? 1 : -1;
      group.sort((a, b) => direction * (a.value - b.value));
      group.forEach((entry, i) => {
        entry.rank = i && entry.value === group[i-1].value ? group[i-1].rank : i+1;
      });
    }
    return {rankedGroups, unranked:entries.filter(entry => entry.rank === null)};
  }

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

  return {models, baselines, capabilities, scoreAxes, referenceMeasures, measuresFor, referenceRuns, referenceGroups, reports: suites.map(suite => suite.report), ranked,
    atlasRanked: () => atlasResults.slice()};
};
