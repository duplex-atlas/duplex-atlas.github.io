"use strict";

// boardConfig scopes measurements to the deployment tested by a report.
// Its model.id identifies the model in every such configuration. The entries
// below cover publicly documented variants that also have separate model IDs.
globalThis.atlasVariantFor = (() => {
  const profiles = new Map();
  function register(id, name, variants) {
    for (const [modelId, fields] of Object.entries(variants)) {
      profiles.set(modelId, {id, name, ...fields});
    }
  }

  register("amphion-live-1-0", "AmphionLive-1.0", {
    amphionLive06b:{size:"0.6B"}, amphionLive17b:{size:"1.7B"},
    amphionLive4b:{size:"4B"}, amphionLive9b:{size:"9B"}
  });
  register("gemini-3-1-flash-live-preview", "Gemini 3.1 Flash Live Preview", {
    gem31:{thinking:"Atlas aggregate · level unspecified", thinkingZh:"原榜汇总 · 档位未标明"},
    gem31Min:{thinking:"Minimal thinking", thinkingZh:"最低思考档"},
    gem31High:{thinking:"High thinking", thinkingZh:"高思考档"}
  });
  register("gemini-3-8-live", "Gemini 3.8 Live", {
    gem38:{thinking:"Standard endpoint", thinkingZh:"标准端点"},
    gem38Extended:{thinking:"Extended thinking", thinkingZh:"扩展思考"}
  });

  // Table 1 varies streaming chunk duration within each D2 backbone.
  // https://arxiv.org/html/2610.17124v1#S4.T1
  const chunk = ms => ({condition:ms + " ms chunk", conditionZh:ms + " 毫秒分块"});
  register("qwen3-omni-d2", "Qwen3-Omni-D2", {
    d2Q80:chunk(80), d2Q160:chunk(160), d2Q320:chunk(320), d2Q640:chunk(640), d2Q1040:chunk(1040)
  });
  register("llama-omni-2-d2", "LLaMA-Omni 2-D2", {
    d2L100:chunk(100), d2L200:chunk(200), d2L400:chunk(400), d2L800:chunk(800)
  });

  // The model profiles retain the underlying AV-DuplexBench / DuplexWorld,
  // FDB / Speko, and BayLing / InteractionBench source tables respectively.
  register("duplexomni", "DuplexOmni", {
    avDuplexOmni:{condition:"AV-DuplexBench · default system", conditionZh:"AV-DuplexBench · 默认系统"},
    duplexOmniSystem:{condition:"DuplexWorld · GPT-6 Astra (medium)", conditionZh:"DuplexWorld · GPT-6 Astra（中推理档）"}
  });
  register("gpt-realtime-unsuffixed", "GPT-Realtime", {
    rtSpeko:{condition:"Speko · undated endpoint", conditionZh:"Speko · 端点快照未披露"},
    rtFdb2025:{condition:"FDB v1 · snapshot unspecified", conditionZh:"FDB v1 · 快照未披露"},
    rtFdbV2:{condition:"FDB v2 · snapshot unspecified", conditionZh:"FDB v2 · 快照未披露"}
  });
  register("moshika", "Moshika", {
    moska:{condition:"InteractionBench · a49141e", conditionZh:"InteractionBench · a49141e"},
    moshikaBayling:{condition:"BayLing · revision unspecified", conditionZh:"BayLing · 权重修订未披露"}
  });

  // Release-level presentation only. Distinct weights retain their own observations.
  register("sophon-realtime-flash", "Sophon-Realtime Flash", {
    sophon4Flash:{size:"4B"}, sophon32Flash:{size:"32B"}
  });
  register("kyutai-moshi", "Kyutai Moshi", {
    moska:{condition:"Moshika · a49141e"}, mosko:{condition:"Moshiko · 7B"},
    moshikaBayling:{condition:"Moshika · revision unspecified",conditionZh:"Moshika · 修订未披露"}
  });
  register("realtime-venus", "Realtime-Venus", {
    va:{condition:"Audio"}, vo:{condition:"Omni"}
  });

  return function atlasVariantFor(model) {
    const variant = profiles.get(model.id);
    if (["gem31", "gem38"].includes(model.id) && model.boardConfig?.runIds.includes("cekura-turn-primary-clean")) {
      return {...variant, thinking:"Default thinking", thinkingZh:"默认思考"};
    }
    if (model.id === "gem31" && model.boardConfig) {
      return {...variant, thinking:"Level unspecified", thinkingZh:"档位未披露"};
    }
    return variant || {id:model.id, name:model.name};
  };
})();

// Membership is explicit so a new source label cannot silently create a release.
const atlasReleaseIds = new Set((
  "fActor qwen30PlusMoss qwen30FlashMoss qAudio4Preview synthExpressLive fishLive3 mossLive avDuplexOmni avSeed10 " +
  "amphionLive9b amphionLive4b amphionLive17b amphionLive06b seedDuplex30 gander qAudio31Plus sophon29v2 " +
  "elevenRtMax elevenRtMini rt21mini higgsRt nova2sonic opalCk rtMiniSpeko rtSpeko sophon4Tag sophon4Flash sophon4E2E " +
  "gptlive11 vita15 duplexCascade nem3Api moshikaRl personaRl jMoshi jpMoshi miniOmni2 voilaAutonomous flmAudio " +
  "q35FlashRealtime rightNowV0 sophon32Flash haru4 bayling moshikaBayling gem31Min gem31High rtFdb2025 moshiRag "+
  "rtFdbV2 lychee awaken lfm3fd raonChat gem4 q38 gptlive qaudio mini nem11 vo va moska mosko pers freeze duo "+
  "step gem20 gem25 gem31 grokThink2 gem38Extended avaZero phonic1 phonic11 gem38 gpt4o rt15 rt2 rt21 sonic grok3 ultra qao30 seed"
).split(" "));
const atlasResearchIds = {
  unidentified:new Set("seedOpenMoss azureCk vuns mos grok q35".split(" ")),
  wrapper:new Set("xLiveBase xLiveDual duplexOmniSystem avQwenCascade avJoyVl avMini26 avAura funAudioChat8b q3".split(" ")),
  sweep:new Set("d2Q80 d2Q160 d2Q320 d2Q640 d2Q1040 d2L100 d2L200 d2L400 d2L800".split(" "))
};
globalThis.atlasRecordTrack = model => {
  if (["baseline","Research baseline","研究基线"].includes(model.access)) return "baseline";
  for (const [track,ids] of Object.entries(atlasResearchIds)) if (ids.has(model.id)) return track;
  if (!atlasReleaseIds.has(model.id)) return "pending";
  if (model.boardConfig) {
    if (!model.boardConfig.runIds.length || !["release","condition"].includes(model.boardConfig.displayTrack)) return "pending";
    if (model.boardConfig.displayTrack === "condition") return "condition";
  }
  return "release";
};

// Rank each published model identity once across the full board. The filtered
// table selects its best *visible* configuration while retaining that model
// rank. Both the global leader and the visible representative are actual rows.
globalThis.groupAtlasVariants = function groupAtlasVariants(allRows, visibleSortedRows) {
  const byRow = new Map();
  const models = new Map();
  const byScore = (a, b) => b.score - a.score || a.id.localeCompare(b.id);
  for (const row of allRows) {
    if (globalThis.atlasRecordTrack(row.model) !== "release") continue;
    if (!Number.isInteger(row.rank) || row.rank < 1 || !Number.isFinite(row.score)) continue;
    const variant = globalThis.atlasVariantFor(row.model);
    let group = models.get(variant.id);
    if (!group) {
      group = {id:variant.id, name:variant.name, nameZh:variant.nameZh, rank:null,
        leader:row, representative:null, totalMembers:0, members:[], kinds:[]};
      models.set(group.id, group);
    }
    if (byScore(row, group.leader) < 0) group.leader = row;
    group.totalMembers++;
    byRow.set(row.id, group);
  }
  const ordered = [...models.values()].sort((a, b) => byScore(a.leader, b.leader));
  ordered.forEach((group, index) => {
    const previous = ordered[index - 1];
    group.rank = previous && previous.leader.score.toFixed(1) === group.leader.score.toFixed(1)
      ? previous.rank : index + 1;
  });

  for (const row of visibleSortedRows) {
    const group = byRow.get(row.id);
    if (!group) continue;
    group.members.push(row);
    if (!group.representative || byScore(row, group.representative) < 0) group.representative = row;
  }
  for (const group of models.values()) {
    if (group.members.length < 2) continue;
    const variants = group.members.map(r => globalThis.atlasVariantFor(r.model));
    group.kinds = ["size", "thinking"].filter(key => new Set(variants.map(v => v[key])).size > 1);
    if (!group.kinds.length || group.members.some(row => row.model.boardConfig)) group.kinds.push("configuration");
  }
  return visibleSortedRows.filter(row => byRow.get(row.id)?.representative?.id === row.id).map(row => byRow.get(row.id));
};
