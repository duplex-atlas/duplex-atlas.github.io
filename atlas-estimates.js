"use strict";

globalThis.buildAtlasEstimates = function buildAtlasEstimates(data) {
  // Reverse a printed percentage only if it identifies exactly one integer
  // numerator at the source table's precision.
  function recoverCount(percent, total, digits) {
    if (!Number.isFinite(percent) || percent < 0 || percent > 100) return null;
    const scale = 10 ** digits;
    const printed = Math.round(percent * scale);
    if (printed / scale !== percent) return null;
    let found = null;
    for (let passed = 0; passed <= total; passed++) {
      // Include both tie endpoints. No assumed half-even/half-up convention
      // may turn an ambiguous source percentage into a unique count.
      if (2 * Math.abs(100 * passed * scale - printed * total) > total) continue;
      if (found !== null) return null;
      found = passed;
    }
    return found;
  }

  function formattedRate(value) {
    const rounded = value.toFixed(2);
    return (Number(rounded) === value ? " = " : " ≈ ") + rounded + "%";
  }

  const rows = [];
  const singleCases = 60, multiCases = 80;
  const run = data.runs.find(entry => entry.id === "joi-tools" && entry.citation === "joitools");
  const sourceIds = ["joitools", "joidefs", "joicases"];
  if (run && sourceIds.every(id => data.sources[id]?.url)) {
    // §4.1 gives 140 cases per service, including 80 multi-tool cases.
    // Table 5 reports both exhaustive groups to two decimal places.
    const groups = [{metricId:"joiPassSingle",total:singleCases}, {metricId:"joiPassMulti",total:multiCases}];
    for (const row of run.rows) {
      const components = groups.map(({metricId,total}) => {
        const value = row.values[run.metrics.indexOf(metricId)];
        return {metricId,value,passed:recoverCount(value,total,2),total};
      });
      if (components.some(part => part.passed === null)) continue;
      const passed = components.reduce((n, part) => n + part.passed, 0);
      const total = components.reduce((n, part) => n + part.total, 0);
      const value = 100 * passed / total;
      rows.push({
        id:"joiPassPooled", metricId:"joiPassPooled", ability:"tools", runId:run.id, modelId:row.model,
        kind:"derived", status:"reconstructed", unit:"%", value, passed, total, components, sourceIds,
        label:["Joi-Bench · first-attempt tool success across 140 cases", "Joi-Bench · 140 题首次工具调用通过率"],
        shortLabel:["Joi-Bench · all cases", "Joi-Bench · 全部题目"],
        method:["Recover the number of passes in each group from Table 5 and its case count. Pool the two counts over all 140 cases.",
          "按表 5 的百分比和每组题数还原通过题数，再将两组通过题数相加，除以全部 140 题。"],
        note:["60 single-tool cases and 80 multi-tool cases. Each case passes when every expected tool is called with correct arguments on its first attempt.",
          "含 60 道单工具题、80 道多工具题。每题要求所有预期工具在首次调用时参数均正确。"],
        formula:"(" + components.map(part => part.passed).join(" + ") + ") / " + total + " × 100" + formattedRate(value)
      });
    }
  }

  const difficulty = data.runs.find(entry => entry.id === "f3-difficulty" && entry.citation === "f3diff");
  const overall = data.runs.find(entry => entry.id === "f3-orig" && entry.citation === "f3");
  const fdbSources = ["f3diff", "f3", "f3tiers"];
  const tierIds = ["f3EasyPass", "f3MediumPass", "f3HardPass"];

  function recoverTiers() {
    if (!difficulty || !overall || !fdbSources.every(id => data.sources[id]?.url)) return null;
    const sourceRows = difficulty.rows;
    // Six tested systems appear in both original tables. Each was evaluated
    // on the same 100 recordings, with one strict binary result per scenario.
    if (sourceRows.length !== 6 || new Set(sourceRows.map(r => r.model)).size !== 6 ||
        overall.rows.length !== 6) return null;
    const totals = sourceRows.map(row => {
      const entry = overall.rows.find(item => item.model === row.model);
      return recoverCount(entry?.values[overall.metrics.indexOf("pass")], 100, 1);
    });
    if (totals.some(passed => passed === null)) return null;

    // Enumerate positive tier sizes consistent with every printed cell;
    // Table 4 prints proportions to three decimals (percentages to one).
    const candidates = tierIds.map(metricId => {
      const position = difficulty.metrics.indexOf(metricId);
      const valid = [];
      for (let total = 1; total <= 98; total++) {
        const counts = sourceRows.map(row => recoverCount(row.values[position], total, 1));
        if (counts.every(passed => passed !== null)) valid.push({metricId, total, counts});
      }
      return valid;
    });
    let solution = null;
    for (const easy of candidates[0]) {
      for (const medium of candidates[1]) {
        const hard = candidates[2].find(tier => tier.total === 100 - easy.total - medium.total);
        if (!hard || totals.some((n, i) => n !== easy.counts[i] + medium.counts[i] + hard.counts[i])) continue;
        if (solution) return null;
        solution = [easy, medium, hard];
      }
    }
    return solution;
  }

  const tiers = recoverTiers();
  if (tiers) {
    for (const [index, row] of difficulty.rows.entries()) {
      const access = data.models[row.model]?.access;
      if (!access || access === "Research baseline" || access === "研究基线") continue;
      const [easy, medium, hard] = tiers.map(tier => ({
        metricId:tier.metricId, passed:tier.counts[index], total:tier.total,
        value:row.values[difficulty.metrics.indexOf(tier.metricId)]
      }));
      const passed = medium.passed + hard.passed;
      const total = medium.total + hard.total;
      const value = 100 * passed / total;
      const base = {modelId:row.model, ability:"tools", runId:difficulty.id, unit:"%"};
      const multiStep = {
        ...base, id:"f3MultiStepPass", metricId:"f3MultiStepPass", kind:"derived", status:"reconstructed",
        label:["FDB v3 · strict pass on multi-step tasks", "FDB v3 · 多步工具任务严格通过率"],
        shortLabel:["FDB v3 · multi-step", "FDB v3 · 多步题"],
        method:["Pool the medium and hard cases. Their sizes and pass counts are the unique integer solution to all difficulty rates and all six overall results on the same 100 recordings.",
          "合并中等题与难题。以相同的 100 条录音为总数，各难度原始通过率和六套系统的总通过数共同确定唯一一组整数题数。"],
        note:["Medium tasks have two steps with moderate ambiguity. Hard tasks have multiple steps and conflicting constraints.",
          "中等题包含两个步骤和一定歧义，难题包含多个步骤和冲突约束。"],
        value, passed, total, components:[medium,hard], sourceIds:fdbSources,
        formula:"(" + medium.passed + " + " + hard.passed + ") / (" + medium.total + " + " + hard.total + ") × 100" + formattedRate(value)
      };
      rows.push(multiStep);
      if (!data.sources.joicases?.url) continue;
      const targetTotal = singleCases + multiCases;
      const weighted = 100 * (singleCases * easy.passed / easy.total + multiCases * passed / total) / targetTotal;
      rows.push({
        ...base, id:"f3JoiMix", metricId:"f3JoiMix", kind:"reweighted", status:"standardized",
        label:["FDB v3 · strict pass weighted by Joi’s task proportions", "FDB v3 · 按 Joi 题型比例重加权的严格通过率"],
        shortLabel:["FDB v3 · Joi task mix", "FDB v3 · Joi 题型配比"],
        method:["Apply the proportions of single- and multi-tool Joi cases to FDB single-step and multi-step pass rates. Keep the original FDB mix of medium and hard cases within the multi-step group.",
          "将 Joi 单工具题和多工具题各自的占比用于 FDB 的单步题与多步题。多步组内沿用 FDB 的中等题与难题原始比例。"],
        note:["This scenario changes the weight of FDB tasks. The questions, grading and observed outcomes all come from FDB. A multi-step task can have different demands from a Joi multi-tool case.",
          "此情景只调整 FDB 两类题的权重。题目、评分规则和实际通过情况均来自 FDB。FDB 多步任务与 Joi 多工具题的要求可能不同。"],
        value:weighted, sourceIds:[...fdbSources, "joicases"],
        components:[{...easy,targetWeight:singleCases/targetTotal},
          {metricId:multiStep.metricId,passed,total,value,targetWeight:multiCases/targetTotal}],
        formula:"(" + singleCases + "/" + targetTotal + " × " + easy.passed + "/" + easy.total + " + " +
          multiCases + "/" + targetTotal + " × " + passed + "/" + total + ") × 100" + formattedRate(weighted)
      });
    }
  }
  const transfers = data.transferSpecs?.length ? globalThis.buildAtlasTransfers(data) : {rows:[],diagnostics:[]};
  rows.push(...transfers.rows);
  const byModel = new Map();
  for (const row of rows) {
    if (!byModel.has(row.modelId)) byModel.set(row.modelId, []);
    byModel.get(row.modelId).push(row);
  }
  // The strict-tool score uses only the original FDB case mix.
  const fdbSingleStepShare = tiers
    ? tiers[0].total / tiers.reduce((total, tier) => total + tier.total, 0)
    : null;
  return {rows,byModel,fdbSingleStepShare,transferDiagnostics:transfers.diagnostics};
};
