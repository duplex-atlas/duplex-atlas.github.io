"use strict";

// V1 editorial decisions, scoped to exact run × tested model pairs. These labels
// describe the public evidence. The scoring and transfer engines never read them.
(() => {
  // [reporting team (or host when the operator is unspecified), run IDs, model IDs by role]
  // No default role for new runs, rows or releases. Check ordered source IDs in the release audit.
  const reports = [
    ["Cekura", "cekura-eq-dec24", {external:"gemLive1 gemDuplex1 gptlive12 museVoice nova25Sonic"}],
    ["Fish Audio", "f10-fish-open f15-fish-open", {external:"sophon29v2 pers personaRl moshikaRl amphionLive9b nem11 duplexCascade mini va sageInteraction"}],
    ["Fish Audio", "f10-fish-api f15-fish-api", {provider:"fishRealtimeMini", external:"higgs15"}],
    ["LiveAct", "f10-liveact f15-liveact", {external:"mini", provider:"liveAct"}],
    ["LiveAct", "liveact-tools-ds liveact-tools-native liveact-tools-asr", {provider:"liveAct"}],
    ["D2-Omni", "f10-d2omni-mix", {provider:"d2OmniMix"}],
    ["AnchorSpeech", "f15-anchor", {external:"gem31 rt21 mos freeze pers mini"}],
    ["Bandera", "avduplex-bandera", {external:"rt21"}],
    ["Cekura", "cekura-eq-tone", {external:"elevenRtMini rt21 grok3 gptlive11 phonic11 gem38 gemLive1 gemDuplex1 gptlive12 museVoice nova25Sonic"}],
    ["OpenBMB", "mini55-four mini55-stream omniliveact", {provider:"mini55",external:"q38 avSeed10 gem4"}],
    ["OpenBMB", "mini55-fdb3", {provider:"mini55",external:"q38 avSeed10 gem4 gptlive"}],
    ["OpenBMB", "mini55-clip", {provider:"mini55"}],
    ["Google DeepMind", "google-four", {provider:"gemDuplex1",external:"gptlive"}],
    ["Project Alicization", "f10-alice f15-alice f2-alice f3-alice", {provider:"aliceLive"}],
    ["Project Alicization", "alice-thinking-bba", {provider:"aliceLive", external:"sophon29v2 higgs15 sageInteraction"}],
    ["Project Alicization", "alice-voice-paper", {provider:"aliceLive"}],
    ["Project Alicization", "alice-japanese", {provider:"aliceLive", external:"jMoshi jpMoshi pers"}],
    ["Xu et al. · Sage-Interaction", "f10-sage f15-sage knowledge-sage", {provider:"sageInteraction", external:"q35PlusRealtime q35FlashRealtime q38 rt2 rt21 mini gander va vo"}],
    ["Xu et al. · Sage-Interaction", "f10-sage-xhigh f15-sage-xhigh knowledge-sage-xhigh", {external:"rt2"}],
    ["Xu et al. · Sage-Interaction", "sage-delegate", {provider:"sageInteraction", external:"rt21mini rt21 q35PlusRealtime q38 vo"}],
    ["Xu et al. · Sage-Interaction", "sage-visual", {provider:"sageInteraction", external:"mini vo"}],
    ["Speko", "speko-dec19-calls", {external:"gptlive gptlive11 gptlive12 museVoice rimePrism"}],
    ["Artificial Analysis", "aa-dynamics-speed", {external:"gptlive12 museVoice gem4 gem38Extended gem38 raonChat gptlive rt15 grok3 step freeze pers higgsRt flmAudio opalCk elevenRtMax elevenRtMini gem31High gem31Min rtAugust25 rt2 rt21 rt21mini gpt4o gem25 qwen30PlusMoss qwen30FlashMoss gemLive1 gemDuplex1 lingLive1 rtMiniOct"}],
    ["Artificial Analysis", "aa-dynamics-alt", {external:"gptlive rt2 rt21 rt21mini"}],
    ["Artificial Analysis", "aa-dynamics-medium", {external:"rt2"}],
    ["Speko", "speko-dec17-calls", {external:"gemLive1 gemDuplex1"}],
    ["Speko", "speko-resia-task speko-resia-time", {external:"fullplex1"}],
    ["Fish Audio", "f10-fish-atd f15-fish-atd", {provider:"fishRealtimeMini", external:"rt21 higgs15 mossLive11 gem4"}],
    ["Cho et al. · Bridge-Duplex", "f10-bridge-duplex f15-bridge-duplex bd-turn-dialogue", {external:"moska fActor pers kame moshiRag"}],
    ["CRMVoiceBench", "crm-voice-calls", {external:"rt21 rt21mini gem38 elevenRtMax elevenRtMini"}],
    ["Hume AI", "hume-voiceeq-sts", {external:"gemDuplex1 gemLive1 gptlive rt2 rt21 rtMiniSpeko grok3"}],
    ["Google DeepMind", "liveav-moments", {provider:"gemDuplex1 gemLive1", external:"q38 rt21"}],
    ["Artificial Analysis", "aa-dynamics-sep", {external:"gem25"}],
    ["LingX Intelligence", "lingx-live-bba", {provider:"lingLive1"}],
    ["AdaptDuplex", "f10-adapt f15-adapt humdial-adapt", {external:"avDuplexOmni mini"}],
    ["Kim et al. · DiffuPlex", "f10-listen", {external:"mosko pers personaRl"}],
    ["Kim et al. · DiffuPlex", "f15-listen", {external:"personaRl"}],
    ["SteerablePlex", "f10-steerable", {external:"pers raonChat"}],
    ["SteerablePlex", "f10-kame-nano f10-kame-gemma", {external:"kame"}],
    ["Aswin Chandrasekaran", "l3-bfcl l3-voice-direct l3-live-direct l3-voice-echo l3-live-echo", {provider:"l3voice"}],
    ["Thinking Machines", "f3-tml-tiers qivd-tiers", {external:"gem31High gem31Min q35PlusRealtime rt15"}],
    ["Thinking Machines", "f3-tml-minimal qivd-minimal f3-tml-xhigh qivd-xhigh", {external:"rt2"}],
    ["OmniInteract", "omni-nested omni-online omni-spill", {external:"gem25 mini q35FlashRealtime", linked:"aura"}],
    ["AURA", "aura-stream aura-ovo", {provider:"aura", external:"mini"}],
    ["MP-Bench", "mp-conversation", {external:"duplexCascade freeze gem25 gem31 pers"}],
    ["Cekura", "cekura-repeat", {external:"gem31High gem38 gem38Extended gptlive grokThink2 nova2sonic opalCk phonic1 rt21 rt21mini"}],
    ["IndicFDB", "indic-english", {external:"gem31 gem38 gptlive grokThink2 mos", linked:"pers"}],
    ["IndicFDB", "indic-hindi", {external:"gem31 gem38 gptlive grokThink2", linked:"human1"}],
    ["IndicFDB", "indic-bengali", {external:"gem31 gem38 gptlive grokThink2"}],
    ["IndicFDB", "indic-punjabi", {external:"gem38 gptlive"}],
    ["IndicFDB", "indic-gujarati indic-marathi indic-kannada indic-telugu indic-tamil indic-malayalam", {external:"gem31 gem38 gptlive"}],
    ["Sierra", "tau-original-completion tau-original-interaction", {external:"gem25 grok rt15"}],
    ["FLEXI", "flexi-handoffs flexi-barge flexi-listening", {external:"freeze mos vita15"}],
    ["Soniqo", "soniqo-voice-routing", {external:"nova25Sonic"}],
    ["Shizuku", "japanese-conversation", {external:"gem38 gptlive jMoshi jpMoshi rt21"}],
    ["Sierra", "sierra-tasks-v10 sierra-events-v10", {provider:"avaZero fullplex1 phonic1", external:"gem31High gem31Min grokThink2 grokVtf1 q35PlusRealtime rt2"}],
    ["Sierra", "sierra-tasks-minimal sierra-events-minimal", {external:"rt2"}],
    ["Sierra", "sierra-tasks-v11 sierra-events-v11", {provider:"avaZero phonic11"}],
    ["Sierra", "sierra-tasks-gpt55 sierra-events-gpt55", {provider:"hydra11 phonic1", external:"rt2"}],
    ["Sierra", "tau-i18n", {provider:"gptlive12 avaZero gemLive1 phonic1 phonic11", external:"gem38Extended gptlive grokThink2"}],
    ["DuplexLedger", "ledger-turns ledger-memory", {external:"freeze lychee mini mos pers"}],
    ["APEX-Voice", "apex-success apex-corrections", {external:"gem38 gptlive grokThink2 rt21 step"}],
    ["DuplexWorld", "duplexworld-main", {external:"gem31 grokVtf1 nova2sonic rt21 rt21mini"}],
    ["DuplexSpeechBench", "dsb-dg-context dsb-dg-delay", {external:"mini mosko rtAugust25"}],
    ["VideoFDB", "video-fdb-perception", {external:"gem25 gem31 mini miniOmni2 rtMiniSpeko rtSpeko vita15"}],
    ["Omni-StreamingEval", "omni-streaming", {external:"gander vo", linked:"mini"}],
    ["LateIntent-Bench", "intent-gap-0 intent-gap-5 intent-gap-10 intent-gap-15", {external:"flmAudio mos nem11 pers"}],
    ["DuplexSLA", "sla-prefill-semantic", {external:"gem31 rt15"}],
    ["DuplexSLA", "sla-prefill-server", {external:"rt15", secondary:"gem31"}],
    ["MTR-DuplexBench", "mtr-isolated-success", {external:"freeze mos"}],
    ["FD-Bench", "fd-rate-5-e fd-rate-5-m fd-rate-5-h", {external:"freeze mosko vita15"}],
    ["DuplexSpeechBench", "dsb-persona-floor", {external:"fActor gem38 gptlive mini step va"}],
    ["NSV-Shift", "nsv-shift", {external:"gem38 gptlive grokThink2 qwen30PlusMoss rt21"}],
    ["HalluFDB", "hallufdb-en-content hallufdb-en-paired hallufdb-en", {external:"gem38 gptlive lychee mini", linked:"qAudio31Plus"}],
    ["Kyutai & Gradium", "kyutai-fdb1 kyutai-fdb2", {provider:"moshikaRl personaRl"}],
    ["Dong et al. · DuplexAct", "dong-affirmative-listener duplexact-actions", {external:"bayling flmAudio freeze gem31 grok lychee mini miniOmni2 mosko q35FlashRealtime raonChat rt21 vita15 voilaAutonomous"}],
    ["BRIDGE", "bridge-affirmative-listener bridge-speaker-base bridge-listener-base", {external:"freeze lychee mini mos"}],
    ["Gander", "gander-fdb3 gander-clip-qa", {provider:"gander"}],
    ["X-Live", "xlive-fdb3", {provider:"xLiveBase xLiveDual"}],
    ["X-Live", "asyncvoice-results", {provider:"xLiveBase xLiveDual", external:"gander va vo"}],
    ["X-Live", "xlive-fdb-ablations", {provider:"xLiveDepth2 xLiveDepth8 xLiveNoAction"}],
    ["DuplexWorld-Omni", "dw-omni-main dw-omni-cues", {external:"duplexOmniSystem gander gem38 gptlive vuns"}],
    ["DuplexWorld-Omni", "dw-omni-audio", {external:"gptlive"}],
    ["Adventists AI", "sophon29-bba-release sophon29-voicebench sophon-29b-fdb1 sophon-29b-fdb3-official sophon-v2-bba", {provider:"sophon29v2"}],
    ["Duplex-MPE", "duplex-mpe-explicit duplex-mpe-implicit", {external:"flmAudio freeze mini mos moshikaRl pers va voilaAutonomous"}],
    ["Familiar", "familiar-qa familiar-calls familiar-timing", {provider:"familiar1", external:"gptlive11"}],
    ["Roark", "roark-calls-sol roark-yield-sol", {external:"gptlive"}],
    ["Roark", "roark-calls-panel roark-yield-panel", {external:"gptlive gptlive11 grokThink2 grok3 gem4 rt21 gem38 gem31 ultra nova2sonic rt2 elevenRtMax phonic1 elevenRtMini rt21mini gem25"}],
    ["Speko", "speko-mini-task speko-mini-time", {external:"fishRealtimeMini"}],
    ["Speko", "speko-dec04-calls", {external:"fishLive3 grok3"}],
    ["Speko", "speko-task-calls", {external:"elevenRtMax elevenRtMini gem31 gem38 gem38Extended gem4 gptlive gptlive11 grok3 grokThink2 phonic1 rt2 rt21 rt21mini rtMiniSpeko rtSpeko"}],
    ["Cekura", "cekura-turn-primary-clean", {external:"azureCk gem31 gem38 gem38Extended gptlive grok3 grokThink2 higgsRt nova2sonic opalCk phonic11 rt21 rt21mini synthExpressLive"}],
    ["Chen et al. · TASTE2", "f10-taste-merge f10-taste-direct taste-questions-merge taste-questions-direct taste-vstyle-merge taste-vstyle-direct", {provider:"taste2"}],
    ["Zhang et al. · LWS", "f10-lws lws-voicebench-spoken", {provider:"lws"}],
    ["OpenMOSS", "moss-mu-tasks", {provider:"mossLive11"}],
    ["Cekura", "cekura-eq-human", {external:"elevenRtMini gem38 gptlive11 grok3 phonic11 rt21"}],
    ["Shen et al. · DuplexAgent-RSI", "shen-executable-tools shen-executable-tools-timing", {external:"gander mini mos moshiRag nem11 qao30 vo"}],
    ["Shen et al. · DuplexAgent-RSI", "shen-standalone-venus shen-standalone-venus-timing", {external:"vo"}],
    ["Shen et al. · DuplexAgent-RSI", "shen-qwen-agent-tools shen-duplex-agent-tools shen-qwen-agent-tools-timing shen-duplex-agent-tools-timing", {external:"nem11 qao30"}],
    ["OpenMOSS", "moss-fdb1 moss-fdb15 moss-fdb2 moss-fdb3 moss-bba moss-tau", {provider:"mossLive", external:"gptlive qwen30FlashMoss qwen30PlusMoss rt21 seedOpenMoss"}],
    ["AV-DuplexBench", "avduplex-main", {external:"avAura avDuplexOmni avJoyVl avMini26 avQwenCascade avSeed10 gander gem38 gem4 mini mossLive q38 vo"}],
    ["Voice Arena", "jarvis-human-calls", {external:"gem31 gem38 gem38Extended gptlive11 grokThink2 rt21"}],
    ["Amphion", "amphion-fdb1 amphion-fdb15", {provider:"amphionLive06b amphionLive17b amphionLive4b amphionLive9b", external:"freeze funAudioChat8b gander gptlive mini mos nem11 pers qAudio31Plus seedDuplex30 step va"}],
    ["Amphion", "amphion-fdb3", {provider:"amphionLive06b amphionLive17b amphionLive4b amphionLive9b", external:"funAudioChat8b gander nem11 qAudio31Plus step"}],
    ["Amphion", "amphion-spoken-qa", {provider:"amphionLive06b amphionLive17b amphionLive4b amphionLive9b", external:"freeze gander mini mos nem11 pers qAudio31Plus va"}],
    ["Amphion", "amphion-spoken-qa-delegate amphion-tau-both-tools", {provider:"amphionLive06b amphionLive17b amphionLive4b amphionLive9b"}],
    ["Amphion", "amphion-tau-voice", {provider:"amphionLive06b amphionLive17b amphionLive4b amphionLive9b", external:"freeze funAudioChat8b gander mini nem11 pers qAudio31Plus va"}],
    ["Amphion", "amphion-tau-v2-delegate", {provider:"amphionLive9b", external:"gptlive nem11"}],
    ["Amphion", "amphion-spoken-delegation", {provider:"amphionLive06b amphionLive17b amphionLive4b amphionLive9b", external:"gander gptlive nem11 va"}],
    ["Adventists AI", "sophon-fdb-v1-coverage", {provider:"sophon4E2E sophon4Flash sophon4Tag", external:"haru4"}],
    ["Adventists AI", "sophon4-voicebench", {provider:"sophon4Flash", external:"haru4 mosko pers"}],
    ["Cekura", "ck-task-configurations", {external:"qAudioLiveCk gptlive12 museVoice azureCk elevenRtMax elevenRtMini fishRealtimeMini gem31High gem38 gem38Extended gem4 gemDuplex1 gemLive1 grok3 grokThink2 higgsRt nova2sonic opalCk phonic1 phonic11 rt21 rt21mini"}],
    ["Cekura", "ck-task-live", {external:"gptlive gptlive11"}],
    ["Platin Digital", "platin-live-11", {external:"gptlive gptlive11"}],
    ["CellCog", "cellcog-live-11", {external:"gptlive gptlive11"}],
    ["D2", "f10-d2", {provider:"d2L100 d2L200 d2L400 d2L800 d2Q1040 d2Q160 d2Q320 d2Q640 d2Q80", external:"bayling", unknown:"freeze mini mos nem11 pers"}],
    ["D2", "d2-voicebench", {provider:"d2L100 d2L200 d2L400 d2L800 d2Q1040 d2Q160 d2Q320 d2Q640 d2Q80", external:"bayling freeze mini mos nem11 pers"}],
    ["Hu et al. · Window Likelihood", "humdial-window-base", {external:"bayling freeze lychee mini pers"}],
    ["M3-DuplexBench", "m3-single m3-multi", {external:"bayling duplexCascade freeze moshikaRl mosko pers personaRl"}],
    ["M3-DuplexBench", "m3-single-ja m3-multi-ja m3-reference-ja", {external:"jMoshi jpMoshi"}],
    ["M3-DuplexBench", "m3-reference", {external:"moshikaRl mosko pers personaRl"}],
    ["HumDial-FDBench", "humdial-challenge", {provider:"humBaseline", external:"freeze humGemini25 mos", entry:"humAISpeech humBadcat humCascade humCookieasr humHelloWorld humLingconInsight humRhythmSense humSenseDialog humUnitySquad"}],
    ["Adventists AI", "sophon-voicebench sophon-flash-ttfa", {provider:"sophon32Flash"}],
    ["VoiceBench", "voicebench-official", {unknown:"freeze miniOmni2 mos vita15"}],
    ["NVIDIA", "voicebench-official", {provider:"nemVbV1"}],
    ["Qwen", "voicebench-official", {provider:"q3"}],
    ["RightNow AI", "rightnow-bba rightnow-turn", {provider:"rightNowV0"}],
    ["BayLing", "bayling-instruct bayling-qa", {provider:"bayling baylingSft", external:"moshikaBayling"}],
    ["Full-Duplex-Bench", "f15-orig f15-prosody", {external:"freeze gem20 gpt4o mos sonic"}],
    ["Lychee-FD", "f15-lychee", {provider:"lychee", external:"flmAudio freeze mos vita15"}],
    ["Lychee-FD", "f10-lychee", {provider:"lychee", external:"dgslm flmAudio freeze mos vita15"}],
    ["Realtime-Venus", "f15-venus", {provider:"va vo", external:"mini"}],
    ["Realtime-Venus", "f3-venus", {provider:"va vo"}],
    ["Realtime-Venus", "vislive visoff", {provider:"vo", external:"mini"}],
    ["Full-Duplex-Bench", "f10-author-results", {external:"gem31High gem31Min", unknown:"rtFdb2025", secondary:"dgslm freeze gem20 mos persExperimental"}],
    ["Full-Duplex-Bench", "f3-disfluency f3-domains f3-orig f3-difficulty f3-latencies", {provider:"cascadef", external:"gem25 gem31 grok rt15 ultra"}],
    ["Full-Duplex-Bench", "f2-fast f2-slow", {external:"freeze mos rtFdbV2"}],
    ["KRAFTON", "f15-raon f2-raon f10-raon", {provider:"raonChat", external:"freeze mini mos pers"}],
    ["MoshiRAG", "f10-moshirag f15-moshirag", {provider:"moshiRag moshiRagFt"}],
    ["JD.com", "f15-joy", {provider:"joyDuplex", external:"gem31"}],
    ["Full-Duplex-Bench", "f3-project-difference", {secondary:"cascadef"}],
    ["OpenAI", "live12-tau", {provider:"gptlive11 gptlive12quip", external:"gem4 gemDuplex1 grok3"}],
    ["OpenAI", "live12-overlap", {provider:"gptlive12 gptlive11 gptlive12quip", external:"gem4 gemDuplex1 gemLive1 grok3"}],
    ["OpenAI", "live12-video", {provider:"gptlive12", external:"gemDuplex1"}],
    ["Artificial Analysis", "aa-inkling-standalone", {external:"inkling"}],
    ["OpenAI", "f10-openai f15-openai f3-openai", {provider:"gptlive rt2 rt21"}],
    ["NVIDIA", "f10-personaplex-release", {provider:"pers"}],
    ["NVIDIA", "f10-diffuplex-raon", {secondary:"raonChat"}],
    ["NVIDIA", "f10-diffuplex", {provider:"diffuplex diffuplexNoFisher persExperimental", secondary:"freeze lychee mos nem11"}],
    ["Full-Duplex-Bench", "f10-original", {external:"freeze gem20 mos", linked:"dgslm"}],
    ["AveraLabs", "f10-awaken f15-awaken", {provider:"awaken"}],
    ["MAdel121", "f10-lfm3", {provider:"lfm3fd"}],
    ["NVIDIA", "f10-nemotron f15-nemotron f3-nemotron", {provider:"nem11"}],
    ["Qwen", "f10-qwen f15-qwen f3-qwen", {provider:"qao30 qaudio", external:"rt2 seed"}],
    ["DuplexAct-Bench", "act act-content-timing", {external:"duplexCascade freeze gem25 grok mini mos nem3Api pers q35 raonChat rt21 vita15"}],
    ["Joi-Bench-Task", "joi-changes joi-interruptions joi joi-tools", {external:"gem38 gptlive grok3 rt15 rt2"}],
    ["AveraLabs", "interaction-spoken interaction-volume interaction-probes interaction-thresholds interaction-injections interaction interaction-timing interaction-site", {provider:"cascadei", external:"freeze gem31 gptlive moska pers rt21"}],
    ["AveraLabs", "interaction-clocks", {external:"gptlive"}],
    ["MultiPartyTurnBench", "multi-party-count multi-cancel multi multi-latency", {external:"gem38 gptlive mini step vuns"}],
    ["MultiTalk", "mtalk-interaction", {provider:"mtb", external:"mosko"}],
    ["MultiTalk", "mtalk-subsets", {provider:"mtb"}],
    ["MultiTalk", "mtalk", {provider:"mtb", external:"mini mosko pers q3", reference:"human"}],
    ["Daily-Omni", "daily-av-author", {external:"q3"}],
    ["WorldSense", "world-av-author", {external:"vita15"}],
    ["OpenBMB", "openbmb-clip-qa affect-generation-openbmb", {provider:"mini"}],
    ["OpenBMB", "affect-perception", {provider:"mini", external:"q3"}],
    ["StreamingBench", "streamingbench-er-author", {unknown:"vita15"}],
    ["Zhao et al. · ESD", "affect-generation", {external:"mini"}],
    ["Speko", "speko-duplex-20261120", {external:"gptlive gptlive11"}],
    ["Artificial Analysis", "aa-speech-speed", {external:"qAudio31Flash gptlive12 museVoice inkling elevenRtMax elevenRtMini fishRealtimeMini flmAudio freeze gem25 gem31High gem31Min gem38 gem38Extended gem4 gemDuplex1 gemLive1 gpt4o gpt4oMiniDec gptlive grok3 higgsRt lingLive1 nova2sonic opalCk pers phonic1 phonic11 q35FlashRealtime q35PlusRealtime qwen30FlashMoss qwen30PlusMoss raonChat rt15 rt2 rt21 rt21mini rtAugust25 rtMiniOct step"}],
    ["Artificial Analysis", "aa-speech-alt", {external:"gptlive rt2 rt21 rt21mini"}],
    ["Artificial Analysis", "aa-speech-medium", {external:"rt2"}],
    ["DuplexOmni", "duplexomni-bba", {provider:"avDuplexOmni", external:"mini q35FlashRealtime"}],
    ["Adventists AI", "sophon4-bba-release", {provider:"sophon4Flash"}],
    ["Google DeepMind", "ttfa", {provider:"gem4"}],
    ["Google DeepMind", "tau", {provider:"gem38 gem4"}]
  ];

  // A submission records the submitting organization. The host is not necessarily the operator.
  const submissions = {
    "v10": {
      "grokVtf1": "sierraGrokVtf1",
      "gem31High": "sierraGem31High",
      "gem31Min": "sierraGem31Min",
      "rt2": "sierraRt2",
      "q35PlusRealtime": "sierraQ35PlusRealtime",
      "grokThink2": "sierraGrokThink2",
      "avaZero": "sierraAvaZero",
      "phonic1": "sierraPhonic1",
      "fullplex1": "sierraFullplex1"
    },
    "minimal": {
      "rt2": "sierraRt2Alt1"
    },
    "v11": {
      "avaZero": "sierraAvaZeroAlt1",
      "phonic11": "sierraPhonic11"
    },
    "gpt55": {
      "rt2": "sierraRt2Alt2",
      "phonic1": "sierraPhonic1Alt1",
      "hydra11": "sierraHydra11"
    },
    "tau-i18n": {
      "gptlive12": "tauGpt12",
      "gemLive1": "tauGemLive",
      "gptlive": "tauGptSetup",
      "grokThink2": "tauSubgrokThink2",
      "gem38Extended": "tauSubgem38Extended",
      "avaZero": "tauSubavaZero",
      "phonic1": "tauSubphonic1",
      "phonic11": "tauSubphonic11"
    }
  };
  const affiliations = {
    qAudio31Plus: "hallAffiliations", aura: "aurastreamTable", mini: "cpmpaper", human1: "human1Study", pers: "persona"
  };

  // Extra primary references when a leaderboard supplies the displayed cells.
  const references = {
    "humdial-challenge":{url:"https://arxiv.org/html/2604.21406v2#S5.T2"},
    "video-fdb-perception":{url:"https://arxiv.org/html/2605.30256v2#S5.T3"},
    "f10-author-results/gem31High":{url:"https://github.com/DanielLin94144/Full-Duplex-Bench/commit/e02e8470080f283318e6258c3bb2f96ddbdb5368"},
    "f10-author-results/gem31Min":{url:"https://github.com/DanielLin94144/Full-Duplex-Bench/commit/e02e8470080f283318e6258c3bb2f96ddbdb5368"},
    "f10-author-results/rtFdb2025":{url:"https://github.com/DanielLin94144/Full-Duplex-Bench/commit/fb5a5ede81f221a6085274dbf661d31063854ac6",
      note:["The authors published code and results together. The run operator is unspecified.",
        "作者同步发布了代码和结果，实际运行方未明确。"]},
    "world-av-author":{url:"https://arxiv.org/pdf/2502.04326v3#page=6"},
    "daily-av-author":{url:"https://arxiv.org/pdf/2505.17862v2#page=9"},
    "voicebench-official/q3":{url:"https://github.com/QwenLM/Qwen3-Omni/blob/e4235853125589c789f06a2dd83e9f4126df5e9d/README.md#evaluation"},
    "voicebench-official/nemVbV1":{url:"https://github.com/MatthewCYM/VoiceBench/issues/29",submitted:true,
      note:["Text outputs only","只评测文本输出"]},
    "sophon-voicebench":{submitted:true}
  };

  // Keep both readings visible. Distinct protocols are context, outside the conflict count.
  const reviews = [
    {
      id:"nemotron-turn", model:"nem11", status:"open",
      primary:["f10-nemotron","smoothTOR",81.5], secondary:["f10-diffuplex","smoothTOR",82],
      title:["Nemotron · FDB v1 smooth turns","Nemotron · FDB v1 话轮交接"],
      note:["The original paper gives 81.5% in both its text and table. A later table shows 82%. Rounding is possible. Atlas keeps the original reading and excludes the later value.",
        "原论文正文和表格均为 81.5%，后续表格为 82%，可能涉及取整。Atlas 沿用原论文数据，转引值不计分。"]
    },
    {
      id:"cascade-answer", model:"cascadef", status:"open",
      primary:["f3-orig","respQual",60], secondary:["f3-project-difference","respQual",65.5],
      title:["Cascaded baseline · FDB v3 spoken answer quality","级联基线 · FDB v3 口头回答质量"],
      note:["The paper gives 0.600 and its project page gives 0.655. Both readings use the same 0–100 display scale here. This research baseline has no release rank.",
        "原论文为 0.600，项目页为 0.655。这里统一按百分制展示。这条研究基线不参与发布系列排名。"]
    },
    {
      id:"raon-pause", model:"raonChat", status:"protocol",
      primary:["f10-raon","raonPauseCandorTOR",21.3], secondary:["f10-diffuplex-raon","pauseCandorTOR",29.9],
      title:["Raon · Candor pauses","Raon · Candor 停顿"],
      note:["Raon used a modified evaluator. The later comparison does not establish a matching protocol. Atlas keeps the readings separate and excludes the secondary one from scoring and calibration.",
        "Raon 使用了改版评测器，后续对照表无法确认同一口径。两条记录分开保留，转引值不计分，也不进入校准。"]
    }
  ];
  // Each award requires a public, metric-specific decision and two separate primary runs.
  // See research/protocol.md for required evidence. Empty until a pair clears review.
  const reproductions = [];

const reviewFields = ["release","configuration","benchmark","language","prompt","scorer","denominator","failures","toleranceRule","independence","statistic","audioPath"];
  const roles = ["provider","external","linked","unknown","secondary","entry","reference"];
  const split = value => value.split(" ");
  const registry = {reports, submissions, reviews, reproductions};

  globalThis.buildAtlasProvenance = function buildAtlasProvenance(data, decisions = registry) {
    const protocol = globalThis.atlasTransferProtocol(data);
    const runs = new Map(data.runs.map(r=>[r.id,r]));
    const records = new Map(), warnings = [];
    const key = (run,model) => run + "/" + model;
    const href = id => data.sources[id]?.url || "";
    const isPublic = value => typeof value === "string" && /^https:\/\/[^\s/]+\//i.test(value);
    for (const [team,ids,entries] of decisions.reports) {
      for (const runId of split(ids)) for (const [role,models] of Object.entries(entries)) for (const model of split(models)) {
        const run = runs.get(runId), id = key(runId,model);
        const row = run?.rows.find(x=>x.model===model);
        if (!row || !roles.includes(role) || !team || records.has(id) || !isPublic(href(run.citation))) {
          warnings.push("Invalid, duplicate or obsolete attribution " + id);
          continue;
        }
        if (row.citedFromRun && role!=="secondary") warnings.push("Reused row needs secondary status " + id);
        const batch = runId.replace(/^sierra-(tasks|events)-/,"");
        const submission = decisions.submissions[batch]?.[model];
        const ref = references[id] || references[runId];
        const sierra = batch!==runId || runId==="tau-i18n";
        const submitted = sierra || !!ref?.submitted;
        if (sierra && (!submission || !isPublic(href(submission)) ||
            (row.submission ? !href(submission).includes("/"+row.submission+"/") : !run.links.includes(submission))))
          warnings.push("Missing matching submitter metadata " + id);
        const organization = (submission && role==="provider") || role==="entry" ? data.models[model].provider : team;
        const support = submission || (role==="linked" && affiliations[model]) || null;
        const proof = ref?.url || (support && href(support));
        if ((support || ref?.url) && !isPublic(proof)) warnings.push("Verify the reference for "+id);
        records.set(id,{runId,model,role,team:organization,submitted,citation:run.citation,proof,note:ref?.note});
      }
    }
    for (const run of data.runs) for (const row of run.rows) {
      const id = key(run.id,row.model);
      if (!records.has(id)) warnings.push("Review the operator for " + id);
    }
    const forRow = (run,model) => records.get(key(run,model));
    function reading(runId,model,metric) {
      const source = protocol.cell(runId,model,metric);
      if (!source) return null;
      const origin = protocol.original(runId,model,metric);
      const found = origin && forRow(origin.runId,model);
      const actual = found || forRow(runId,model);
      const role = source.copy && !found ? "secondary" : actual?.role || "unknown";
      return {...source,role,team:actual?.team,submitted:actual?.submitted,proof:actual?.proof,
        origin:origin && origin.runId!==runId ? origin : null};
    }

    const cases = [];
    for (const item of decisions.reviews) {
      const resolve = ([run,metric]) => reading(run,item.model,metric);
      const a=resolve(item.primary), b=resolve(item.secondary);
      if (!a || !b || a.value!==item.primary[2] || b.value!==item.secondary[2] ||
          a.value===b.value || a.url===b.url || !["open","protocol"].includes(item.status) ||
          cases.some(x=>x.id===item.id) || forRow(b.runId,item.model)?.role!=="secondary") {
        warnings.push("Revisit discrepancy " + item.id);
        continue;
      }
      cases.push({...item,a,b});
    }
    function issuesFor(c) {
      return cases.filter(x=>x.model===c.model && [x.a,x.b].some(v=>v.runId===c.runId && v.metric===c.metric));
    }

    // Only explicitly reviewed matches can earn a badge. A second URL, a
    // matching number or a related team's follow-up never creates one.
    const awards = [];
    for (const decision of decisions.reproductions) {
      const {model,metric,first,repeat,review,url,tolerance,values} = decision;
      const a = reading(first,model,metric), b = reading(repeat,model,metric);
      const complete = reviewFields.every(k=>typeof review?.[k]==="string" &&
        !/^(?:unknown|pending|n\/a|tbd|unreported|[-?]+)?$/i.test(review[k].trim()));
      if (!a || !b || !complete || decision.status!=="confirmed" || a.copy || b.copy ||
          a.study===b.study || !a.team || !b.team || a.team.trim().toLowerCase()===b.team.trim().toLowerCase() ||
          !["provider","external"].includes(a.role) || b.role!=="external" ||
          a.submitted || b.submitted || runs.get(first).family!==runs.get(repeat).family ||
          !isPublic(url) || ![a,b].every((v,i)=>values?.[i]===v.value && decision.sources?.[i]===v.url && !issuesFor(v).length) ||
          !Number.isFinite(tolerance) || tolerance<0 || Math.abs(a.value-b.value)>tolerance+1e-9 ||
          awards.some(x=>x.model===model && x.metric===metric && [x.first,x.repeat].includes(repeat))) {
        warnings.push("Invalid reproduction " + [model,metric,first,repeat].join("/"));
        continue;
      }
      awards.push({...decision,a,b});
    }
    function inputsFor(input, model) {
      if (input.repeatSelection)
        return input.repeatSelection.usedRunIds.map(id=>reading(id,model,input.metricId));
      if (input.components?.length)
        return input.components.map(c=>reading(c.runId,model,c.metricId));
      return [reading(input.sourceRunId || input.runId,model,input.sourceMetricId || input.metricId)];
    }
    const cache = new WeakMap();
    function describe(row) {
      if (cache.has(row)) return cache.get(row);
      const model = row.model.id, items = new Map();
      function add(item,use,axis) {
        if (!item) return;
        const id = item.runId+"/"+item.metric;
        if (!items.has(id)) items.set(id,{...item,uses:new Set(),axes:new Set()});
        const cell = items.get(id);
        cell.uses.add(use);
        cell.axes.add(axis);
      }
      for (const input of row.inputs) for (const item of inputsFor(input,model))
        add(item,input.kind==="estimated" ? "estimate" : "score",input.axis);
      for (const [axis,ability] of Object.entries(row.abilities)) for (const e of ability.measuredEvidence)
        add(reading(e.runId,model,e.metricId),"credit",axis);
      const evidence = [...items.values()];
      const measured = evidence.filter(x=>!["secondary","reference"].includes(x.role) && (x.uses.has("credit") || x.uses.has("score")));
      const kinds = [...new Set(measured.map(x=>x.role))];
      const role = kinds.length>1 ? "mixed" : kinds[0] || (evidence.length ? "estimate" : "none");
      const has = v => measured.some(x=>!x.origin && x.runId===v.runId && x.metric===v.metric);
      const relevant = cases.filter(x=>x.model===model && evidence.some(e=>
        [x.a,x.b].some(v=>e.runId===v.runId && e.metric===v.metric)));
      const verified = awards.filter(x=>x.model===model && (has(x.a)||has(x.b)));
      const result = {role,kinds,evidence,measured,reviews:relevant,awards:verified};
      cache.set(row,result);
      return result;
    }
    return {forRow,records,reading,inputsFor,describe,issuesFor,cases,awards,warnings,decisions,reviewFields};
  };
  if (globalThis.DUPLEX_ATLAS)
    globalThis.atlasProvenance = globalThis.buildAtlasProvenance(globalThis.DUPLEX_ATLAS);
})();
