// Rebuild with node scripts/build-insights.cjs --write after both release audits.
globalThis.atlasInsights = {
  "panelUse": {
    "tau-voice-events": "linked",
    "tau-voice-counts": "context",
    "tau-voice-conditions": "context",
    "shizuku-fig1": "context",
    "shizuku-fig7": "linked",
    "hydra-aiewf": "context",
    "apriel-voice": "context",
    "hydra-multi": "context",
    "hydra-legacy": "context",
    "indicfdb": "linked",
    "tau-original-tasks": "linked",
    "tau-original-turns": "linked",
    "flexi-turn": "linked",
    "flexi-interrupt": "linked",
    "flexi-bc": "linked",
    "echo-binary": "turn-components",
    "q38-api-efficiency": "timing",
    "duo-human": "context",
    "kame-mt": "context",
    "aura-stream": "linked",
    "aura-ovo": "linked",
    "aura-omnimmi": "context",
    "adapt-fdb1": "linked",
    "adapt-fdb15": "linked",
    "adapt-humdial": "linked",
    "char-fdb1": "diagnostic",
    "counsel-fdb1": "diagnostic",
    "steerable-fdb1": "linked",
    "flair-fdb1": "diagnostic",
    "steer-fdb15": "diagnostic",
    "listen-fdb1": "linked",
    "listen-fdb15": "linked",
    "tml-interaction": "linked",
    "l3-bfcl": "linked",
    "l3-ttfa": "linked",
    "cadence-barge": "timing",
    "omni-nested": "linked",
    "omni-spill": "linked",
    "omni-categories": "linked",
    "mp-participant": "linked",
    "mp-prompt": "diagnostic",
    "audio-multi": "context",
    "cekura-paper": "linked",
    "cekura-paper-timing": "timing",
    "cekura-fields": "diagnostic",
    "cekura-invocations": "diagnostic",
    "codett-decisions": "turn-components",
    "chord-turnbench": "turn-components",
    "heard-ready": "harness",
    "heard-payload": "harness",
    "reframe-efficiency": "diagnostic",
    "ermis-v1": "harness",
    "ermis-v3": "harness",
    "duplexomni-main": "linked",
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
    "soniqo-slurp": "linked",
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
    "aa-speech": "linked",
    "venus-vision": "modality",
    "venus-memory": "alternative",
    "tau-v2": "report",
    "tau-domains": "report",
    "tau-voice": "linked"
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
  "revision": "2026.12.12.5",
  "previous": "2026.12.12.4",
  "summary": {
    "releases": 72,
    "coverageOnly": 14,
    "affectedByEstimates": 2,
    "rerankedByEstimates": 9,
    "affectedByRouteOrder": 17,
    "rerankedByRouteOrder": 23,
    "possibleRankChanges": 14,
    "sourceGroups": 140,
    "affectScore": 56,
    "affectLeader": 4
  },
  "newTables": 0,
  "newRuns": 4,
  "changes": [
    {
      "id": "gemini-3-1-flash-live-preview",
      "name": "Gemini 3.1 Flash Live Preview",
      "from": 1,
      "to": 1,
      "then": 38.5717,
      "now": 34.9571,
      "group": null
    },
    {
      "id": "mini",
      "name": "MiniCPM-o 4.5",
      "from": 5,
      "to": 2,
      "then": 30.2736,
      "now": 32.4128,
      "group": null
    },
    {
      "id": "qaudio",
      "name": "Qwen Audio 3.1 Realtime",
      "from": 2,
      "to": 3,
      "then": 33.7303,
      "now": 32.1538,
      "group": null
    },
    {
      "id": "step",
      "name": "StepAudio 3 Realtime",
      "from": 9,
      "to": 4,
      "then": 26.8691,
      "now": 29.8385,
      "group": null
    },
    {
      "id": "rt2",
      "name": "GPT-Realtime-2",
      "from": 4,
      "to": 5,
      "then": 30.9883,
      "now": 28.9978,
      "group": null
    },
    {
      "id": "mossLive",
      "name": "MOSS-Live",
      "from": 7,
      "to": 6,
      "then": 28.5231,
      "now": 28.6453,
      "group": null
    },
    {
      "id": "qao30",
      "name": "Qwen Audio 3.0 Realtime",
      "from": 6,
      "to": 7,
      "then": 29.7475,
      "now": 28.4356,
      "group": null
    },
    {
      "id": "pers",
      "name": "PersonaPlex-7B-v1",
      "from": 8,
      "to": 8,
      "then": 27.6032,
      "now": 28.128,
      "group": null
    },
    {
      "id": "rt21",
      "name": "GPT-Realtime-2.1",
      "from": 3,
      "to": 9,
      "then": 31.51,
      "now": 28.004,
      "group": null
    },
    {
      "id": "gander",
      "name": "Gander",
      "from": 11,
      "to": 10,
      "then": 26.1918,
      "now": 27.4127,
      "group": null
    },
    {
      "id": "realtime-venus",
      "name": "Realtime-Venus",
      "from": 12,
      "to": 11,
      "then": 26.0235,
      "now": 27.0516,
      "group": null
    },
    {
      "id": "gptlive",
      "name": "GPT-Live-1",
      "from": 12,
      "to": 12,
      "then": 26.0337,
      "now": 26.1876,
      "group": null
    },
    {
      "id": "seed",
      "name": "SeedDuplex 1.2.6.1",
      "from": 10,
      "to": 13,
      "then": 26.4079,
      "now": 24.6413,
      "group": null
    },
    {
      "id": "freeze",
      "name": "Freeze-Omni",
      "from": 15,
      "to": 14,
      "then": 22.0371,
      "now": 23.405,
      "group": null
    },
    {
      "id": "lychee",
      "name": "Lychee-FD",
      "from": 14,
      "to": 15,
      "then": 22.8184,
      "now": 22.8184,
      "group": null
    },
    {
      "id": "amphion-live-1-0",
      "name": "AmphionLive-1.0",
      "from": 18,
      "to": 16,
      "then": 20.6045,
      "now": 22.2907,
      "group": null
    },
    {
      "id": "nem11",
      "name": "NVIDIA NemotronLabs VoiceChat-11B",
      "from": 17,
      "to": 17,
      "then": 20.6986,
      "now": 21.6486,
      "group": null
    },
    {
      "id": "personaRl",
      "name": "PersonaPlex-RL (Seamless)",
      "from": 16,
      "to": 18,
      "then": 20.8497,
      "now": 20.8497,
      "group": null
    },
    {
      "id": "gemini-3-8-live",
      "name": "Gemini 3.8 Live",
      "from": 21,
      "to": 21,
      "then": 17.6559,
      "now": 18.6257,
      "group": null
    },
    {
      "id": "raonChat",
      "name": "Raon-SpeechChat-9B",
      "from": 23,
      "to": 22,
      "then": 16.9958,
      "now": 18.2964,
      "group": null
    },
    {
      "id": "rt15",
      "name": "GPT-Realtime-1.5",
      "from": 25,
      "to": 23,
      "then": 16.4847,
      "now": 17.8159,
      "group": null
    },
    {
      "id": "moshiRag",
      "name": "MoshiRAG",
      "from": 22,
      "to": 24,
      "then": 17.365,
      "now": 17.365,
      "group": null
    },
    {
      "id": "duplexomni",
      "name": "DuplexOmni",
      "from": 28,
      "to": 25,
      "then": 14.3046,
      "now": 16.7651,
      "group": null
    },
    {
      "id": "gem25",
      "name": "Gemini 2.5 Native Audio",
      "from": 24,
      "to": 26,
      "then": 16.8343,
      "now": 16.0223,
      "group": null
    },
    {
      "id": "kyutai-moshi",
      "name": "Kyutai Moshi",
      "from": 27,
      "to": 28,
      "then": 14.5552,
      "now": 14.2386,
      "group": null
    },
    {
      "id": "vita15",
      "name": "VITA-1.5",
      "from": 30,
      "to": 30,
      "then": 11.6134,
      "now": 12.4928,
      "group": null
    },
    {
      "id": "q35FlashRealtime",
      "name": "Qwen3.5-Omni Realtime",
      "from": 31,
      "to": 31,
      "then": 10.5825,
      "now": 11.917,
      "group": null
    },
    {
      "id": "gpt4o",
      "name": "GPT-4o Realtime · 2024-12-17",
      "from": 32,
      "to": 32,
      "then": 10.1595,
      "now": 11.3471,
      "group": null
    },
    {
      "id": "flmAudio",
      "name": "FLM-Audio",
      "from": 33,
      "to": 33,
      "then": 8.8399,
      "now": 9.2018,
      "group": null
    },
    {
      "id": "grok3",
      "name": "Grok Voice 3.0",
      "from": 42,
      "to": 33,
      "then": 5.7478,
      "now": 9.1904,
      "group": null
    },
    {
      "id": "phonic11",
      "name": "Phonic 1.1",
      "from": 40,
      "to": 35,
      "then": 5.8191,
      "now": 8.8347,
      "group": null
    },
    {
      "id": "phonic1",
      "name": "Phonic 1",
      "from": 42,
      "to": 36,
      "then": 5.68,
      "now": 8.6539,
      "group": null
    },
    {
      "id": "sophon29v2",
      "name": "Sophon-Realtime v2 (29B)",
      "from": 45,
      "to": 36,
      "then": 5.4846,
      "now": 8.744,
      "group": null
    },
    {
      "id": "bayling",
      "name": "BayLing-Duplex",
      "from": 34,
      "to": 38,
      "then": 8.2629,
      "now": 8.312,
      "group": null
    },
    {
      "id": "lfm3fd",
      "name": "LFM3-Audio-2B Full-Duplex · MAdel121",
      "from": 35,
      "to": 39,
      "then": 7.2566,
      "now": 7.2566,
      "group": null
    },
    {
      "id": "gpt-realtime-unsuffixed",
      "name": "GPT-Realtime",
      "from": 36,
      "to": 40,
      "then": 7.2457,
      "now": 7.2457,
      "group": null
    },
    {
      "id": "moshikaRl",
      "name": "Moshika-RL (Seamless)",
      "from": 38,
      "to": 41,
      "then": 6.915,
      "now": 6.915,
      "group": null
    },
    {
      "id": "grokThink2",
      "name": "Grok Voice Think Fast 2.0",
      "from": 39,
      "to": 42,
      "then": 6.7082,
      "now": 6.5832,
      "group": null
    },
    {
      "id": "ultra",
      "name": "Ultravox v0.7",
      "from": 37,
      "to": 43,
      "then": 6.9946,
      "now": 5.8411,
      "group": null
    },
    {
      "id": "avaZero",
      "name": "Ava Zero",
      "from": 40,
      "to": 44,
      "then": 5.8191,
      "now": 5.6806,
      "group": null
    },
    {
      "id": "gem4",
      "name": "Gemini 4 Live",
      "from": 46,
      "to": 44,
      "then": 4.1293,
      "now": 5.7076,
      "group": null
    },
    {
      "id": "kame",
      "name": "KAME",
      "from": 44,
      "to": 46,
      "then": 5.6199,
      "now": 5.6199,
      "group": null
    },
    {
      "id": "grokVtf1",
      "name": "Grok Voice Think Fast 1.0",
      "from": 47,
      "to": 47,
      "then": 3.5714,
      "now": 4.7187,
      "group": null
    },
    {
      "id": "elevenRtMax",
      "name": "Eleven Realtime v1",
      "from": 66,
      "to": 48,
      "then": 1.4286,
      "now": 4.4708,
      "group": null
    },
    {
      "id": "hydra11",
      "name": "Hydra 1.1",
      "from": 49,
      "to": 49,
      "then": 2.8571,
      "now": 4.3705,
      "group": null
    },
    {
      "id": "opalCk",
      "name": "Deepslate Opal",
      "from": 58,
      "to": 49,
      "then": 2.1429,
      "now": 4.3624,
      "group": null
    },
    {
      "id": "fullplex1",
      "name": "Fullplex 1",
      "from": 49,
      "to": 51,
      "then": 2.8571,
      "now": 4.3217,
      "group": null
    },
    {
      "id": "nova2sonic",
      "name": "Amazon Nova 2 Sonic",
      "from": 58,
      "to": 52,
      "then": 2.1429,
      "now": 4.1356,
      "group": null
    },
    {
      "id": "sophon-realtime-flash",
      "name": "Sophon-Realtime",
      "from": 58,
      "to": 52,
      "then": 2.1429,
      "now": 4.0971,
      "group": null
    },
    {
      "id": "higgsRt",
      "name": "Higgs Realtime",
      "from": 58,
      "to": 54,
      "then": 2.1429,
      "now": 4.0101,
      "group": null
    },
    {
      "id": "duplexCascade",
      "name": "DuplexCascade",
      "from": 47,
      "to": 55,
      "then": 3.5714,
      "now": 3.5714,
      "group": null
    },
    {
      "id": "avSeed10",
      "name": "Seed-Realtime-1.0",
      "from": 49,
      "to": 56,
      "then": 2.8571,
      "now": 2.8571,
      "group": null
    },
    {
      "id": "human1",
      "name": "Human-1",
      "from": 49,
      "to": 56,
      "then": 2.8571,
      "now": 2.8571,
      "group": null
    },
    {
      "id": "jMoshi",
      "name": "J-Moshi-ext",
      "from": 49,
      "to": 56,
      "then": 2.8571,
      "now": 2.8571,
      "group": null
    },
    {
      "id": "jpMoshi",
      "name": "LLM-jp-Moshi-v1",
      "from": 49,
      "to": 56,
      "then": 2.8571,
      "now": 2.8571,
      "group": null
    },
    {
      "id": "nem3Api",
      "name": "Nemotron 3 VoiceChat · API",
      "from": 49,
      "to": 56,
      "then": 2.8571,
      "now": 2.8571,
      "group": null
    },
    {
      "id": "q38",
      "name": "Qwen3.8-Omni-Flash-Realtime",
      "from": 49,
      "to": 56,
      "then": 2.8571,
      "now": 2.8571,
      "group": null
    },
    {
      "id": "haru4",
      "name": "Haru-4B",
      "from": 58,
      "to": 62,
      "then": 2.1429,
      "now": 2.6314,
      "group": null
    },
    {
      "id": "miniOmni2",
      "name": "Mini-Omni2",
      "from": 58,
      "to": 63,
      "then": 2.1429,
      "now": 2.3534,
      "group": null
    },
    {
      "id": "voilaAutonomous",
      "name": "Voila-Autonomous Preview",
      "from": 57,
      "to": 64,
      "then": 2.2786,
      "now": 2.2786,
      "group": null
    },
    {
      "id": "aura",
      "name": "AURA",
      "from": 58,
      "to": 65,
      "then": 2.1429,
      "now": 2.1429,
      "group": null
    },
    {
      "id": "synthExpressLive",
      "name": "Synthesia Express-Live",
      "from": 58,
      "to": 65,
      "then": 2.1429,
      "now": 2.1429,
      "group": null
    },
    {
      "id": "rightNowV0",
      "name": "RightNow Duplex v0",
      "from": 68,
      "to": 67,
      "then": 0.7143,
      "now": 1.6231,
      "group": null
    },
    {
      "id": "l3voice",
      "name": "L3Voice-4B",
      "from": 66,
      "to": 68,
      "then": 1.4286,
      "now": 1.4286,
      "group": null
    },
    {
      "id": "fActor",
      "name": "F-Actor",
      "from": 68,
      "to": 69,
      "then": 0.7143,
      "now": 0.7143,
      "group": null
    },
    {
      "id": "fishLive3",
      "name": "Fish Audio Live 3",
      "from": 68,
      "to": 69,
      "then": 0.7143,
      "now": 0.7143,
      "group": null
    },
    {
      "id": "gptlive11",
      "name": "GPT-Live-1.1",
      "from": 68,
      "to": 69,
      "then": 0.7143,
      "now": 0.7143,
      "group": null
    },
    {
      "id": "nova25Sonic",
      "name": "Amazon Nova 2.5 Sonic",
      "from": 68,
      "to": 69,
      "then": 0.7143,
      "now": 0.7143,
      "group": null
    }
  ],
  "masking": {
    "testedReleases": 48,
    "oneBehavior": 10,
    "noPerformance": 14,
    "masks": 293,
    "rewardedMasks": 135,
    "rewardedReleases": 48,
    "fixedGains": 0,
    "fixedTies": 10,
    "medianBestGain": 6.62056,
    "maximumGain": 30.9225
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
      "rank": 15,
      "direct": 20.6389,
      "directRank": 18,
      "bounds": {
        "id": "lychee",
        "rank": 15,
        "score": 22.81843,
        "low": 20.63886,
        "high": 23.35314,
        "best": 14,
        "worst": 18
      }
    },
    {
      "id": "bayling",
      "score": 8.312,
      "rank": 38,
      "direct": 6.6155,
      "directRank": 41,
      "bounds": {
        "id": "bayling",
        "rank": 38,
        "score": 8.31196,
        "low": 6.61553,
        "high": 9.32982,
        "best": 33,
        "worst": 41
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
      "title": "AdaptDuplex",
      "url": "https://arxiv.org/html/2609.29217v3#A5.T18",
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
    "crossStudy": 59,
    "crossStudyWins": 1,
    "apparentWins": 11,
    "registeredEndpoints": 1320,
    "sourceCellsChecked": 1935,
    "studyRoutes": 685,
    "knownContracts": 67,
    "screened": 102,
    "missing": 65,
    "noKnownConflict": 102,
    "fourLineagesInOneCohort": 55,
    "mixedCohorts": 69
  },
  "followUps": [
    {
      "bridge": "transferCandorFromSynthetic",
      "reference": "2026.12.12.2",
      "review": true,
      "attempted": 9,
      "previous": {
        "n": 20,
        "studies": 6,
        "lineages": 6,
        "prediction": 6.09722,
        "copy": 10.91111,
        "trainingMean": 23.78462,
        "gain": 4.81389,
        "beatsBoth": true
      },
      "fresh": {
        "n": 8,
        "studies": 3,
        "lineages": 3,
        "prediction": 10.5,
        "copy": 9.36667,
        "trainingMean": 25.29643,
        "gain": -1.13333,
        "beatsBoth": false
      },
      "combined": {
        "n": 28,
        "studies": 9,
        "lineages": 7,
        "prediction": 7.56481,
        "copy": 10.3963,
        "trainingMean": 24.28855,
        "gain": 2.83148,
        "beatsBoth": true
      },
      "byProvider": {
        "n": 8,
        "studies": 3,
        "lineages": 6,
        "prediction": 10.22778,
        "copy": 8.51111,
        "trainingMean": 21.16653,
        "gain": -1.71667,
        "beatsBoth": false,
        "abstentions": 1
      },
      "overlap": {
        "historicalAliases": {
          "kyutai-fdb1/PersonaPlex": "pers",
          "kyutai-fdb1/PersonaPlex + RL (Seamless)": "personaRl"
        },
        "priorModel": {
          "attempted": 3,
          "ids": [
            "f10-listen/pers",
            "f10-listen/personaRl",
            "f10-steerable/pers"
          ],
          "n": 3,
          "studies": 2,
          "lineages": 1,
          "prediction": 4.95,
          "copy": 4.75,
          "trainingMean": 27.65,
          "gain": -0.2,
          "beatsBoth": false
        },
        "unseenModel": {
          "attempted": 6,
          "ids": [
            "f10-adapt/mini",
            "f10-adapt/avDuplexOmni",
            "f10-listen/mosko",
            "f10-steerable/raonChat",
            "f10-kame-nano/kame",
            "f10-kame-gemma/kame"
          ],
          "n": 5,
          "studies": 2,
          "lineages": 3,
          "prediction": 11.925,
          "copy": 13.175,
          "trainingMean": 33.88214,
          "gain": 1.25,
          "beatsBoth": true
        },
        "unseenLineage": {
          "attempted": 1,
          "ids": [
            "f10-steerable/raonChat"
          ],
          "n": 1,
          "studies": 1,
          "lineages": 1,
          "prediction": 23.5,
          "copy": 23,
          "trainingMean": 53.12857,
          "gain": -0.5,
          "beatsBoth": false
        }
      },
      "abstentions": 1,
      "perStudy": [
        {
          "study": "arxiv:2609.29217",
          "url": "https://arxiv.org/html/2609.29217v3#A5.T18",
          "attempted": 2,
          "n": 2,
          "studies": 1,
          "lineages": 1,
          "prediction": 10.6,
          "copy": 10.6,
          "trainingMean": 18.3,
          "gain": 0,
          "beatsBoth": false
        },
        {
          "study": "arxiv:2610.12214",
          "url": "https://arxiv.org/html/2610.12214v1#S5.T1",
          "attempted": 3,
          "n": 2,
          "studies": 1,
          "lineages": 1,
          "prediction": 7.8,
          "copy": 1.9,
          "trainingMean": 7.85,
          "gain": -5.9,
          "beatsBoth": false
        },
        {
          "study": "arxiv:2610.12201",
          "url": "https://arxiv.org/html/2610.12201v1#S3.T1",
          "attempted": 4,
          "n": 4,
          "studies": 1,
          "lineages": 2,
          "prediction": 13.1,
          "copy": 15.6,
          "trainingMean": 49.73929,
          "gain": 2.5,
          "beatsBoth": true
        }
      ],
      "perBatch": [
        {
          "revision": "2026.12.12.3",
          "attempted": 9,
          "n": 8,
          "studies": 3,
          "lineages": 3,
          "prediction": 10.5,
          "copy": 9.36667,
          "trainingMean": 25.29643,
          "gain": -1.13333,
          "beatsBoth": false
        }
      ],
      "latest": {
        "revision": "2026.12.12.3",
        "attempted": 9,
        "n": 8,
        "studies": 3,
        "lineages": 3,
        "prediction": 10.5,
        "copy": 9.36667,
        "trainingMean": 25.29643,
        "gain": -1.13333,
        "beatsBoth": false
      },
      "freshCI": [
        -5.9,
        1.66667
      ],
      "pooledCI": [
        0.00407,
        5.48704
      ],
      "additions": [
        {
          "study": "f10-adapt",
          "url": "https://arxiv.org/html/2609.29217v3#A5.T18",
          "before": 7.1854,
          "after": 7.1854,
          "n": 26
        },
        {
          "study": "f10-listen",
          "url": "https://arxiv.org/html/2610.12214v1#S5.T1",
          "before": 7.5354,
          "after": 7.5354,
          "n": 26
        },
        {
          "study": "f10-steerable",
          "url": "https://arxiv.org/html/2610.12201v1#S3.T1",
          "before": 6.8729,
          "after": 6.8729,
          "n": 24
        }
      ]
    }
  ],
  "repeatChanges": 4,
  "controls": [
    {
      "id": "amphion-fdb1",
      "url": "https://arxiv.org/html/2612.13684v1#S5.T2",
      "n": 15,
      "missing": 1,
      "prediction": 11.175,
      "source": 12.45682,
      "trainingMean": 16.68247
    },
    {
      "id": "f10-raon",
      "url": "https://arxiv.org/html/2605.23912v1#S5.T6",
      "n": 5,
      "missing": 0,
      "prediction": 12.2625,
      "source": 9.6625,
      "trainingMean": 8.65952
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
