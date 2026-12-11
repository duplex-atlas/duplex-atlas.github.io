"use strict";

// Presentation groups for measured variants of one release. Start from an
// actual board model, so catalog-only sizes and absent settings create no rows.
globalThis.atlasVariantFor = (() => {
  // The four AmphionLive 1.0 checkpoint cards are attached to the model profiles.
  const amphionSizes = new Map([
    ["amphionLive06b", 0.6], ["amphionLive17b", 1.7],
    ["amphionLive4b", 4], ["amphionLive9b", 9]
  ]);
  // These suffixes identify independently scored deployments within a release.
  // Only the same published experiment can fold these configuration rows together.
  const amphionExperiments = new Map([
    ["qa-delegate", "amphion-spoken-qa-delegate"],
    ["amph-tau-both", "amphion-tau-both-tools"],
    ["amph-spoken-report", "amphion-spoken-delegation"]
  ]);
  const gemini38Experiments = new Map([
    ["ck-turn", "cekura-turn-primary-clean"], ["speko-tasks", "speko-task-calls"]
  ]);

  // The FDB repository identifies gemini-3.1-flash-live-preview for both
  // explicit settings. The general Atlas row retains its own pooled evidence.
  const gemini31Settings = new Map([
    ["gem31", ["Atlas aggregate · level unspecified", "原榜汇总 · 档位未标明"]],
    ["gem31Min", ["Minimal thinking", "最低思考档"]],
    ["gem31High", ["High thinking", "高思考档"]]
  ]);

  function group(model, id, name, experiments) {
    const config = model.boardConfig;
    if (!config) return {id, name, nameZh:name};
    for (const [suffix, runId] of experiments) {
      if (config.id === model.id + "-" + suffix && config.runIds.length === 1 && config.runIds[0] === runId) {
        return {id:id + "-" + suffix, name:name + " · " + config.label,
          nameZh:name + " · " + (config.labelZh || config.label)};
      }
    }
    return null;
  }

  return function atlasVariantFor(model) {
    if (amphionSizes.has(model.id)) {
      const family = group(model, "amphion-live-1-0", "AmphionLive-1.0", amphionExperiments);
      const billions = amphionSizes.get(model.id);
      return family && {...family, size:billions + "B"};
    }
    if (gemini31Settings.has(model.id) && !model.boardConfig) {
      const [thinking, thinkingZh] = gemini31Settings.get(model.id);
      return {id:"gemini-3-1-flash-live-preview", name:"Gemini 3.1 Flash Live Preview", thinking, thinkingZh};
    }
    if (model.id === "gem38" || model.id === "gem38Extended") {
      const family = group(model, "gemini-3-8-live", "Gemini 3.8 Live", gemini38Experiments);
      if (!family) return null;
      if (model.id === "gem38Extended") return {...family, thinking:"Extended thinking", thinkingZh:"扩展思考"};
      // CK-Turn explicitly records default thinking. Speko only names the endpoint.
      return model.boardConfig?.runIds.includes("cekura-turn-primary-clean")
        ? {...family, thinking:"Default thinking", thinkingZh:"默认思考"}
        : {...family, thinking:"Standard endpoint", thinkingZh:"标准端点"};
    }
    return null;
  };
})();

// The caller supplies the visible rows in the active column order. Each summary
// keeps one real configuration's complete row, including its global rank.
globalThis.groupAtlasVariants = function groupAtlasVariants(allRows, visibleSortedRows) {
  const globalOrder = new Map(Array.from(allRows, (row, index) => [row.id, index]));
  const groups = new Map();
  const eligible = visibleSortedRows.filter(row =>
    globalOrder.has(row.id) && Number.isInteger(row.rank) && row.rank > 0 && Number.isFinite(row.score));
  for (const row of eligible) {
    const variant = globalThis.atlasVariantFor(row.model);
    const id = variant ? "variant:" + variant.id : "row:" + row.id;
    if (!groups.has(id)) {
      groups.set(id, {id, name:variant?.name || row.model.name, nameZh:variant?.nameZh,
        representative:row, members:[], kinds:[], rank:row.rank});
    }
    const group = groups.get(id);
    group.members.push(row);
    const best = group.representative;
    if (row.score > best.score ||
        (row.score === best.score && globalOrder.get(row.id) < globalOrder.get(best.id))) {
      group.representative = row;
      group.rank = row.rank;
    }
  }

  const summaries = new Map();
  for (const group of groups.values()) {
    if (group.members.length > 1) {
      const variants = group.members.map(row => globalThis.atlasVariantFor(row.model));
      group.kinds = ["size", "thinking"].filter(key => new Set(variants.map(v => v[key])).size > 1);
    }
    summaries.set(group.representative.id, group);
  }
  return eligible.filter(row => summaries.has(row.id)).map(row => summaries.get(row.id));
};
