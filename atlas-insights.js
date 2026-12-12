// Rebuild with node scripts/build-insights.cjs --write after both release audits.
globalThis.atlasInsights = {
  "panelUse": {
    "duplexomni-main": "alternative",
    "duplexomni-ablation": "diagnostic",
    "duplexomni-wer": "diagnostic",
    "late-intent-placement": "context",
    "hallufdb-en-content": "linked",
    "hallufdb-en-paired": "linked",
    "ellsa-success": "harness",
    "ellsa-modality": "harness",
    "ellsa-indicators": "harness",
    "ellsa-ablation": "harness",
    "ellsa-case": "harness",
    "rocs-chunk": "turn-components",
    "rocs-mean": "turn-components",
    "rocs-smooth": "turn-components",
    "rocs-duplex": "turn-components",
    "rocs-synth": "turn-components",
    "rocs-noise": "turn-components",
    "rocs-medical": "turn-components",
    "rocs-assistant": "turn-components",
    "rocs-fdb": "turn-components",
    "rocs-runtime": "turn-components",
    "rocs-asr": "turn-components",
    "rocs-data": "turn-components",
    "rocs-domain": "turn-components",
    "x2-fdb": "turn-components",
    "x2-easyturn": "turn-components",
    "x2-placement": "turn-components",
    "x2-delay": "turn-components",
    "x2-asr": "turn-components",
    "duplexworld-enterprise": "context",
    "duplexworld-path": "context",
    "duplexworld-caps": "context",
    "duplexworld-efficiency": "context",
    "ledger-coverage": "context",
    "ledger-turns": "linked",
    "ledger-memory": "linked",
    "ledger-rejection": "context",
    "ledger-counts": "context",
    "apex-success": "linked",
    "apex-gates": "context",
    "apex-corrections": "linked",
    "sla-tools": "context",
    "sla-prefill": "linked",
    "sla-no-prefill": "context",
    "dsb-dg-context": "linked",
    "dsb-dg-decay": "context",
    "dsb-dg-refresh": "context",
    "dsb-dg-delay": "linked",
    "dsb-dg-hallucination": "context",
    "dsb-dg-errors": "context",
    "dsb-dg-refusal": "context",
    "dsb-dg-difficulty": "context",
    "dsb-dg-length": "context",
    "dsb-dg-clock": "context",
    "dsb-dg-domain": "context",
    "omni-streaming": "linked",
    "omni-description": "modality",
    "omni-reminders": "modality",
    "video-fdb-perception": "linked",
    "video-fdb-paper-perception": "modality",
    "video-fdb-generation": "modality",
    "video-fdb-paper-generation": "modality",
    "duplexworld-main": "linked",
    "duplexworld-intervals": "context",
    "late-intent": "linked",
    "dya-coordination": "paired",
    "dya-channel": "paired",
    "dya-goal": "paired",
    "mtr-isolated-success": "linked",
    "mtr-isolated-latency": "context",
    "mtr-isolated-frequency": "context",
    "mtr-combined-success": "context",
    "mtr-combined-latency": "context",
    "mtr-combined-frequency": "context",
    "mtr-instruction": "context",
    "mtr-refusal": "context",
    "mtr-quality": "context",
    "fd-lhb-counts": "followup",
    "fd-lhb-onset": "followup",
    "mmedfd-asr": "alternative",
    "sid-interrupt": "turn-components",
    "sid-acoustic": "turn-components",
    "talking-detect": "turn-components",
    "talking-predict": "turn-components",
    "fdbench-difficulty": "linked",
    "fdbench-noise": "context",
    "dsb-ias": "linked",
    "dsb-pas": "context",
    "dsb-conflicts": "context",
    "kyutai-fdb1": "external",
    "kyutai-fdb2": "external",
    "gander-fdb3": "linked",
    "gander-clip-qa": "linked",
    "hallufdb-en-behavior": "linked",
    "xlive-fdb3": "linked",
    "asyncvoice-results": "linked",
    "asyncvoice-raters": "uncertainty",
    "xlive-branches": "linked",
    "xlive-gates": "harness",
    "xlive-compute": "harness",
    "xlive-runtime": "harness",
    "asyncvoice-human-ci": "uncertainty",
    "xlive-action-errors": "harness",
    "dw-omni-stages": "linked",
    "dw-omni-cues": "linked",
    "dw-omni-worlds": "context",
    "dw-omni-skills": "context",
    "dw-omni-text-vision": "context",
    "dw-omni-audio-vision": "context",
    "dw-omni-no-vision": "context",
    "dw-omni-user-policy": "context",
    "dw-omni-user-effort": "context",
    "sophon29-report-1": "linked",
    "sophon29-report-2": "linked",
    "sophon29-report-3": "diagnostic",
    "sophon29-report-4": "diagnostic",
    "sophon29-report-6": "diagnostic",
    "sophon29-report-7": "diagnostic",
    "sophon29-report-8": "diagnostic",
    "sophon29-tag-check": "diagnostic",
    "amphion17-t4-navi": "harness",
    "soniqo-turn-dev": "turn-components",
    "soniqo-slurp": "modality",
    "soniqo-style": "modality",
    "soniqo-style-en5": "modality",
    "soniqo-style-runtime": "timing",
    "sophon-29b-fdb1": "linked",
    "sophon-29b-fdb3": "linked",
    "duplexact-release-scope": "diagnostic",
    "duplex-mpe": "linked",
    "duplex-mpe-paper-9": "context",
    "duplex-mpe-paper-10": "context",
    "duplex-mpe-paper-12": "context",
    "duplex-mpe-paper-13": "context",
    "duplex-mpe-paper-14": "context",
    "duplex-mpe-paper-15": "context",
    "duplex-mpe-paper-16": "context",
    "duplex-mpe-paper-17": "context",
    "duplex-mpe-paper-18": "context",
    "duplex-mpe-sgl-native": "harness",
    "duplex-mpe-sgl-probes": "harness",
    "speko-s2s-dec07-snapshot": "linked",
    "cekura-turn-overall": "context",
    "cekura-turn-eot-private": "linked",
    "cekura-turn-cut-private": "context",
    "cekura-turn-eot-public": "context",
    "cekura-turn-cut-public": "context",
    "cekura-eq-ratings": "linked",
    "venus-tool-v1": "alternative",
    "venus-tool-v3": "linked",
    "shen-tool-systems": "linked",
    "shen-timing-systems": "harness",
    "moss-fdb1-source": "linked",
    "moss-fdb15-source": "linked",
    "moss-fdb2-source": "linked",
    "moss-fdb3-source": "linked",
    "moss-bba-source": "linked",
    "moss-tau-source": "linked",
    "avduplex-design": "diagnostic",
    "avduplex-behavior": "linked",
    "avduplex-aggregate": "diagnostic",
    "aa-arena-current": "arena",
    "aa-arena-dec07-archived": "arena",
    "aa-arena-harnesses": "harness",
    "minicpm-a3-turn-serving": "timing",
    "minicpm-a3-turn-quality": "timing",
    "cekura-ck-task-managed": "report",
    "jarvis-bench": "linked",
    "amphion-fdb1": "linked",
    "amphion-fdb15": "linked",
    "amphion-fdb3": "linked",
    "amphion-spoken-qa": "linked",
    "amphion-tau-voice": "linked",
    "amphion-tau-v2": "linked",
    "amphion-tau-both-tools": "linked",
    "amphion-spoken-delegation": "linked",
    "amphion-spoken-rules": "diagnostic",
    "amphion-latency-breakdown": "timing",
    "amphion-turn-targets": "diagnostic",
    "amphion-yield-head": "diagnostic",
    "amphion-text-thinker": "diagnostic",
    "amphion-training-ablations": "diagnostic",
    "amphion-asr-initialization": "diagnostic",
    "amphion-site-turn": "report",
    "amphion-site-fdb3": "report",
    "amphion-site-tau2": "report",
    "amphion-site-tau": "report",
    "amphion-memory-adapter": "harness",
    "amphion-memory-merged": "harness",
    "speko-s2s": "linked",
    "cekura-ck-task": "linked",
    "cekura-sts-index": "arena",
    "sophon-fdb-v1": "linked",
    "sophon-fdb-v3": "selection",
    "esd-conversion-baselines": "linked",
    "openbmb-audio-understanding": "linked",
    "openbmb-speech-synthesis": "linked",
    "duplexjev-eot": "turn-components",
    "duplexjev-smart-turn": "turn-components",
    "duplexjev-listening": "turn-components",
    "duplexjev-stress": "turn-components",
    "minicpm-l20x-seedtts": "timing",
    "minicpm-l20x-profiles": "timing",
    "minicpm-l20x-quality": "timing",
    "minicpm-l20x-replay": "timing",
    "bridge-speaker": "linked",
    "bridge-listener": "linked",
    "bridge-conditions-9": "context",
    "bridge-conditions-10": "context",
    "bridge-conditions-11": "context",
    "bridge-conditions-12": "context",
    "bridge-listening-conditions": "linked",
    "bridge-cue-audit": "context",
    "turnbench-v2-eot": "turn-components",
    "turnbench-v2-int": "turn-components",
    "cekura-live-versions": "report",
    "platin-listening-speaking": "report",
    "platin-by-language": "context",
    "cellcog-meeting-outcomes": "context",
    "cellcog-handoff-timing": "context",
    "streamingbench-overall": "modality",
    "streamingbench-realtime": "modality",
    "streamingbench-omnisource": "linked",
    "streamingbench-context": "modality",
    "worldsense-official": "linked",
    "lvomnibench-official": "modality",
    "omnivideobench-official": "modality",
    "dailyomni-av": "linked",
    "dailyomni-v": "modality",
    "dailyomni-a": "modality",
    "dailyomni-vl": "modality",
    "dailyomni-al": "modality",
    "dailyomni-text": "modality",
    "ovobench-table1": "modality",
    "proactivevideo-main": "modality",
    "proactivevideo-duplicates": "modality",
    "omnipro-probe": "modality",
    "omnipro-online": "modality",
    "omnipro-inputs": "modality",
    "openai-tau3-voice": "alternative",
    "openai-tau-banking-voice": "alternative",
    "openai-aa-conversational-dynamics": "alternative",
    "sophon-voicebench": "linked",
    "sophon4-speech": "linked",
    "sophon4-multilingual": "alternative",
    "sophon-flash-serving": "linked",
    "sophon-nvv": "modality",
    "sophon-flash-tags": "diagnostic",
    "rightnow-bba": "linked",
    "rightnow-turn": "linked",
    "rightnow-controller": "diagnostic",
    "rightnow-frames": "diagnostic",
    "rightnow-reasoning": "diagnostic",
    "rightnow-tokens": "diagnostic",
    "rightnow-streams": "diagnostic",
    "rightnow-offline": "diagnostic",
    "voicebench": "alternative",
    "duplexact-conditions": "linked",
    "duplexact-condition-timing": "context",
    "humdial-window-variants": "context",
    "humdial-yield-by-event": "context",
    "humdial-valid-trials": "context",
    "humdial-silence-content": "context",
    "bayling-sft-weights": "harness",
    "bayling-dpo-weights": "harness",
    "bayling-turn-based-control": "harness",
    "d2-half-duplex-controls": "harness",
    "d2-chunk-compute": "harness",
    "d2-encoder-ablation": "harness",
    "d2-control-weights": "harness",
    "d2-speech-quality": "harness",
    "m3-initial-silence": "alternative",
    "m3-scoring-comparison": "alternative",
    "spoken-qa-moshi": "alternative",
    "voicebench-nemotron": "alternative",
    "m3-chat-intervals": "uncertainty",
    "m3-qa-intervals": "uncertainty",
    "aa-speech": "report",
    "venus-vision": "modality",
    "venus-memory": "alternative",
    "tau-v2": "report",
    "tau-domains": "report",
    "tau-voice": "report"
  },
  "panelNotes": {
    "linked": [
      "Selected observations link to the scenario view. Only eligible cells can affect the public rankings.",
      "部分实测已关联场景。只有符合条件的单元格才可能参与主榜计算。"
    ],
    "turn-components": [
      "These results concern turn detectors or a specific speech stack. They do not identify the native performance of a released voice model.",
      "话轮检测器或特定语音链路的结果，不能直接归给发布模型。"
    ],
    "harness": [
      "The study uses a task-specific adaptation, evaluator harness or training control. The full system is the unit of evaluation.",
      "这里评测的是专用微调、评测框架或训练对照组成的完整系统。"
    ],
    "paired": [
      "An outcome depends on both speakers. It cannot be assigned to just one model.",
      "结果取决于两个对话参与者，无法单独归给其中一个模型。"
    ],
    "followup": [
      "Time to persistent failure depends on the observation window. Runs with no failure at cutoff require a censored analysis.",
      "首次持续故障时间受观察时长影响。结束时仍未失败的运行需按删失数据处理。"
    ],
    "context": [
      "The report varies context, test conditions or sample subsets. These additional views have no separate weight in the headline score.",
      "报告改变了上下文、评测条件或样本子集。这些分组结果在主榜没有额外权重。"
    ],
    "diagnostic": [
      "Ablations and system diagnostics help interpret the release results. The ranking gives these controls no separate votes.",
      "消融与系统诊断用来解释实测结果，这些对照不单独参加主榜。"
    ],
    "timing": [
      "The deployment, precision, timing endpoints and workload must match before comparing speeds. Latency has no Atlas score weight.",
      "比较速度需核对部署、精度、计时起止点和工作负载。延迟不计入 Atlas 总分。"
    ],
    "uncertainty": [
      "Use the published uncertainty and rater results to read the point estimates. They add no further performance points.",
      "这些区间与评审结果用于解读原始点估计，不额外产生表现分。"
    ],
    "modality": [
      "These tasks cover one modality, a separate modality combination or an adjacent benchmark. The tested inputs and outputs matter for attribution.",
      "这里是单模态、其他模态组合或相关任务评测。归属取决于实际测试的输入和输出。"
    ],
    "alternative": [
      "These results use distinct tasks, scorers, input conditions or judges. A related test can document an ability without filling the fixed performance slot.",
      "任务、评分器、输入条件或裁判有差异。相关测试可以提供能力证据，不一定填入固定表现项。"
    ],
    "selection": [
      "The report selects the best of multiple attempts and leaves the exact 32B speech build unspecified. Do not infer an individual checkpoint score.",
      "报告从多次尝试中择优，未指定 32B 的具体语音构建版本。无法推到单个权重版本。"
    ],
    "external": [
      "The source combines checkpoints and experimental training settings. The pause study treats the six related systems as one lineage.",
      "原表包含不同权重和训练对照。停顿研究将这六个相关系统作为一个谱系处理。"
    ],
    "arena": [
      "This is a separate arena or vendor index. An overall preference or system index cannot replace individual behavioral rates.",
      "独立竞技场或厂商指数，整体偏好与系统综合指数无法替代单项行为率。"
    ],
    "report": [
      "The report preserves individual settings and related aggregates. Where Atlas uses a matching observation, it counts it once at its registered endpoint.",
      "此处保留报告的各配置及相关汇总。符合条件的观测按已登记的指标计一次。"
    ]
  },
  "revision": "2026.12.12.2",
  "previous": "2026.12.12.1",
  "summary": {
    "releases": 65,
    "coverageOnly": 19,
    "affectedByEstimates": 2,
    "rerankedByEstimates": 10,
    "affectedByRouteOrder": 10,
    "rerankedByRouteOrder": 22,
    "possibleRankChanges": 11,
    "sourceGroups": 109,
    "affectScore": 45,
    "affectLeader": 3
  },
  "newTables": 86,
  "newRuns": 21,
  "changes": [
    {
      "id": "freeze",
      "name": "Freeze-Omni",
      "from": 17,
      "to": 15,
      "then": 22.0371,
      "now": 22.0371,
      "group": null
    },
    {
      "id": "nem11",
      "name": "NVIDIA NemotronLabs VoiceChat-11B",
      "from": 18,
      "to": 16,
      "then": 20.6986,
      "now": 20.6986,
      "group": null
    },
    {
      "id": "amphion-live-1-0",
      "name": "AmphionLive-1.0",
      "from": 19,
      "to": 17,
      "then": 20.6045,
      "now": 20.6045,
      "group": null
    },
    {
      "id": "seedDuplex30",
      "name": "SeedDuplex 3.0",
      "from": 20,
      "to": 18,
      "then": 19.7423,
      "now": 19.7423,
      "group": null
    },
    {
      "id": "gem20",
      "name": "Gemini 2.0 Flash Live",
      "from": 22,
      "to": 19,
      "then": 18.79,
      "now": 18.79,
      "group": null
    },
    {
      "id": "raonChat",
      "name": "Raon-SpeechChat-9B",
      "from": 23,
      "to": 20,
      "then": 18.3503,
      "now": 18.3503,
      "group": null
    },
    {
      "id": "moshiRag",
      "name": "MoshiRAG",
      "from": 24,
      "to": 21,
      "then": 17.365,
      "now": 17.365,
      "group": null
    },
    {
      "id": "gemini-3-8-live",
      "name": "Gemini 3.8 Live",
      "from": 25,
      "to": 22,
      "then": 16.9417,
      "now": 16.9417,
      "group": null
    },
    {
      "id": "gem25",
      "name": "Gemini 2.5 Native Audio",
      "from": 26,
      "to": 23,
      "then": 16.12,
      "now": 16.12,
      "group": null
    },
    {
      "id": "sonic",
      "name": "Nova Sonic v1",
      "from": 27,
      "to": 24,
      "then": 15.9952,
      "now": 15.9952,
      "group": null
    },
    {
      "id": "rt15",
      "name": "GPT-Realtime-1.5",
      "from": 28,
      "to": 25,
      "then": 15.314,
      "now": 15.314,
      "group": null
    },
    {
      "id": "kyutai-moshi",
      "name": "Kyutai Moshi",
      "from": 29,
      "to": 26,
      "then": 14.5552,
      "now": 14.5552,
      "group": null
    },
    {
      "id": "awaken",
      "name": "Awaken · Qwen3-Omni",
      "from": 30,
      "to": 27,
      "then": 13.66,
      "now": 13.66,
      "group": null
    },
    {
      "id": "vita15",
      "name": "VITA-1.5",
      "from": 31,
      "to": 28,
      "then": 11.6134,
      "now": 11.6134,
      "group": null
    },
    {
      "id": "gpt4o",
      "name": "GPT-4o Realtime · 2024-12-17",
      "from": 32,
      "to": 29,
      "then": 10.1595,
      "now": 10.1595,
      "group": null
    },
    {
      "id": "q35FlashRealtime",
      "name": "Qwen3.5-Omni-Flash-Realtime",
      "from": 33,
      "to": 30,
      "then": 9.8682,
      "now": 9.8682,
      "group": null
    },
    {
      "id": "flmAudio",
      "name": "FLM-Audio",
      "from": 34,
      "to": 31,
      "then": 8.8399,
      "now": 8.8399,
      "group": null
    },
    {
      "id": "bayling",
      "name": "BayLing-Duplex",
      "from": 35,
      "to": 32,
      "then": 8.2629,
      "now": 8.2629,
      "group": null
    },
    {
      "id": "lfm3fd",
      "name": "LFM3-Audio-2B Full-Duplex · MAdel121",
      "from": 36,
      "to": 33,
      "then": 7.2566,
      "now": 7.2566,
      "group": null
    },
    {
      "id": "personaRl",
      "name": "PersonaPlex-RL (Seamless)",
      "from": 36,
      "to": 33,
      "then": 7.2516,
      "now": 7.2516,
      "group": null
    },
    {
      "id": "gpt-realtime-unsuffixed",
      "name": "GPT-Realtime",
      "from": 38,
      "to": 35,
      "then": 7.2457,
      "now": 7.2457,
      "group": null
    },
    {
      "id": "ultra",
      "name": "Ultravox v0.7",
      "from": 39,
      "to": 36,
      "then": 6.9946,
      "now": 6.9946,
      "group": null
    },
    {
      "id": "moshikaRl",
      "name": "Moshika-RL (Seamless)",
      "from": 40,
      "to": 37,
      "then": 6.915,
      "now": 6.915,
      "group": null
    },
    {
      "id": "grok3",
      "name": "Grok Voice 3.0",
      "from": 41,
      "to": 38,
      "then": 5.7478,
      "now": 5.7478,
      "group": null
    },
    {
      "id": "sophon29v2",
      "name": "Sophon-Realtime v2 (29B)",
      "from": 42,
      "to": 39,
      "then": 5.4846,
      "now": 5.4846,
      "group": null
    },
    {
      "id": "grokThink2",
      "name": "Grok Voice Think Fast 2.0",
      "from": 43,
      "to": 40,
      "then": 4.5654,
      "now": 4.5654,
      "group": null
    },
    {
      "id": "gem4",
      "name": "Gemini 4 Live",
      "from": 44,
      "to": 41,
      "then": 4.1293,
      "now": 4.1293,
      "group": null
    },
    {
      "id": "avaZero",
      "name": "Ava Zero",
      "from": 45,
      "to": 42,
      "then": 3.6763,
      "now": 3.6763,
      "group": null
    },
    {
      "id": "phonic11",
      "name": "Phonic 1.1",
      "from": 45,
      "to": 42,
      "then": 3.6763,
      "now": 3.6763,
      "group": null
    },
    {
      "id": "duplexCascade",
      "name": "DuplexCascade",
      "from": 47,
      "to": 44,
      "then": 3.5714,
      "now": 3.5714,
      "group": null
    },
    {
      "id": "phonic1",
      "name": "Phonic 1",
      "from": 48,
      "to": 45,
      "then": 3.5371,
      "now": 3.5371,
      "group": null
    },
    {
      "id": "avSeed10",
      "name": "Seed-Realtime-1.0",
      "from": 49,
      "to": 46,
      "then": 2.8571,
      "now": 2.8571,
      "group": null
    },
    {
      "id": "duplexomni",
      "name": "DuplexOmni",
      "from": 49,
      "to": 46,
      "then": 2.8571,
      "now": 2.8571,
      "group": null
    },
    {
      "id": "nem3Api",
      "name": "Nemotron 3 VoiceChat · API",
      "from": 49,
      "to": 46,
      "then": 2.8571,
      "now": 2.8571,
      "group": null
    },
    {
      "id": "q38",
      "name": "Qwen3.8-Omni-Flash-Realtime",
      "from": 49,
      "to": 46,
      "then": 2.8571,
      "now": 2.8571,
      "group": null
    },
    {
      "id": "voilaAutonomous",
      "name": "Voila-Autonomous Preview",
      "from": 53,
      "to": 50,
      "then": 2.2786,
      "now": 2.2786,
      "group": null
    },
    {
      "id": "grokVtf1",
      "name": "Grok Voice Think Fast 1.0",
      "from": null,
      "to": 51,
      "then": null,
      "now": 2.1429,
      "group": null
    },
    {
      "id": "haru4",
      "name": "Haru-4B",
      "from": 54,
      "to": 51,
      "then": 2.1429,
      "now": 2.1429,
      "group": null
    },
    {
      "id": "higgsRt",
      "name": "Higgs Realtime",
      "from": 54,
      "to": 51,
      "then": 2.1429,
      "now": 2.1429,
      "group": null
    },
    {
      "id": "miniOmni2",
      "name": "Mini-Omni2",
      "from": 54,
      "to": 51,
      "then": 2.1429,
      "now": 2.1429,
      "group": null
    },
    {
      "id": "nova2sonic",
      "name": "Amazon Nova 2 Sonic",
      "from": 54,
      "to": 51,
      "then": 2.1429,
      "now": 2.1429,
      "group": null
    },
    {
      "id": "opalCk",
      "name": "Deepslate Opal",
      "from": 54,
      "to": 51,
      "then": 2.1429,
      "now": 2.1429,
      "group": null
    },
    {
      "id": "sophon-realtime-flash",
      "name": "Sophon-Realtime",
      "from": 54,
      "to": 51,
      "then": 2.1429,
      "now": 2.1429,
      "group": null
    },
    {
      "id": "synthExpressLive",
      "name": "Synthesia Express-Live",
      "from": 54,
      "to": 51,
      "then": 2.1429,
      "now": 2.1429,
      "group": null
    },
    {
      "id": "elevenRtMax",
      "name": "Eleven Realtime v1",
      "from": 62,
      "to": 59,
      "then": 1.4286,
      "now": 1.4286,
      "group": null
    },
    {
      "id": "jMoshi",
      "name": "J-Moshi-ext",
      "from": 62,
      "to": 59,
      "then": 1.4286,
      "now": 1.4286,
      "group": null
    },
    {
      "id": "jpMoshi",
      "name": "LLM-jp-Moshi-v1",
      "from": 62,
      "to": 59,
      "then": 1.4286,
      "now": 1.4286,
      "group": null
    },
    {
      "id": "fActor",
      "name": "F-Actor",
      "from": 68,
      "to": 62,
      "then": 0.7143,
      "now": 0.7143,
      "group": null
    },
    {
      "id": "fishLive3",
      "name": "Fish Audio Live 3",
      "from": 68,
      "to": 62,
      "then": 0.7143,
      "now": 0.7143,
      "group": null
    },
    {
      "id": "gptlive11",
      "name": "GPT-Live-1.1",
      "from": 68,
      "to": 62,
      "then": 0.7143,
      "now": 0.7143,
      "group": null
    },
    {
      "id": "rightNowV0",
      "name": "RightNow Duplex v0",
      "from": 68,
      "to": 62,
      "then": 0.7143,
      "now": 0.7143,
      "group": null
    },
    {
      "id": "qwen30FlashMoss",
      "name": "Qwen Audio 3.0 Flash",
      "from": 15,
      "to": null,
      "then": 22.6985,
      "now": null,
      "group": "qao30"
    },
    {
      "id": "qwen30PlusMoss",
      "name": "Qwen Audio 3.0 Plus",
      "from": 16,
      "to": null,
      "then": 22.4729,
      "now": null,
      "group": "qao30"
    },
    {
      "id": "qAudio31Plus",
      "name": "Qwen Audio 3.1 Realtime Plus",
      "from": 21,
      "to": null,
      "then": 19.1677,
      "now": null,
      "group": "qaudio"
    },
    {
      "id": "rt21mini",
      "name": "GPT Realtime 2.1 Mini",
      "from": 54,
      "to": null,
      "then": 2.1429,
      "now": null,
      "group": "rt21"
    },
    {
      "id": "elevenRtMini",
      "name": "Eleven Realtime v1 Mini",
      "from": 62,
      "to": null,
      "then": 1.4286,
      "now": null,
      "group": "elevenRtMax"
    },
    {
      "id": "sophon4E2E",
      "name": "Sophon-Realtime-4B-E2E",
      "from": 62,
      "to": null,
      "then": 1.4286,
      "now": null,
      "group": "sophon-realtime-flash"
    },
    {
      "id": "sophon4Tag",
      "name": "Sophon-Realtime-4B-Tag",
      "from": 62,
      "to": null,
      "then": 1.4286,
      "now": null,
      "group": "sophon-realtime-flash"
    },
    {
      "id": "rtMiniSpeko",
      "name": "GPT-Realtime-Mini · undated",
      "from": 68,
      "to": null,
      "then": 0.7143,
      "now": null,
      "group": "gpt-realtime-unsuffixed"
    }
  ],
  "masking": {
    "testedReleases": 38,
    "oneBehavior": 8,
    "noPerformance": 19,
    "masks": 235,
    "rewardedMasks": 106,
    "rewardedReleases": 38,
    "fixedGains": 0,
    "fixedTies": 9,
    "medianBestGain": 6.3811,
    "maximumGain": 31.14538
  },
  "alternatives": [
    {
      "method": "source",
      "reported": 20,
      "mae": 10.91111,
      "pairedLive": 6.09722,
      "commonMae": 10.91111
    },
    {
      "method": "trainingMean",
      "reported": 20,
      "mae": 23.78462,
      "pairedLive": 6.09722,
      "commonMae": 23.78462
    },
    {
      "method": "meanOffset",
      "reported": 20,
      "mae": 8.59821,
      "pairedLive": 6.09722,
      "commonMae": 8.59821
    },
    {
      "method": "medianOffset",
      "reported": 20,
      "mae": 6.78444,
      "pairedLive": 6.09722,
      "commonMae": 6.78444
    },
    {
      "method": "linear",
      "reported": 20,
      "mae": 9.30175,
      "pairedLive": 6.09722,
      "commonMae": 9.30175
    },
    {
      "method": "nearest",
      "reported": 20,
      "mae": 7.06222,
      "pairedLive": 6.09722,
      "commonMae": 7.06222
    },
    {
      "method": "localMean",
      "reported": 20,
      "mae": 6.15278,
      "pairedLive": 6.09722,
      "commonMae": 6.15278
    },
    {
      "method": "localMedian",
      "reported": 20,
      "mae": 6.09722,
      "pairedLive": 6.09722,
      "commonMae": 6.09722
    },
    {
      "method": "localFive",
      "reported": 20,
      "mae": 6.09778,
      "pairedLive": 6.09722,
      "commonMae": 6.09778
    }
  ],
  "performance": [
    {
      "id": "lychee",
      "score": 22.8184,
      "rank": 14,
      "direct": 20.6389,
      "directRank": 16,
      "bounds": {
        "id": "lychee",
        "rank": 14,
        "score": 22.81843,
        "low": 20.63886,
        "high": 23.35314,
        "best": 14,
        "worst": 16
      }
    },
    {
      "id": "bayling",
      "score": 8.2629,
      "rank": 32,
      "direct": 6.5664,
      "directRank": 37,
      "bounds": {
        "id": "bayling",
        "rank": 32,
        "score": 8.26288,
        "low": 6.56645,
        "high": 9.28073,
        "best": 31,
        "worst": 37
      }
    }
  ],
  "shocks": [
    {
      "title": "InteractionBench",
      "url": "https://arxiv.org/html/2611.02430v1#S5.T6",
      "top": [
        "mini"
      ]
    },
    {
      "title": "FDB v3",
      "url": "https://arxiv.org/html/2604.04847v1#S5.T3",
      "top": [
        "mini"
      ]
    },
    {
      "title": "JoyAI-Talker · FDB v1.5",
      "url": "https://arxiv.org/html/2608.01119v1#S3.T5",
      "top": [
        "mini"
      ]
    }
  ],
  "screen": {
    "unreviewed": 0,
    "withinStudy": 43,
    "crossStudy": 52,
    "crossStudyWins": 7,
    "apparentWins": 16,
    "registeredEndpoints": 1003,
    "sourceCellsChecked": 785,
    "studyRoutes": 457,
    "knownContracts": 47,
    "screened": 95,
    "missing": 58,
    "noKnownConflict": 95
  },
  "repeatChanges": 2,
  "controls": [
    {
      "id": "amphion-fdb1",
      "url": "https://arxiv.org/html/2612.13684v1#S5.T2",
      "n": 15,
      "missing": 1,
      "prediction": 10.85227,
      "source": 12.66591,
      "trainingMean": 16.59719
    },
    {
      "id": "f10-raon",
      "url": "https://arxiv.org/html/2605.23912v1#S5.T6",
      "n": 5,
      "missing": 0,
      "prediction": 11.6375,
      "source": 9.6625,
      "trainingMean": 8.31905
    }
  ],
  "external": {
    "studies": 6,
    "n": 20,
    "mae": 6.09722,
    "copy": 10.91111,
    "mean": 23.78462,
    "largest": 22.34,
    "gain": 4.81389,
    "interval": [
      2.68667,
      7.26667
    ]
  },
  "additions": [
    {
      "study": "f10-author-results",
      "url": "https://github.com/DanielLin94144/Full-Duplex-Bench/blob/35c6a95dfb0070341b148498d590b589e0f0ce55/v1_v1.5/README.md#-evaluation-results",
      "before": 6.5267,
      "after": 6.5267,
      "n": 17
    },
    {
      "study": "f10-qwen",
      "url": "https://arxiv.org/html/2609.25176v1#S6.T10",
      "before": 6.7457,
      "after": 7.1063,
      "n": 16
    },
    {
      "study": "f10-personaplex-release",
      "url": "https://research.nvidia.com/labs/adlr/files/personaplex/personaplex_preprint.pdf",
      "before": 6.8367,
      "after": 6.8367,
      "n": 19
    },
    {
      "study": "f10-moshirag",
      "url": "https://arxiv.org/html/2604.12928v3#S5.T2",
      "before": 4.4567,
      "after": 4.4567,
      "n": 19
    },
    {
      "study": "moss-fdb1",
      "url": "https://github.com/OpenMOSS/MOSS-Live/blob/de618ada5845bb3b2018d4c74ce47d3445cda4b7/README.md#fdb-v1",
      "before": 6.131,
      "after": 6.5083,
      "n": 15
    },
    {
      "study": "kyutai-fdb1",
      "url": "https://arxiv.org/html/2606.11167v1#S5.T1",
      "before": 5.8867,
      "after": 5.8867,
      "n": 14
    }
  ]
};
