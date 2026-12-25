"use strict";

// boardConfig scopes measurements to the deployment tested by a report.
// Its model.id identifies the model in every such configuration. The entries
// below cover publicly documented variants that also have separate model IDs.
globalThis.atlasVariantFor = (() => {
  const profiles = new Map();
  function register(id, name, variants) {
    for (const [modelId, fields] of Object.entries(variants)) {
      if (profiles.has(modelId)) throw new Error("Duplicate release mapping for " + modelId);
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

  // Keep the identity of every underlying checkpoint and submission. These
  // buckets affect presentation only. A named tier does not imply a parameter count.
  register("duplexomni", "DuplexOmni", {
    avDuplexOmni:{condition:"Native system", conditionZh:"原生系统"},
    duplexOmniSystem:{condition:"DuplexWorld · GPT-6 Astra (medium)", conditionZh:"DuplexWorld · GPT-6 Astra（中推理档）"}
  });
  register("gpt4o", "GPT-4o Realtime · 2024-12-17", {
    gpt4o:{size:"Standard", sizeZh:"标准"}, gpt4oMiniDec:{size:"Mini"}
  });
  register("gpt-realtime-unsuffixed", "GPT-Realtime", {
    rtMiniOct:{size:"Mini", condition:"AA · October 2025", conditionZh:"AA · 2025 年 10 月"},
    rtAugust25:{condition:"DSB-DG · 2025-08-28"},
    rtMiniSpeko:{size:"Mini", condition:"Speko · undated endpoint", conditionZh:"Speko · 端点快照未披露"},
    rtSpeko:{condition:"Speko · undated endpoint", conditionZh:"Speko · 端点快照未披露"},
    rtFdb2025:{condition:"FDB v1 · snapshot unspecified", conditionZh:"FDB v1 · 快照未披露"},
    rtFdbV2:{condition:"FDB v2 · snapshot unspecified", conditionZh:"FDB v2 · 快照未披露"}
  });
  // https://developers.openai.com/api/docs/models/gpt-realtime-2.1-mini
  register("rt21", "GPT-Realtime-2.1", {
    rt21:{size:"Standard", sizeZh:"标准"}, rt21mini:{size:"Mini"}
  });
  // https://elevenlabs.io/docs/help-center/technical/how-do-i-find-the-model-id
  register("elevenRtMax", "Eleven Realtime v1", {
    elevenRtMax:{size:"Max"}, elevenRtMini:{size:"Mini"}
  });
  // OpenMOSS reports 3.0 tiers. AmphionLive reports the 3.1 Plus endpoint.
  // The endpoint with no tier in its citation retains its own unknown tier.
  // A first-party provider lists both tiers. Leave unresolved Qwen3.5 IDs in the archive.
  // https://help.aliyun.com/en/model-studio/qwen3-5-omni-plus-realtime
  register("q35FlashRealtime", "Qwen3.5-Omni Realtime", {
    q35FlashRealtime:{size:"Flash"}, q35PlusRealtime:{size:"Plus"}
  });
  register("qao30", "Qwen Audio 3.0 Realtime", {
    qao30:{condition:"Tier unreported", conditionZh:"未披露档位"},
    qwen30FlashMoss:{condition:"Flash"}, qwen30PlusMoss:{condition:"Plus"}
  });
  register("qaudio", "Qwen Audio 3.1 Realtime", {
    qaudio:{condition:"Tier unreported", conditionZh:"未披露档位"},
    qAudio31Plus:{condition:"Plus"}, qAudio31Flash:{condition:"Flash"}
  });

  // Release-level presentation only. Distinct weights retain their own observations.
  register("sophon-realtime-flash", "Sophon-Realtime", {
    sophon4Flash:{size:"4B", condition:"Flash"}, sophon32Flash:{size:"32B", condition:"Flash"},
    sophon4Tag:{size:"4B", condition:"Tag"}, sophon4E2E:{size:"4B", condition:"E2E"}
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
  "taste2 lws aliceLive sageInteraction rimePrism movensLive rwkvDuplex " +
  "qAudio31Flash liveAct d2OmniMix skyDuo " +
  "gptlive12 gptlive12quip museVoice inkling " +
  "gemLive1 gemDuplex1 lingLive1 rtMiniOct gpt4oMiniDec mossLive11 higgs15 " +
  "familiar1 fishRealtimeMini haru122 hiepZV saturnDuplex " +
  "nova25Sonic fullplex1 hydra11 human1 l3voice kame aura q35PlusRealtime grokVtf1 rtAugust25 fActor qwen30PlusMoss qwen30FlashMoss qAudio4Preview synthExpressLive fishLive3 mossLive avDuplexOmni avSeed10 " +
  "amphionLive9b amphionLive4b amphionLive17b amphionLive06b seedDuplex30 gander qAudio31Plus sophon29v2 " +
  "elevenRtMax elevenRtMini rt21mini higgsRt nova2sonic opalCk rtMiniSpeko rtSpeko sophon4Tag sophon4Flash sophon4E2E " +
  "gptlive11 vita15 duplexCascade nem3Api moshikaRl personaRl jMoshi jpMoshi miniOmni2 voilaAutonomous flmAudio " +
  "q35FlashRealtime rightNowV0 sophon32Flash haru4 bayling moshikaBayling gem31Min gem31High rtFdb2025 moshiRag "+
  "rtFdbV2 lychee awaken lfm3fd raonChat gem4 q38 gptlive qaudio mini mini55 nem11 vo va moska mosko pers freeze duo "+
  "step gem20 gem25 gem31 grokThink2 gem38Extended avaZero phonic1 phonic11 gem38 gpt4o rt15 rt2 rt21 sonic grok3 ultra qao30 seed"
).split(" "));
const atlasResearchIds = {
  unidentified:new Set("qAudioLiveCk seedOpenMoss azureCk vuns mos grok q35".split(" ")),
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
globalThis.groupAtlasVariants = function groupAtlasVariants(allRows, visibleSortedRows, track="ranked") {
  const byRow = new Map();
  const models = new Map();
  // A zero on a scored test qualifies. Participation alone can never
  // displace a performance-bearing record, even after a weight change.
  const evidence = r => r.tier === "evidence";
  const review=track==="verification",held=new Set(),admitted=new Set();
  for(const r of allRows){
    if(!Number.isFinite(r.score)||atlasRecordTrack(r.model)!=="release")continue;
    if(r.tier==="verification")held.add(atlasVariantFor(r.model).id);
    else if(r.rank>0 && !evidence(r))admitted.add(atlasVariantFor(r.model).id);
  }
  const byScore = (a,b) => Number(evidence(a))-Number(evidence(b)) ||
    b.score - a.score || a.id.localeCompare(b.id,"en");
  for (const row of allRows) {
    if (globalThis.atlasRecordTrack(row.model) !== "release") continue;
    if (!Number.isFinite(row.score)) continue;
    const variant = globalThis.atlasVariantFor(row.model);
    // Keep evidence-only siblings with an entirely suspended series. A
    // qualified sibling remains eligible on its own measurements alone.
    const onHold=row.tier==="verification" ||
      (evidence(row) && held.has(variant.id) && !admitted.has(variant.id));
    if(review!==onHold || (!review && !evidence(row) && !(row.rank>0)))continue;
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
  // Eligibility is decided on the entire release, before UI filters.
  for (const group of models.values()) group.awaiting = !review && evidence(group.leader);
  const ordered = [...models.values()].filter(g=>!review && !g.awaiting).sort((a,b)=>byScore(a.leader,b.leader));
  ordered.forEach((group, index) => {
    const previous = ordered[index - 1];
    group.rank = previous && previous.leader.score.toFixed(1) === group.leader.score.toFixed(1)
      ? previous.rank : index + 1;
  });

  for (const row of visibleSortedRows) {
    const group = byRow.get(row.id);
    if (!group || group.awaiting !== (track==="awaiting")) continue;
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

// Apply all requirements to one record *before* choosing a representative.
// A result of zero is still a measurement. No other size, thinking level or
// experimental setup can fill a gap in this record.
globalThis.atlasMeetsNeeds = function atlasMeetsNeeds(row, keys, proof) {
  return keys.every(key => {
    const ability = row.abilities[key];
    if (!ability) return false;
    if (proof === "direct") return ability.measuredEvidence.length > 0;
    if (!ability.inputs.length) return false;
    return proof === "scored" || (proof === "measured" && ability.inputs.every(input => input.kind === "observed"));
  });
};

// Recompute every underlying record and select one representative per series.
// This is a what-if analysis. Never mutate the published board or save it as a score.
globalThis.atlasWeightScenario = function atlasWeightScenario(engine,rows,policy) {
  const axes=engine.boardScoreAxes;
  let projection;
  if(Object.hasOwn(policy,"points")){
    if(![0,5,10,15].includes(policy.points))throw Error("Unsupported evidence budget");
    projection=engine.atlasCreditSensitivity(policy.points,policy.basis||"mixed",policy.repeats||engine.defaultRepeats);
  }else{
    const {axis,multiplier}=policy;
    if(!axes.includes(axis)||![0,0.5,1,2].includes(multiplier))throw Error("Unsupported ability weight");
    projection=rows.filter(r=>Number.isFinite(r.score)).map(row=>{
      // Recompute the coverage layers, core balance and any group minimum.
      // This experiment varies performance shares only. Evidence stays at 5.
      const score=engine.projectPerformance(row.inputs,row.means,{[axis]:multiplier}).points+row.coverageCredit;
      if(!Number.isFinite(score)||score< -1e-9||score>100+1e-9)throw Error("Invalid sensitivity score");
      return {id:row.id,model:row.model,score:Math.max(0,score),rank:row.rank,tier:row.tier};
    });
  }
  return groupAtlasVariants(projection,projection).sort((a,b)=>b.leader.score-a.leader.score||a.id.localeCompare(b.id,"en"));
};
