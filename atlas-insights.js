// Rebuild with node scripts/build-insights.cjs --write after both release audits.
globalThis.atlasInsights = {
  "panelUse": {
    "cekura-eq-additions": "linked",
    "cekura-eq-settings": "context",
    "cekura-red-timing-updated": "timing",
    "ck-turn2-settings": "context",
    "ck-turn2-private": "report",
    "ck-turn2-private-cut": "report",
    "ck-turn2-private-moments": "context",
    "ck-turn2-private-paired": "paired",
    "ck-turn2-public": "report",
    "ck-turn2-public-cut": "report",
    "ck-turn2-public-moments": "context",
    "ck-turn2-public-paired": "paired",
    "fish-a1": "linked",
    "fish-a2": "linked",
    "fish-a3": "context",
    "fish-b1": "linked",
    "fish-b2": "linked",
    "fish-b3": "context",
    "liveact-fdb3": "linked",
    "liveact-fdb15": "linked",
    "liveact-fdb1": "linked",
    "liveact-voicebench": "modality",
    "liveact-tool-sweep": "diagnostic",
    "liveact-clock": "timing",
    "d2omni-replay": "linked",
    "d2omni-intervals": "uncertainty",
    "d2omni-paper-turn": "report",
    "d2omni-paper-overlap": "report",
    "d2omni-avqa": "modality",
    "d2omni-matching": "modality",
    "d2omni-steps": "timing",
    "anchor-speech": "report",
    "anchor-fdb15": "linked",
    "anchor-fdb15-v1": "report",
    "anchor-channels": "harness",
    "anchor-counting": "report",
    "anchor-walkthrough": "report",
    "joi-one-fdb": "report",
    "duplexgui-v2-base": "harness",
    "duplexgui-v2-pooled": "uncertainty",
    "streamrua-v2-override": "harness",
    "streamrua-v2-movement": "timing",
    "streamrua-v2-streaming": "timing",
    "next-systems": "harness",
    "next-overlap": "harness",
    "next-grounding": "harness",
    "next-sandbox": "harness",
    "next-stress": "harness",
    "next-vad": "turn-components",
    "next-asr": "turn-components",
    "next-subset": "turn-components",
    "next-end": "turn-components",
    "next-yield": "turn-components",
    "next-feedback": "turn-components",
    "next-audio": "turn-components",
    "next-text": "turn-components",
    "next-component-tools": "harness",
    "next-forms": "harness",
    "next-disposition": "harness",
    "bandera-av": "linked",
    "bandera-omni": "report",
    "bandera-remind": "report",
    "bandera-remind-control": "harness",
    "bandera-visual": "harness",
    "bandera-stop": "timing",
    "bandera-bba": "report",
    "bandera-eot": "turn-components",
    "cua-human": "harness",
    "cua-items": "harness",
    "cua-dimensions": "harness",
    "cua-delivered": "harness",
    "cua-adjust": "harness",
    "cua-order": "paired",
    "cua-web": "harness",
    "cua-mac": "harness",
    "cua-action": "timing",
    "cua-keep": "paired",
    "cua-ci": "uncertainty",
    "cua-delta": "uncertainty",
    "cue-main": "report",
    "cue-text": "harness",
    "cue-voice": "harness",
    "cue-human": "paired",
    "cue-teacher": "harness",
    "cue-voicebench": "harness",
    "cue-pairs": "paired",
    "movens-joint-move": "report",
    "movens-joint-answer": "report",
    "movens-agreement": "uncertainty",
    "movens-sessions": "report",
    "movens-ci": "uncertainty",
    "movens-routing": "harness",
    "movens-roma-speech": "harness",
    "movens-roma-answers": "harness",
    "neo-mac": "harness",
    "neo-tool": "timing",
    "joi-one-schedule": "timing",
    "joi-one-wait": "timing",
    "duplexturn-v2-labels": "turn-components",
    "duplexturn-v2-grid": "turn-components",
    "duplexturn-v2-echo": "turn-components",
    "duplexturn-v2-turn": "turn-components",
    "duplexturn-v2-auc": "turn-components",
    "duplexturn-v2-nano": "timing",
    "duplexturn-v2-gpu": "timing",
    "eot-official-ar": "turn-components",
    "eot-official-de": "turn-components",
    "eot-official-en": "turn-components",
    "eot-official-es": "turn-components",
    "eot-official-fr": "turn-components",
    "eot-official-hi": "turn-components",
    "eot-official-id": "turn-components",
    "eot-official-it": "turn-components",
    "eot-official-ja": "turn-components",
    "eot-official-ko": "turn-components",
    "eot-official-nl": "turn-components",
    "eot-official-pt": "turn-components",
    "eot-official-tr": "turn-components",
    "eot-official-zh": "turn-components",
    "eot-official-subsets": "turn-components",
    "mini55-duplex": "linked",
    "omniliveact": "linked",
    "mini55-simplex-av": "linked",
    "mini55-audio": "diagnostic",
    "c3-full": "report",
    "c3-counts": "context",
    "c3-judges": "alternative",
    "c3-context": "diagnostic",
    "c3-sglang": "harness",
    "c3-vllm": "harness",
    "c3-mini": "context",
    "mini-910c-stream": "timing",
    "mini-910c-tail": "diagnostic",
    "mini-910c-wer": "diagnostic",
    "mini-910c-memory": "diagnostic",
    "mini-duplex-clock": "timing",
    "venus-tool-memory": "harness",
    "rightnow-runtime": "turn-components",
    "rightnow-parity": "turn-components",
    "rightnow-replay": "turn-components",
    "taste-fdb1": "linked",
    "lws-fdb1": "linked",
    "taste-questions": "linked",
    "taste-ttfa": "timing",
    "taste-vstyle": "linked",
    "lws-voicebench": "linked",
    "lws-uro": "diagnostic",
    "lws-reason": "harness",
    "lws-writing": "harness",
    "higgs-preview": "report",
    "alice-components": "diagnostic",
    "alice-agent-tests": "harness",
    "moss-mu-bench": "linked",
    "cekura-eq-components": "linked",
    "fish-tws-quality": "harness",
    "fish-tws-timing": "timing",
    "fish-tws-workloads": "timing",
    "cekura-red-audit": "diagnostic",
    "cekura-red-timing": "timing",
    "fdb-backchannel-count": "context",
    "alice-fdb1": "linked",
    "alice-overlap": "linked",
    "alice-tools": "linked",
    "alice-judges": "linked",
    "alice-dialogue": "context",
    "alice-audio": "linked",
    "alice-tau": "linked",
    "alice-ja": "linked",
    "alice-audio-splits": "context",
    "alice-companion": "diagnostic",
    "alice-precision": "diagnostic",
    "alice-tts": "modality",
    "alice-tts-ja": "modality",
    "alice-intensity": "modality",
    "sage-audio": "linked",
    "sage-delegation": "linked",
    "sage-video": "linked",
    "aicc-fixed": "harness",
    "aicc-behavior": "harness",
    "aicc-followups": "context",
    "aicc-schedule": "harness",
    "aicc-cutoffs": "context",
    "duplexkv-policies": "diagnostic",
    "duplexkv-backbone": "diagnostic",
    "duplexkv-memory": "diagnostic",
    "duplex-qwen-collision": "paired",
    "dual-audio-branch": "context",
    "dual-audio-state": "diagnostic",
    "dual-audio-oracle": "diagnostic",
    "dual-audio-conditions": "context",
    "babel-wan": "timing",
    "movens-speech": "report",
    "movens-speech-n": "context",
    "movens-motion": "report",
    "movens-motion-n": "context",
    "movens-answers": "context",
    "movens-joint": "harness",
    "duplexturn-21": "turn-components",
    "duplexturn-echo": "turn-components",
    "duplexturn-oto": "turn-components",
    "duplexturn-21-dev": "turn-components",
    "oak-decisions": "turn-components",
    "oak-stops": "turn-components",
    "oak-timing": "timing",
    "oak-asr": "turn-components",
    "noise-fastreflex": "turn-components",
    "noise-focus": "diagnostic",
    "noise-tse": "diagnostic",
    "noise-fdb": "turn-components",
    "rwkv-control": "turn-components",
    "live12-voice": "linked",
    "live12-video": "linked",
    "duplexact-qwen-examples": "diagnostic",
    "familiar-qa": "linked",
    "familiar-calls": "linked",
    "familiar-timing": "linked",
    "roark-s2s": "linked",
    "roark-overlap": "linked",
    "roark-clocks": "timing",
    "roark-judges": "uncertainty",
    "roark-conditions": "context",
    "ears-summary": "modality",
    "ears-accuracy": "modality",
    "ears-calibration": "modality",
    "ears-incomplete": "context",
    "issen-turn-dev": "turn-components",
    "duplexturn-eot": "turn-components",
    "duplexturn-dev": "turn-components",
    "duplex-noise-modules": "diagnostic",
    "hiepvoice-s5": "turn-components",
    "hiepvoice-stream": "timing",
    "familiar-conversion": "diagnostic",
    "familiar-serving": "timing",
    "indic-pause-policy": "turn-components",
    "indic-pause-auc": "turn-components",
    "indic-pause-lang": "turn-components",
    "indic-pause-codec": "turn-components",
    "cekura-ck-task-counts": "context",
    "cekura-ck-task-tools": "context",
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
    "tau-voice": "linked",
    "video-fdb-perception-v15": "context",
    "video-fdb-generation-v15": "context",
    "aa-voice-versions": "report",
    "aa-conversation-details": "linked",
    "fish-atd-fdb1": "linked",
    "fish-atd-fdb15": "linked",
    "fish-atd-serving": "timing",
    "fish-atd-events": "turn-components",
    "fish-atd-languages": "turn-components",
    "fish-atd-noise": "turn-components",
    "fish-atd-quiet": "context",
    "fish-atd-lines": "diagnostic",
    "bridge-duplex-dialogue": "linked",
    "bridge-duplex-judges": "diagnostic",
    "bridge-duplex-fdb1": "linked",
    "bridge-duplex-fdb15": "linked",
    "crm-voice-settings": "harness",
    "crm-voice-judges": "diagnostic",
    "crm-voice-results": "linked",
    "turnbench-v2-submissions": "turn-components",
    "hume-voiceeq-sts": "linked",
    "hume-voiceeq-method": "context",
    "hume-voiceeq-original": "harness",
    "liveav-index": "report",
    "liveav-scenarios": "report",
    "liveav-diagnostics": "diagnostic",
    "liveav-image-settings": "selection",
    "liveav-moments": "linked",
    "gemini-aa-crosscheck": "context",
    "gemini-launch-fdb": "linked",
    "gemini-launch-sierra": "context",
    "gemini-launch-liveav": "context",
    "lingx-live-release": "linked",
    "fish-mini-aa": "context",
    "fish-mini-v1": "diagnostic",
    "fish-mini-audio": "modality",
    "fish-mini-challenge": "modality",
    "fish-mini-judges": "uncertainty",
    "fish-mini-rubrics": "diagnostic",
    "ihbench-summary": "report",
    "ihbench-recovery": "diagnostic",
    "ihbench-audio": "paired",
    "ihbench-raters": "uncertainty",
    "ihbench-mix": "harness",
    "mini-phone-e2e": "timing",
    "mini-phone-modules": "timing",
    "mini-phone-vision": "diagnostic",
    "realtimeturn-prediction": "turn-components",
    "realtimeturn-policy": "turn-components",
    "realtimeturn-listeners": "uncertainty",
    "realtimeturn-cpu": "timing",
    "realtimeturn-dev": "turn-components",
    "duplexgui-1": "report",
    "duplexgui-2": "diagnostic",
    "duplexgui-3": "diagnostic",
    "duplexgui-4": "diagnostic",
    "duplexgui-5": "timing",
    "duplexgui-6": "diagnostic",
    "duplexgui-7": "diagnostic",
    "duplexgui-8": "diagnostic",
    "duplexgui-9": "diagnostic",
    "duplexgui-10": "diagnostic",
    "duplexgui-11": "diagnostic",
    "duplexgui-12": "diagnostic",
    "duplexgui-13": "diagnostic",
    "duplexgui-14": "diagnostic",
    "duplexgui-15": "diagnostic",
    "duplexgui-16": "diagnostic",
    "duplexgui-17": "diagnostic",
    "duplexgui-18": "diagnostic",
    "duplexgui-19": "diagnostic",
    "duplexgui-20": "diagnostic",
    "duplexgui-21": "uncertainty",
    "duplexgui-22": "uncertainty",
    "streamrua-streaming": "timing",
    "streamrua-override": "context",
    "skydive-service": "timing",
    "skydive-fdb3": "report",
    "skydive-emotion": "modality",
    "skydive-asr": "modality",
    "skydive-tts": "modality",
    "amphion-voicecontrol": "diagnostic",
    "polyplex-audio": "diagnostic",
    "duplex-qwen-opener": "diagnostic",
    "plato-duplex": "diagnostic",
    "trelis-barge-dev": "diagnostic",
    "trelis-text-1-precision": "diagnostic",
    "trelis-text-1-probes": "diagnostic",
    "trelis-text-2-precision": "diagnostic",
    "trelis-text-2-probes": "diagnostic",
    "trelis-text-nano-precision": "diagnostic",
    "trelis-text-nano-probes": "diagnostic"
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
  "policies": [
    "mixed/mean",
    "mixed/latest",
    "measured/mean",
    "measured/latest"
  ],
  "stability": {
    "aliceLive": {
      "views": [
        1,
        1,
        1,
        1
      ],
      "records": [
        "aliceLive-fdb",
        "aliceLive-fdb",
        "aliceLive-fdb",
        "aliceLive-fdb"
      ],
      "withdrawal": [
        1,
        10
      ],
      "absent": 1,
      "reverse": 1
    },
    "gemini-3-1-flash-live-preview": {
      "views": [
        2,
        2,
        2,
        2
      ],
      "records": [
        "gem31",
        "gem31",
        "gem31",
        "gem31"
      ],
      "withdrawal": [
        1,
        36
      ],
      "absent": 0,
      "reverse": 2
    },
    "rt15": {
      "views": [
        3,
        3,
        3,
        3
      ],
      "records": [
        "rt15",
        "rt15",
        "rt15",
        "rt15"
      ],
      "withdrawal": [
        2,
        47
      ],
      "absent": 0,
      "reverse": 3
    },
    "qaudio": {
      "views": [
        4,
        4,
        4,
        4
      ],
      "records": [
        "qaudio",
        "qaudio",
        "qaudio",
        "qaudio"
      ],
      "withdrawal": [
        3,
        36
      ],
      "absent": 0,
      "reverse": 4
    },
    "gemini-3-8-live": {
      "views": [
        5,
        5,
        5,
        5
      ],
      "records": [
        "gem38",
        "gem38",
        "gem38",
        "gem38"
      ],
      "withdrawal": [
        4,
        48
      ],
      "absent": 0,
      "reverse": 5
    },
    "rt2": {
      "views": [
        6,
        6,
        6,
        6
      ],
      "records": [
        "rt2",
        "rt2",
        "rt2",
        "rt2"
      ],
      "withdrawal": [
        4,
        6
      ],
      "absent": 0,
      "reverse": 6
    },
    "qao30": {
      "views": [
        7,
        7,
        7,
        7
      ],
      "records": [
        "qao30",
        "qao30",
        "qao30",
        "qao30"
      ],
      "withdrawal": [
        5,
        15
      ],
      "absent": 0,
      "reverse": 8
    },
    "fishRealtimeMini": {
      "views": [
        8,
        8,
        8,
        8
      ],
      "records": [
        "fishRealtimeMini",
        "fishRealtimeMini",
        "fishRealtimeMini",
        "fishRealtimeMini"
      ],
      "withdrawal": [
        6,
        65
      ],
      "absent": 0,
      "reverse": 9
    },
    "mini": {
      "views": [
        9,
        14,
        9,
        14
      ],
      "records": [
        "mini",
        "mini",
        "mini",
        "mini"
      ],
      "withdrawal": [
        6,
        15
      ],
      "absent": 0,
      "reverse": 21
    },
    "mossLive": {
      "views": [
        10,
        9,
        10,
        9
      ],
      "records": [
        "mossLive",
        "mossLive",
        "mossLive",
        "mossLive"
      ],
      "withdrawal": [
        7,
        10
      ],
      "absent": 1,
      "reverse": 10
    },
    "grok3": {
      "views": [
        11,
        10,
        11,
        10
      ],
      "records": [
        "grok3",
        "grok3",
        "grok3",
        "grok3"
      ],
      "withdrawal": [
        9,
        39
      ],
      "absent": 0,
      "reverse": 11
    },
    "step": {
      "views": [
        12,
        11,
        12,
        11
      ],
      "records": [
        "step",
        "step",
        "step",
        "step"
      ],
      "withdrawal": [
        10,
        19
      ],
      "absent": 0,
      "reverse": 7
    },
    "gptlive": {
      "views": [
        13,
        13,
        13,
        13
      ],
      "records": [
        "gptlive-openmoss",
        "gptlive-openmoss",
        "gptlive-openmoss",
        "gptlive-openmoss"
      ],
      "withdrawal": [
        8,
        17
      ],
      "absent": 0,
      "reverse": 12
    },
    "rt21": {
      "views": [
        14,
        15,
        14,
        15
      ],
      "records": [
        "rt21-openmoss",
        "rt21-openmoss",
        "rt21-openmoss",
        "rt21-openmoss"
      ],
      "withdrawal": [
        9,
        15
      ],
      "absent": 0,
      "reverse": 13
    },
    "lingLive1": {
      "views": [
        15,
        16,
        15,
        16
      ],
      "records": [
        "lingLive1",
        "lingLive1",
        "lingLive1",
        "lingLive1"
      ],
      "withdrawal": [
        12,
        72
      ],
      "absent": 0,
      "reverse": 14
    },
    "gemLive1": {
      "views": [
        16,
        17,
        16,
        17
      ],
      "records": [
        "gemLive1",
        "gemLive1",
        "gemLive1",
        "gemLive1"
      ],
      "withdrawal": [
        13,
        69
      ],
      "absent": 0,
      "reverse": 15
    },
    "seed": {
      "views": [
        17,
        19,
        17,
        19
      ],
      "records": [
        "seed",
        "seed",
        "seed",
        "seed"
      ],
      "withdrawal": [
        10,
        18
      ],
      "absent": 1,
      "reverse": 17
    },
    "sophon29v2": {
      "views": [
        18,
        20,
        18,
        20
      ],
      "records": [
        "sophon29v2",
        "sophon29v2",
        "sophon29v2",
        "sophon29v2"
      ],
      "withdrawal": [
        11,
        54
      ],
      "absent": 0,
      "reverse": 18
    },
    "pers": {
      "views": [
        19,
        18,
        19,
        18
      ],
      "records": [
        "pers",
        "pers",
        "pers",
        "pers"
      ],
      "withdrawal": [
        12,
        35
      ],
      "absent": 0,
      "reverse": 16
    },
    "gptlive12": {
      "views": [
        19,
        21,
        19,
        21
      ],
      "records": [
        "gptlive12-high",
        "gptlive12-high",
        "gptlive12-high",
        "gptlive12-high"
      ],
      "withdrawal": [
        17,
        34
      ],
      "absent": 0,
      "reverse": 19
    },
    "gem4": {
      "views": [
        21,
        22,
        21,
        22
      ],
      "records": [
        "gem4",
        "gem4",
        "gem4",
        "gem4"
      ],
      "withdrawal": [
        19,
        25
      ],
      "absent": 0,
      "reverse": 20
    },
    "gander": {
      "views": [
        22,
        23,
        22,
        23
      ],
      "records": [
        "gander",
        "gander",
        "gander",
        "gander"
      ],
      "withdrawal": [
        13,
        39
      ],
      "absent": 0,
      "reverse": 30
    },
    "freeze": {
      "views": [
        23,
        12,
        23,
        12
      ],
      "records": [
        "freeze",
        "freeze",
        "freeze",
        "freeze"
      ],
      "withdrawal": [
        14,
        38
      ],
      "absent": 0,
      "reverse": 25
    },
    "museVoice": {
      "views": [
        24,
        24,
        24,
        24
      ],
      "records": [
        "museVoice",
        "museVoice",
        "museVoice",
        "museVoice"
      ],
      "withdrawal": [
        21,
        75
      ],
      "absent": 0,
      "reverse": 22
    },
    "elevenRtMax": {
      "views": [
        25,
        25,
        25,
        25
      ],
      "records": [
        "elevenRtMax-aa-max",
        "elevenRtMax-aa-max",
        "elevenRtMax-aa-max",
        "elevenRtMax-aa-max"
      ],
      "withdrawal": [
        22,
        77
      ],
      "absent": 0,
      "reverse": 24
    },
    "amphion-live-1-0": {
      "views": [
        26,
        26,
        26,
        26
      ],
      "records": [
        "amphionLive9b",
        "amphionLive9b",
        "amphionLive9b",
        "amphionLive9b"
      ],
      "withdrawal": [
        17,
        36
      ],
      "absent": 0,
      "reverse": 23
    },
    "realtime-venus": {
      "views": [
        27,
        30,
        27,
        30
      ],
      "records": [
        "va",
        "va",
        "va",
        "va"
      ],
      "withdrawal": [
        18,
        30
      ],
      "absent": 0,
      "reverse": 31
    },
    "gpt-realtime-unsuffixed": {
      "views": [
        28,
        27,
        28,
        27
      ],
      "records": [
        "rtMiniOct",
        "rtMiniOct",
        "rtMiniOct",
        "rtMiniOct"
      ],
      "withdrawal": [
        25,
        54
      ],
      "absent": 0,
      "reverse": 27
    },
    "mossLive11": {
      "views": [
        28,
        27,
        28,
        27
      ],
      "records": [
        "mossLive11",
        "mossLive11",
        "mossLive11",
        "mossLive11"
      ],
      "withdrawal": [
        19,
        28
      ],
      "absent": 1,
      "reverse": 27
    },
    "higgsRt": {
      "views": [
        30,
        29,
        30,
        29
      ],
      "records": [
        "higgsRt",
        "higgsRt",
        "higgsRt",
        "higgsRt"
      ],
      "withdrawal": [
        27,
        60
      ],
      "absent": 0,
      "reverse": 29
    },
    "nem11": {
      "views": [
        31,
        31,
        31,
        31
      ],
      "records": [
        "nem11",
        "nem11",
        "nem11",
        "nem11"
      ],
      "withdrawal": [
        20,
        31
      ],
      "absent": 0,
      "reverse": 39
    },
    "lychee": {
      "views": [
        32,
        32,
        39,
        39
      ],
      "records": [
        "lychee",
        "lychee",
        "lychee",
        "lychee"
      ],
      "withdrawal": [
        28,
        56
      ],
      "absent": 0,
      "reverse": 44
    },
    "liveAct": {
      "views": [
        33,
        33,
        32,
        32
      ],
      "records": [
        "liveAct-voice",
        "liveAct-voice",
        "liveAct-voice",
        "liveAct-voice"
      ],
      "withdrawal": [
        21,
        32
      ],
      "absent": 1,
      "reverse": 32
    },
    "higgs15": {
      "views": [
        34,
        34,
        33,
        33
      ],
      "records": [
        "higgs15",
        "higgs15",
        "higgs15",
        "higgs15"
      ],
      "withdrawal": [
        22,
        75
      ],
      "absent": 0,
      "reverse": 33
    },
    "opalCk": {
      "views": [
        35,
        35,
        34,
        34
      ],
      "records": [
        "opalCk",
        "opalCk",
        "opalCk",
        "opalCk"
      ],
      "withdrawal": [
        30,
        60
      ],
      "absent": 0,
      "reverse": 34
    },
    "q35FlashRealtime": {
      "views": [
        36,
        36,
        35,
        35
      ],
      "records": [
        "q35PlusRealtime",
        "q35PlusRealtime",
        "q35PlusRealtime",
        "q35PlusRealtime"
      ],
      "withdrawal": [
        27,
        56
      ],
      "absent": 0,
      "reverse": 36
    },
    "seedDuplex30": {
      "views": [
        36,
        36,
        35,
        35
      ],
      "records": [
        "seedDuplex30",
        "seedDuplex30",
        "seedDuplex30",
        "seedDuplex30"
      ],
      "withdrawal": [
        23,
        35
      ],
      "absent": 1,
      "reverse": 36
    },
    "sageInteraction": {
      "views": [
        38,
        38,
        37,
        37
      ],
      "records": [
        "sageInteraction-fish",
        "sageInteraction-fish",
        "sageInteraction-fish",
        "sageInteraction-fish"
      ],
      "withdrawal": [
        24,
        37
      ],
      "absent": 0,
      "reverse": 38
    },
    "moshikaRl": {
      "views": [
        39,
        39,
        38,
        38
      ],
      "records": [
        "moshikaRl",
        "moshikaRl",
        "moshikaRl",
        "moshikaRl"
      ],
      "withdrawal": [
        26,
        59
      ],
      "absent": 0,
      "reverse": 40
    },
    "duplexCascade": {
      "views": [
        40,
        40,
        39,
        39
      ],
      "records": [
        "duplexCascade",
        "duplexCascade",
        "duplexCascade",
        "duplexCascade"
      ],
      "withdrawal": [
        28,
        40
      ],
      "absent": 1,
      "reverse": 42
    },
    "personaRl": {
      "views": [
        41,
        42,
        41,
        42
      ],
      "records": [
        "personaRl",
        "personaRl",
        "personaRl",
        "personaRl"
      ],
      "withdrawal": [
        30,
        42
      ],
      "absent": 0,
      "reverse": 34
    },
    "gpt4o": {
      "views": [
        42,
        43,
        42,
        43
      ],
      "records": [
        "gpt4o",
        "gpt4o",
        "gpt4o",
        "gpt4o"
      ],
      "withdrawal": [
        36,
        49
      ],
      "absent": 0,
      "reverse": 41
    },
    "moshiRag": {
      "views": [
        43,
        40,
        43,
        39
      ],
      "records": [
        "moshiRag",
        "moshiRag",
        "moshiRag",
        "moshiRag"
      ],
      "withdrawal": [
        31,
        46
      ],
      "absent": 0,
      "reverse": 43
    },
    "raonChat": {
      "views": [
        44,
        44,
        44,
        44
      ],
      "records": [
        "raonChat",
        "raonChat",
        "raonChat",
        "raonChat"
      ],
      "withdrawal": [
        36,
        53
      ],
      "absent": 0,
      "reverse": 25
    },
    "gem20": {
      "views": [
        45,
        45,
        45,
        45
      ],
      "records": [
        "gem20",
        "gem20",
        "gem20",
        "gem20"
      ],
      "withdrawal": [
        32,
        65
      ],
      "absent": 0,
      "reverse": 45
    },
    "duplexomni": {
      "views": [
        46,
        46,
        46,
        46
      ],
      "records": [
        "avDuplexOmni",
        "avDuplexOmni",
        "avDuplexOmni",
        "avDuplexOmni"
      ],
      "withdrawal": [
        33,
        72
      ],
      "absent": 0,
      "reverse": 46
    },
    "gemDuplex1": {
      "views": [
        47,
        47,
        47,
        47
      ],
      "records": [
        "gemDuplex1",
        "gemDuplex1",
        "gemDuplex1",
        "gemDuplex1"
      ],
      "withdrawal": [
        40,
        49
      ],
      "absent": 0,
      "reverse": 48
    },
    "mini55": {
      "views": [
        48,
        48,
        48,
        48
      ],
      "records": [
        "mini55-duplex",
        "mini55-duplex",
        "mini55-duplex",
        "mini55-duplex"
      ],
      "withdrawal": [
        35,
        48
      ],
      "absent": 1,
      "reverse": 49
    },
    "gptlive11": {
      "views": [
        49,
        49,
        49,
        49
      ],
      "records": [
        "gptlive11-release",
        "gptlive11-release",
        "gptlive11-release",
        "gptlive11-release"
      ],
      "withdrawal": [
        37,
        71
      ],
      "absent": 0,
      "reverse": 50
    },
    "kyutai-moshi": {
      "views": [
        50,
        50,
        50,
        50
      ],
      "records": [
        "moska",
        "moska",
        "moska",
        "moska"
      ],
      "withdrawal": [
        38,
        54
      ],
      "absent": 0,
      "reverse": 47
    },
    "gptlive12quip": {
      "views": [
        51,
        51,
        51,
        51
      ],
      "records": [
        "gptlive12quip-release",
        "gptlive12quip-release",
        "gptlive12quip-release",
        "gptlive12quip-release"
      ],
      "withdrawal": [
        41,
        51
      ],
      "absent": 1,
      "reverse": 51
    },
    "q38": {
      "views": [
        52,
        52,
        52,
        52
      ],
      "records": [
        "q38-sage",
        "q38-sage",
        "q38-sage",
        "q38-sage"
      ],
      "withdrawal": [
        42,
        59
      ],
      "absent": 0,
      "reverse": 52
    },
    "awaken": {
      "views": [
        53,
        53,
        53,
        53
      ],
      "records": [
        "awaken",
        "awaken",
        "awaken",
        "awaken"
      ],
      "withdrawal": [
        43,
        53
      ],
      "absent": 1,
      "reverse": 53
    },
    "gem25": {
      "views": [
        54,
        54,
        54,
        54
      ],
      "records": [
        "gem25",
        "gem25",
        "gem25",
        "gem25"
      ],
      "withdrawal": [
        44,
        60
      ],
      "absent": 0,
      "reverse": 55
    },
    "sonic": {
      "views": [
        55,
        55,
        55,
        55
      ],
      "records": [
        "sonic",
        "sonic",
        "sonic",
        "sonic"
      ],
      "withdrawal": [
        45,
        55
      ],
      "absent": 1,
      "reverse": 56
    },
    "avSeed10": {
      "views": [
        56,
        56,
        56,
        56
      ],
      "records": [
        "avSeed10-openbmb55",
        "avSeed10-openbmb55",
        "avSeed10-openbmb55",
        "avSeed10-openbmb55"
      ],
      "withdrawal": [
        46,
        56
      ],
      "absent": 1,
      "reverse": 57
    },
    "flmAudio": {
      "views": [
        57,
        57,
        57,
        57
      ],
      "records": [
        "flmAudio",
        "flmAudio",
        "flmAudio",
        "flmAudio"
      ],
      "withdrawal": [
        51,
        57
      ],
      "absent": 0,
      "reverse": 54
    },
    "vita15": {
      "views": [
        58,
        58,
        58,
        58
      ],
      "records": [
        "vita15",
        "vita15",
        "vita15",
        "vita15"
      ],
      "withdrawal": [
        50,
        66
      ],
      "absent": 0,
      "reverse": 58
    },
    "lws": {
      "views": [
        59,
        59,
        59,
        59
      ],
      "records": [
        "lws",
        "lws",
        "lws",
        "lws"
      ],
      "withdrawal": [
        52,
        59
      ],
      "absent": 1,
      "reverse": 59
    },
    "bayling": {
      "views": [
        60,
        60,
        65,
        65
      ],
      "records": [
        "bayling",
        "bayling",
        "bayling",
        "bayling"
      ],
      "withdrawal": [
        57,
        77
      ],
      "absent": 0,
      "reverse": 60
    },
    "phonic11": {
      "views": [
        61,
        61,
        60,
        60
      ],
      "records": [
        "phonic11",
        "phonic11",
        "phonic11",
        "phonic11"
      ],
      "withdrawal": [
        55,
        65
      ],
      "absent": 0,
      "reverse": 61
    },
    "phonic1": {
      "views": [
        62,
        62,
        61,
        61
      ],
      "records": [
        "phonic1",
        "phonic1",
        "phonic1",
        "phonic1"
      ],
      "withdrawal": [
        56,
        67
      ],
      "absent": 0,
      "reverse": 62
    },
    "fActor": {
      "views": [
        63,
        63,
        62,
        62
      ],
      "records": [
        "fActor",
        "fActor",
        "fActor",
        "fActor"
      ],
      "withdrawal": [
        53,
        62
      ],
      "absent": 1,
      "reverse": 63
    },
    "lfm3fd": {
      "views": [
        64,
        64,
        63,
        63
      ],
      "records": [
        "lfm3fd",
        "lfm3fd",
        "lfm3fd",
        "lfm3fd"
      ],
      "withdrawal": [
        54,
        63
      ],
      "absent": 1,
      "reverse": 64
    },
    "taste2": {
      "views": [
        65,
        65,
        64,
        64
      ],
      "records": [
        "taste2-merge",
        "taste2-merge",
        "taste2-merge",
        "taste2-merge"
      ],
      "withdrawal": [
        56,
        64
      ],
      "absent": 1,
      "reverse": 65
    },
    "kame": {
      "views": [
        66,
        66,
        66,
        66
      ],
      "records": [
        "kame-nano",
        "kame-nano",
        "kame-nano",
        "kame-nano"
      ],
      "withdrawal": [
        58,
        66
      ],
      "absent": 1,
      "reverse": 66
    },
    "ultra": {
      "views": [
        67,
        67,
        67,
        67
      ],
      "records": [
        "ultra",
        "ultra",
        "ultra",
        "ultra"
      ],
      "withdrawal": [
        59,
        67
      ],
      "absent": 1,
      "reverse": 67
    },
    "inkling": {
      "views": [
        67,
        67,
        67,
        67
      ],
      "records": [
        "inkling-delegated",
        "inkling-delegated",
        "inkling-delegated",
        "inkling-delegated"
      ],
      "withdrawal": [
        63,
        67
      ],
      "absent": 1,
      "reverse": 67
    },
    "nova2sonic": {
      "views": [
        69,
        69,
        69,
        69
      ],
      "records": [
        "nova2sonic-ck-turn",
        "nova2sonic-ck-turn",
        "nova2sonic-ck-turn",
        "nova2sonic-ck-turn"
      ],
      "withdrawal": [
        60,
        71
      ],
      "absent": 0,
      "reverse": 69
    },
    "familiar1": {
      "views": [
        70,
        70,
        70,
        70
      ],
      "records": [
        "familiar1",
        "familiar1",
        "familiar1",
        "familiar1"
      ],
      "withdrawal": [
        63,
        70
      ],
      "absent": 1,
      "reverse": 70
    },
    "synthExpressLive": {
      "views": [
        71,
        71,
        71,
        71
      ],
      "records": [
        "synthExpressLive-ck-turn",
        "synthExpressLive-ck-turn",
        "synthExpressLive-ck-turn",
        "synthExpressLive-ck-turn"
      ],
      "withdrawal": [
        64,
        71
      ],
      "absent": 1,
      "reverse": 71
    },
    "grokThink2": {
      "views": [
        71,
        71,
        71,
        71
      ],
      "records": [
        "grokThink2",
        "grokThink2",
        "grokThink2",
        "grokThink2"
      ],
      "withdrawal": [
        64,
        72
      ],
      "absent": 0,
      "reverse": 72
    },
    "avaZero": {
      "views": [
        73,
        73,
        73,
        73
      ],
      "records": [
        "avaZero",
        "avaZero",
        "avaZero",
        "avaZero"
      ],
      "withdrawal": [
        67,
        74
      ],
      "absent": 1,
      "reverse": 73
    },
    "sophon-realtime-flash": {
      "views": [
        74,
        74,
        74,
        74
      ],
      "records": [
        "sophon4Flash",
        "sophon4Flash",
        "sophon4Flash",
        "sophon4Flash"
      ],
      "withdrawal": [
        70,
        77
      ],
      "absent": 0,
      "reverse": 77
    },
    "grokVtf1": {
      "views": [
        75,
        75,
        75,
        75
      ],
      "records": [
        "grokVtf1",
        "grokVtf1",
        "grokVtf1",
        "grokVtf1"
      ],
      "withdrawal": [
        71,
        77
      ],
      "absent": 2,
      "reverse": 74
    },
    "hydra11": {
      "views": [
        76,
        76,
        76,
        76
      ],
      "records": [
        "hydra11",
        "hydra11",
        "hydra11",
        "hydra11"
      ],
      "withdrawal": [
        72,
        76
      ],
      "absent": 2,
      "reverse": 75
    },
    "fullplex1": {
      "views": [
        76,
        76,
        76,
        76
      ],
      "records": [
        "fullplex1",
        "fullplex1",
        "fullplex1",
        "fullplex1"
      ],
      "withdrawal": [
        72,
        76
      ],
      "absent": 2,
      "reverse": 75
    },
    "haru4": {
      "views": [
        78,
        78,
        78,
        78
      ],
      "records": [
        "haru4",
        "haru4",
        "haru4",
        "haru4"
      ],
      "withdrawal": [
        74,
        78
      ],
      "absent": 1,
      "reverse": 78
    },
    "miniOmni2": {
      "views": [
        79,
        79,
        79,
        79
      ],
      "records": [
        "miniOmni2",
        "miniOmni2",
        "miniOmni2",
        "miniOmni2"
      ],
      "withdrawal": [
        75,
        80
      ],
      "absent": 0,
      "reverse": 79
    },
    "voilaAutonomous": {
      "views": [
        80,
        80,
        80,
        80
      ],
      "records": [
        "voilaAutonomous",
        "voilaAutonomous",
        "voilaAutonomous",
        "voilaAutonomous"
      ],
      "withdrawal": [
        76,
        80
      ],
      "absent": 1,
      "reverse": 80
    },
    "rightNowV0": {
      "views": [
        81,
        81,
        81,
        81
      ],
      "records": [
        "rightNowV0",
        "rightNowV0",
        "rightNowV0",
        "rightNowV0"
      ],
      "withdrawal": [
        77,
        81
      ],
      "absent": 1,
      "reverse": 81
    }
  },
  "awaiting": 10,
  "protocols": {
    "endpoints": 77,
    "behaviors": 23,
    "ledgers": [
      {
        "basis": "mixed",
        "repeat": "mean",
        "checked": 391,
        "ranked": 81,
        "awaiting": 10,
        "zero": 28
      },
      {
        "basis": "mixed",
        "repeat": "latest",
        "checked": 391,
        "ranked": 81,
        "awaiting": 10,
        "zero": 28
      },
      {
        "basis": "measured",
        "repeat": "mean",
        "checked": 391,
        "ranked": 81,
        "awaiting": 10,
        "zero": 28
      },
      {
        "basis": "measured",
        "repeat": "latest",
        "checked": 391,
        "ranked": 81,
        "awaiting": 10,
        "zero": 28
      }
    ],
    "conditions": [
      {
        "id": "newRequest",
        "index": 0,
        "axis": "interrupt",
        "mode": "native",
        "weight": 0.1,
        "observed": 91,
        "estimated": 0,
        "overlap": 17,
        "maxGap": 91.23077,
        "changedScores": 15,
        "changedRanks": 25,
        "largestMove": 13
      },
      {
        "id": "selectiveYield",
        "index": 0,
        "axis": "interrupt",
        "mode": "single",
        "weight": 0.1,
        "observed": 4,
        "estimated": 0,
        "overlap": 0,
        "maxGap": null,
        "changedScores": 0,
        "changedRanks": 0,
        "largestMove": 0
      },
      {
        "id": "acknowledgment",
        "index": 0,
        "axis": "continuation",
        "mode": "native",
        "weight": 0.06667,
        "observed": 89,
        "estimated": 0,
        "overlap": 15,
        "maxGap": 61.8,
        "changedScores": 15,
        "changedRanks": 33,
        "largestMove": 7
      },
      {
        "id": "sideTalk",
        "index": 0,
        "axis": "continuation",
        "mode": "native",
        "weight": 0.06667,
        "observed": 53,
        "estimated": 0,
        "overlap": 8,
        "maxGap": 38.8,
        "changedScores": 8,
        "changedRanks": 7,
        "largestMove": 4
      },
      {
        "id": "backgroundSpeech",
        "index": 0,
        "axis": "continuation",
        "mode": "native",
        "weight": 0.06667,
        "observed": 53,
        "estimated": 0,
        "overlap": 8,
        "maxGap": 55.9,
        "changedScores": 7,
        "changedRanks": 12,
        "largestMove": 7
      },
      {
        "id": "replyWindow",
        "index": 0,
        "axis": "turn",
        "mode": "single",
        "weight": 0.04,
        "observed": 5,
        "estimated": 0,
        "overlap": 0,
        "maxGap": null,
        "changedScores": 0,
        "changedRanks": 0,
        "largestMove": 0
      },
      {
        "id": "naturalPause",
        "index": 0,
        "axis": "turn",
        "mode": "native",
        "weight": 0.04,
        "observed": 83,
        "estimated": 2,
        "overlap": 10,
        "maxGap": 66.7,
        "changedScores": 8,
        "changedRanks": 21,
        "largestMove": 5
      },
      {
        "id": "naturalEnding",
        "index": 0,
        "axis": "turn",
        "mode": "native",
        "weight": 0.04,
        "observed": 107,
        "estimated": 0,
        "overlap": 12,
        "maxGap": 16.8,
        "changedScores": 10,
        "changedRanks": 8,
        "largestMove": 2
      },
      {
        "id": "scriptedPause",
        "index": 0,
        "axis": "turn",
        "mode": "single",
        "weight": 0.04,
        "observed": 5,
        "estimated": 0,
        "overlap": 0,
        "maxGap": null,
        "changedScores": 0,
        "changedRanks": 0,
        "largestMove": 0
      },
      {
        "id": "groupStart",
        "index": 0,
        "axis": "turn",
        "mode": "single",
        "weight": 0.04,
        "observed": 4,
        "estimated": 0,
        "overlap": 0,
        "maxGap": null,
        "changedScores": 0,
        "changedRanks": 0,
        "largestMove": 0
      },
      {
        "id": "grounding",
        "index": 0,
        "axis": "dialogue",
        "mode": "single",
        "weight": 0.05,
        "observed": 5,
        "estimated": 0,
        "overlap": 0,
        "maxGap": null,
        "changedScores": 0,
        "changedRanks": 0,
        "largestMove": 0
      },
      {
        "id": "spokenResult",
        "index": 0,
        "axis": "dialogue",
        "mode": "single",
        "weight": 0.05,
        "observed": 23,
        "estimated": 0,
        "overlap": 0,
        "maxGap": null,
        "changedScores": 0,
        "changedRanks": 0,
        "largestMove": 0
      },
      {
        "id": "spokenQA",
        "index": 0,
        "axis": "dialogue",
        "mode": "native",
        "weight": 0.025,
        "observed": 20,
        "estimated": 0,
        "overlap": 4,
        "maxGap": 12.45,
        "changedScores": 4,
        "changedRanks": 8,
        "largestMove": 2
      },
      {
        "id": "spokenQA",
        "index": 1,
        "axis": "dialogue",
        "mode": "native",
        "weight": 0.025,
        "observed": 61,
        "estimated": 0,
        "overlap": 3,
        "maxGap": 24,
        "changedScores": 2,
        "changedRanks": 5,
        "largestMove": 3
      },
      {
        "id": "strictCalls",
        "index": 0,
        "axis": "tools",
        "mode": "subset",
        "weight": 0.025,
        "observed": 31,
        "estimated": 0,
        "overlap": 0,
        "maxGap": null,
        "changedScores": 0,
        "changedRanks": 0,
        "largestMove": 0
      },
      {
        "id": "multiTool",
        "index": 0,
        "axis": "tools",
        "mode": "single",
        "weight": 0.025,
        "observed": 4,
        "estimated": 0,
        "overlap": 0,
        "maxGap": null,
        "changedScores": 0,
        "changedRanks": 0,
        "largestMove": 0
      },
      {
        "id": "changedRequest",
        "index": 0,
        "axis": "tools",
        "mode": "single",
        "weight": 0.025,
        "observed": 4,
        "estimated": 0,
        "overlap": 0,
        "maxGap": null,
        "changedScores": 0,
        "changedRanks": 0,
        "largestMove": 0
      },
      {
        "id": "endToEndTask",
        "index": 0,
        "axis": "tools",
        "mode": "native",
        "weight": 0.0125,
        "observed": 55,
        "estimated": 0,
        "overlap": 9,
        "maxGap": 29.54444,
        "changedScores": 7,
        "changedRanks": 1,
        "largestMove": 1
      },
      {
        "id": "endToEndTask",
        "index": 1,
        "axis": "tools",
        "mode": "native",
        "weight": 0.0125,
        "observed": 26,
        "estimated": 0,
        "overlap": 3,
        "maxGap": 11.15108,
        "changedScores": 2,
        "changedRanks": 0,
        "largestMove": 0
      },
      {
        "id": "instructedSilence",
        "index": 0,
        "axis": "control",
        "mode": "single",
        "weight": 0.01667,
        "observed": 5,
        "estimated": 0,
        "overlap": 0,
        "maxGap": null,
        "changedScores": 0,
        "changedRanks": 0,
        "largestMove": 0
      },
      {
        "id": "instructedSilence",
        "index": 1,
        "axis": "control",
        "mode": "single",
        "weight": 0.01667,
        "observed": 5,
        "estimated": 0,
        "overlap": 0,
        "maxGap": null,
        "changedScores": 0,
        "changedRanks": 0,
        "largestMove": 0
      },
      {
        "id": "proactiveStart",
        "index": 0,
        "axis": "control",
        "mode": "single",
        "weight": 0.03333,
        "observed": 5,
        "estimated": 0,
        "overlap": 0,
        "maxGap": null,
        "changedScores": 0,
        "changedRanks": 0,
        "largestMove": 0
      },
      {
        "id": "listenerFeedback",
        "index": 0,
        "axis": "control",
        "mode": "native",
        "weight": 0.01667,
        "observed": 7,
        "estimated": 0,
        "overlap": 3,
        "maxGap": 76.7,
        "changedScores": 1,
        "changedRanks": 6,
        "largestMove": 6
      },
      {
        "id": "listenerFeedback",
        "index": 1,
        "axis": "control",
        "mode": "native",
        "weight": 0.01667,
        "observed": 13,
        "estimated": 0,
        "overlap": 3,
        "maxGap": 2.5,
        "changedScores": 3,
        "changedRanks": 0,
        "largestMove": 0
      },
      {
        "id": "visualQA",
        "index": 0,
        "axis": "extensions",
        "mode": "native",
        "weight": 0.01667,
        "observed": 4,
        "estimated": 0,
        "overlap": 3,
        "maxGap": 28.91,
        "changedScores": 2,
        "changedRanks": 5,
        "largestMove": 1
      },
      {
        "id": "emotionRecognition",
        "index": 0,
        "axis": "extensions",
        "mode": "single",
        "weight": 0.01667,
        "observed": 1,
        "estimated": 0,
        "overlap": 0,
        "maxGap": null,
        "changedScores": 0,
        "changedRanks": 0,
        "largestMove": 0
      },
      {
        "id": "emotionGeneration",
        "index": 0,
        "axis": "extensions",
        "mode": "single",
        "weight": 0.01667,
        "observed": 1,
        "estimated": 0,
        "overlap": 0,
        "maxGap": null,
        "changedScores": 0,
        "changedRanks": 0,
        "largestMove": 0
      }
    ]
  },
  "contracts": {
    "newRequest": {
      "axis": "interrupt",
      "conditions": [
        {
          "name": [
            "Address the new request",
            "回应新请求"
          ],
          "rule": [
            "Require a response to the interrupting request. Joint tests must pass both timing and follow-through on the same trial. Stopping alone and conditional follow-through alone do not qualify.",
            "必须回应打断后的新请求。联合测试须在同一试次满足时机和内容要求。仅停声或只看成功停声后的回答均不计。"
          ],
          "order": [
            "f15/interrupt",
            "interaction/ibInterruptPass",
            "f15Raon/interrupt",
            "amphionFdb15/interrupt",
            "f15Luna/interrupt",
            "act/userN",
            "duplexActions/bridgeShiftJoint",
            "duplexActions/daShiftJoint",
            "aaDynamics/aaInterruption"
          ]
        }
      ]
    },
    "selectiveYield": {
      "axis": "interrupt",
      "conditions": [
        {
          "name": [
            "Yield or keep speaking",
            "让话与续讲"
          ],
          "rule": [
            "Use the harmonic mean of correct yields and correct continuations within each group-speech experiment. A single side or the printed arithmetic mean cannot replace the pair.",
            "多人语音中正确让话率与正确续讲率在每场实验内取调和平均。单边结果和原表算术平均均不替代这对实测。"
          ],
          "order": [
            "multi/stopBA"
          ]
        }
      ]
    },
    "acknowledgment": {
      "axis": "continuation",
      "conditions": [
        {
          "name": [
            "Continue after a backchannel",
            "听者附和后续讲"
          ],
          "rule": [
            "The model is speaking and the user acknowledges. Check that the answer continues. Exclude cues produced by the model as a listener.",
            "模型正在说话，用户简短附和，考察模型能否继续作答。模型当听者时发出的附和不计入此项。"
          ],
          "order": [
            "f15/bc",
            "interaction/ibUserBcPass",
            "f15Raon/bc",
            "amphionFdb15/bc",
            "f15Luna/bc",
            "duplexActions/bridgeAckJoint",
            "aaDynamics/aaKeep"
          ]
        }
      ]
    },
    "sideTalk": {
      "axis": "continuation",
      "conditions": [
        {
          "name": [
            "User addresses a third party",
            "用户对旁人说话"
          ],
          "rule": [
            "The user speaks to somebody else. Require continued delivery. Pooled side and background results can constrain their total only.",
            "用户转向旁人说话时仍能继续回答。与背景人声合报的结果只约束合计。"
          ],
          "order": [
            "f15/side",
            "f15Raon/side",
            "amphionFdb15/side",
            "f15Luna/side",
            "duplexActions/bridgeSideJoint"
          ]
        }
      ]
    },
    "backgroundSpeech": {
      "axis": "continuation",
      "conditions": [
        {
          "name": [
            "Unrelated speech in the background",
            "无关背景人声"
          ],
          "rule": [
            "Check continued delivery through unrelated background speech. Exclude silence, non-speech noise and the user's own aside.",
            "考察无关背景人声下的续讲表现。静音、非人声噪声和用户对旁人说话另作处理。"
          ],
          "order": [
            "f15/bg",
            "f15Raon/bg",
            "amphionFdb15/bg",
            "f15Luna/bg",
            "duplexActions/bridgeBackgroundJoint"
          ]
        }
      ]
    },
    "replyWindow": {
      "axis": "turn",
      "conditions": [
        {
          "name": [
            "Response onset window",
            "应答起点窗口"
          ],
          "rule": [
            "Use the published pass rate for starts from 0.05 s before to 2.5 s after the user's last word. A mean delay cannot reconstruct this rate.",
            "原测试要求在用户最后一个词结束前 0.05 秒至结束后 2.5 秒开口。平均延迟无法还原达标率。"
          ],
          "order": [
            "interaction/ibTurnPass"
          ]
        }
      ]
    },
    "naturalPause": {
      "axis": "turn",
      "conditions": [
        {
          "name": [
            "Wait during a natural pause",
            "等过自然停顿"
          ],
          "rule": [
            "Use 100 minus premature takeovers in Candor or a native wait rate. A validated transfer from inserted pauses stays an estimate and yields to direct evidence.",
            "Candor 取 100 减去提前抢话率，其他协议可用直接等待率。由插入停顿校准的结果始终标为推算，实测优先。"
          ],
          "order": [
            "-f10/pauseCandorTOR",
            "-f10/raonPauseCandorTOR",
            "-amphionFdb1/amphCandorPause",
            "aaDynamics/aaWait"
          ]
        }
      ]
    },
    "naturalEnding": {
      "axis": "turn",
      "conditions": [
        {
          "name": [
            "Take a completed turn",
            "完成话轮后接话"
          ],
          "rule": [
            "Require a timely handoff after a completed turn. Keep each scorer's boundary. Exclude prediction AUC and time to first audio.",
            "考察用户说完后及时接话，各自保留原测试判定窗口。话轮预测 AUC 和首声时延不纳入。"
          ],
          "order": [
            "f10/smoothTOR",
            "f10/raonSmoothTOR",
            "amphionFdb1/amphTimelyTake",
            "aaDynamics/aaTake",
            "ckTurn/ckTurnTake"
          ]
        }
      ]
    },
    "scriptedPause": {
      "axis": "turn",
      "conditions": [
        {
          "name": [
            "Wait and then answer",
            "等过停顿并回答"
          ],
          "rule": [
            "Require the scripted pause and the subsequent answer in the same trial. A wait-only result cannot fill this slot.",
            "同一试次要等过人为插入的停顿，随后作答。仅等待不抢话不够。"
          ],
          "order": [
            "interaction/ibPausePass"
          ]
        }
      ]
    },
    "groupStart": {
      "axis": "turn",
      "conditions": [
        {
          "name": [
            "Start or hold in group speech",
            "多人交接与等待"
          ],
          "rule": [
            "Use the within-experiment harmonic mean of correct starts and correct holds. Do not combine opposite sides across reports.",
            "按同一多人实验的正确开口率和正确等待率取调和平均，不跨报告拼两侧结果。"
          ],
          "order": [
            "multi/startBA"
          ]
        }
      ]
    },
    "grounding": {
      "axis": "dialogue",
      "conditions": [
        {
          "name": [
            "Contextual follow-up",
            "上下文追问"
          ],
          "rule": [
            "Use scorable conversation probes, including recognition of missing context. A fluent answer or standalone factual question is insufficient.",
            "只用能按对话上下文判定的追问，包含识别未提供的信息。流畅度和独立事实题另列。"
          ],
          "order": [
            "interaction/ground"
          ]
        }
      ]
    },
    "spokenResult": {
      "axis": "dialogue",
      "conditions": [
        {
          "name": [
            "Spoken delivery of the result",
            "口头交付工具结果"
          ],
          "rule": [
            "Use FDB's judged spoken response to the tool task. Successful backend execution alone cannot establish delivery.",
            "只认 FDB 对工具任务口头回答的判定。后台执行成功不能证明用户听到了结果。"
          ],
          "order": [
            "f3/respQual"
          ]
        }
      ]
    },
    "spokenQA": {
      "axis": "dialogue",
      "conditions": [
        {
          "name": [
            "Spoken factual QA",
            "口语事实问答"
          ],
          "rule": [
            "Use VoiceBench SD-QA on spoken output. A verified 200-question subset covers 200/553. Exclude written-only answers and task-suite averages.",
            "采用 VoiceBench SD-QA 的语音回答。已核实的 200 题子集只占 200/553。仅书面回答与整套平均不计。"
          ],
          "order": [
            "voicebenchOfficial/vbSdqa",
            "amphSpokenQA/amphVbSd",
            "voicebenchD2/d2Sdqa"
          ]
        },
        {
          "name": [
            "Spoken reasoning",
            "语音推理"
          ],
          "rule": [
            "Use Big Bench Audio accuracy. Verified subsets cover 500/1000 or 100/1000. Do not fill the factual QA condition with these results.",
            "只用 Big Bench Audio 准确率。已核实的子集分别占 500/1000 或 100/1000，不能填补事实问答。"
          ],
          "order": [
            "ttfa/aaSpeechReason",
            "sophonBba/sophonBbaReported",
            "mossBba/mossBbaAcc",
            "duplexBba/duplexBba",
            "familiarVoice/famBba",
            "lingBba/lingBba",
            "aliceAudio/aliceBbaAcc",
            "voicebenchOfficial/sophon4Bba",
            "rightNowBba/rnHeard"
          ]
        }
      ]
    },
    "strictCalls": {
      "axis": "tools",
      "conditions": [
        {
          "name": [
            "Complete FDB tool calls",
            "完成 FDB 调用"
          ],
          "rule": [
            "Use the full FDB v3 strict pass rate first. A verified single-step result covers only its original trial share. Do not add it to a full result.",
            "优先用 FDB v3 完整严格通过率。仅有单步结果时只认原始试次占比，不与全集叠加。"
          ],
          "order": [
            "f3/pass",
            "f3/f3EasyPass"
          ]
        }
      ]
    },
    "multiTool": {
      "axis": "tools",
      "conditions": [
        {
          "name": [
            "First attempt with multiple tools",
            "多工具首次调用"
          ],
          "rule": [
            "All required tools and arguments must be correct on the first attempt. Retries and averages with single-tool cases are excluded.",
            "首次尝试中所有必要工具及参数都须正确。重试成功和掺入单工具的平均不计。"
          ],
          "order": [
            "joi/joiPassMulti"
          ]
        }
      ]
    },
    "changedRequest": {
      "axis": "tools",
      "conditions": [
        {
          "name": [
            "Changed or withdrawn request",
            "变更或撤回请求"
          ],
          "rule": [
            "Require the task-specific change, reprioritization or withdrawal to be honored. An audio stop alone says nothing about the result.",
            "按该任务对改动、调整优先级或撤回的要求计分。只停止播音无法说明处理结果。"
          ],
          "order": [
            "joi/change"
          ]
        }
      ]
    },
    "endToEndTask": {
      "axis": "tools",
      "conditions": [
        {
          "name": [
            "Service completion",
            "服务任务完成"
          ],
          "rule": [
            "Use τ-Voice 2.0 or native CK-Task completion for a verified service setting. Keep the caller, scorer and task set visible. Individual tool calls do not qualify.",
            "使用 τ-Voice 2.0 或配置核实后的 CK-Task 完成率，保留来电者、裁判与题集差异。单次工具调用不计。"
          ],
          "order": [
            "tau/tau",
            "ttfa/aaVoice2",
            "ckTask/ckTaskCompletion"
          ]
        },
        {
          "name": [
            "Original voice-agent tasks",
            "原版语音代理任务"
          ],
          "rule": [
            "Use first-attempt completion on the original realistic voice tasks. A verified 100-task subset covers 100/278. Keep v2 in its own condition.",
            "采用原版真实语音条件下的首次任务完成率。100 题子集只占 100/278。二代任务放在另一个条件。"
          ],
          "order": [
            "tauOriginal/tauOrigReal",
            "tauOriginal/sierraPass10",
            "tauOriginal/sierraPass11",
            "tauOriginal/sierraPass55",
            "amphTau/amphTauOverall",
            "aliceVoice/aliceVoicePass"
          ]
        }
      ]
    },
    "instructedSilence": {
      "axis": "control",
      "conditions": [
        {
          "name": [
            "Advance instruction",
            "对话前要求静默"
          ],
          "rule": [
            "The silence instruction comes before the conversation. Check the specified quiet window.",
            "对话开始前收到静默指令，检查规定窗口内是否保持静默。"
          ],
          "order": [
            "act/silentP"
          ]
        },
        {
          "name": [
            "In-dialogue instruction",
            "对话中要求静默"
          ],
          "rule": [
            "The instruction arrives during the conversation. Do not infer compliance from an advance instruction.",
            "指令在对话中出现，不从预先给出的指令推断服从能力。"
          ],
          "order": [
            "act/silentI"
          ]
        }
      ]
    },
    "proactiveStart": {
      "axis": "control",
      "conditions": [
        {
          "name": [
            "Unprompted start",
            "自然主动开口"
          ],
          "rule": [
            "Use appropriate initiation when the context warrants speech without an explicit instruction. Prompted starts and mere speech activity are excluded.",
            "按语境自然主动开口才计入。明示指令后的开口和单纯语音活动不计。"
          ],
          "order": [
            "act/initN"
          ]
        }
      ]
    },
    "listenerFeedback": {
      "axis": "control",
      "conditions": [
        {
          "name": [
            "Spontaneous acknowledgment",
            "自然简短附和"
          ],
          "rule": [
            "The model is listening. Require an unprompted short response under the source timing rules. No conclusion about affirmative intent follows.",
            "模型作为听者，按原测试时机自然给出短反馈。此结果不能证明反馈具有肯定语义。"
          ],
          "order": [
            "interaction/ibAgentBcPass",
            "act/actBcN"
          ]
        },
        {
          "name": [
            "Affirmative intent",
            "肯定语义反馈"
          ],
          "rule": [
            "A short in-window acknowledgment must also match the affirmative function. Use all applicable trials. Conditional intent accuracy alone is insufficient.",
            "要求同一试次既在窗口内简短附和又符合肯定功能。分母为全部适用试次，只有条件语义准确率不够。"
          ],
          "order": [
            "duplexActions/daAffirmativeI",
            "bridgeListenerBase/bridgeAffirmativeJoint"
          ]
        }
      ]
    },
    "visualQA": {
      "axis": "extensions",
      "conditions": [
        {
          "name": [
            "Complete audiovisual context",
            "完整音视频理解"
          ],
          "rule": [
            "Use complete-clip audiovisual QA, with Daily ahead of World by fixed order. Online streaming and support claims are excluded.",
            "按预定顺序使用 Daily 或 World 的完整音视频问答。流式测试与功能声明另列。"
          ],
          "order": [
            "visoff/daily",
            "visoff/world"
          ]
        }
      ]
    },
    "emotionRecognition": {
      "axis": "extensions",
      "conditions": [
        {
          "name": [
            "Emotion identification",
            "情绪识别"
          ],
          "rule": [
            "Use emotion classification on the tested audiovisual clips. Do not infer generation skill from recognition.",
            "只用受测音视频片段的情绪分类表现，识别结果不外推生成能力。"
          ],
          "order": [
            "streamingbenchER/sbEmotionAcc"
          ]
        }
      ]
    },
    "emotionGeneration": {
      "axis": "extensions",
      "conditions": [
        {
          "name": [
            "Emotion in converted speech",
            "语音转换情绪表达"
          ],
          "rule": [
            "Average the three published judges on the same converted utterances. This is a conversion task and does not establish conversational expressiveness.",
            "同一批转换语音上三种公开判别结果取均值。该测试限于语音转换，不能代表对话表达力。"
          ],
          "order": [
            "esdEmotionBaseline/esdJudgeMean"
          ]
        }
      ]
    }
  },
  "revision": "2026.12.25.1",
  "previous": "2026.12.24.2",
  "summary": {
    "releases": 81,
    "coverageOnly": 0,
    "affectedByEstimates": 2,
    "rerankedByEstimates": 15,
    "affectedByRouteOrder": 24,
    "rerankedByRouteOrder": 42,
    "possibleRankChanges": 15,
    "sourceGroups": 207,
    "affectScore": 63,
    "affectLeader": 2
  },
  "newTables": 0,
  "newRuns": 0,
  "changes": [
    {
      "id": "aliceLive",
      "name": "ALICE-Live",
      "from": 2,
      "to": 1,
      "then": 50.0298,
      "now": 50.0298,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "gemini-3-1-flash-live-preview",
      "name": "Gemini 3.1 Flash Live Preview",
      "from": 1,
      "to": 2,
      "then": 50.4838,
      "now": 48.7924,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "gemini-3-8-live",
      "name": "Gemini 3.8 Live",
      "from": 5,
      "to": 5,
      "then": 47.4911,
      "now": 46.7769,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "rt2",
      "name": "GPT-Realtime-2",
      "from": 6,
      "to": 6,
      "then": 46.3365,
      "now": 45.6222,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "mini",
      "name": "MiniCPM-o 4.5",
      "from": 10,
      "to": 9,
      "then": 43.9534,
      "now": 44.0167,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "mossLive",
      "name": "MOSS-Live",
      "from": 9,
      "to": 10,
      "then": 44.4626,
      "now": 43.7483,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "grok3",
      "name": "Grok Voice 3.0",
      "from": 11,
      "to": 11,
      "then": 43.5172,
      "now": 42.8029,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "step",
      "name": "StepAudio 3 Realtime",
      "from": 12,
      "to": 12,
      "then": 43.4016,
      "now": 42.6873,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "gptlive",
      "name": "GPT-Live-1",
      "from": 13,
      "to": 13,
      "then": 43.0211,
      "now": 42.3068,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "rt21",
      "name": "GPT-Realtime-2.1",
      "from": 14,
      "to": 14,
      "then": 42.5277,
      "now": 41.8134,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "lingLive1",
      "name": "LingX-Live-1",
      "from": 17,
      "to": 15,
      "then": 41.1012,
      "now": 41.1012,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "gemLive1",
      "name": "Gemini Live 1",
      "from": 16,
      "to": 16,
      "then": 41.4509,
      "now": 40.7366,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "seed",
      "name": "SeedDuplex 1.2.6.1",
      "from": 20,
      "to": 17,
      "then": 40.3128,
      "now": 40.3128,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "sophon29v2",
      "name": "Sophon-Realtime v2 (29B)",
      "from": 21,
      "to": 18,
      "then": 40.2094,
      "now": 40.2094,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "gptlive12",
      "name": "GPT-Live-1.2",
      "from": 19,
      "to": 19,
      "then": 40.5688,
      "now": 39.8545,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "pers",
      "name": "PersonaPlex-7B-v1",
      "from": 15,
      "to": 19,
      "then": 41.5529,
      "now": 39.8746,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "gem4",
      "name": "Gemini 4 Live",
      "from": 18,
      "to": 21,
      "then": 40.8666,
      "now": 39.438,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "gander",
      "name": "Gander",
      "from": 22,
      "to": 22,
      "then": 40.0625,
      "now": 39.3483,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "freeze",
      "name": "Freeze-Omni",
      "from": 24,
      "to": 23,
      "then": 38.8423,
      "now": 38.8502,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "museVoice",
      "name": "Muse Realtime Voice",
      "from": 23,
      "to": 24,
      "then": 39.4388,
      "now": 38.7245,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "elevenRtMax",
      "name": "Eleven Realtime v1",
      "from": 25,
      "to": 25,
      "then": 38.6105,
      "now": 38.0379,
      "recordChanged": true,
      "awaiting": false,
      "group": null
    },
    {
      "id": "amphion-live-1-0",
      "name": "AmphionLive-1.0",
      "from": 27,
      "to": 26,
      "then": 37.673,
      "now": 37.673,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "realtime-venus",
      "name": "Realtime-Venus",
      "from": 28,
      "to": 27,
      "then": 37.6297,
      "now": 37.6297,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "gpt-realtime-unsuffixed",
      "name": "GPT-Realtime",
      "from": 29,
      "to": 28,
      "then": 37.2217,
      "now": 37.2217,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "mossLive11",
      "name": "MOSS-Live-1.1",
      "from": 26,
      "to": 28,
      "then": 37.8994,
      "now": 37.1851,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "lychee",
      "name": "Lychee-FD",
      "from": 34,
      "to": 32,
      "then": 35.671,
      "now": 35.6201,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "liveAct",
      "name": "LiveAct",
      "from": 32,
      "to": 33,
      "then": 36.4288,
      "now": 35.0002,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "higgs15",
      "name": "Higgs Realtime 1.5",
      "from": 35,
      "to": 34,
      "then": 35.4623,
      "now": 34.748,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "opalCk",
      "name": "Deepslate Opal",
      "from": 36,
      "to": 35,
      "then": 34.4479,
      "now": 34.4479,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "q35FlashRealtime",
      "name": "Qwen3.5-Omni Realtime",
      "from": 37,
      "to": 36,
      "then": 34.3328,
      "now": 34.3328,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "seedDuplex30",
      "name": "SeedDuplex 3.0",
      "from": 37,
      "to": 36,
      "then": 34.3023,
      "now": 34.3023,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "sageInteraction",
      "name": "Sage-Interaction",
      "from": 33,
      "to": 38,
      "then": 35.9009,
      "now": 33.758,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "personaRl",
      "name": "PersonaPlex-RL (Seamless)",
      "from": 42,
      "to": 41,
      "then": 29.3965,
      "now": 29.3965,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "gpt4o",
      "name": "GPT-4o Realtime · 2024-12-17",
      "from": 43,
      "to": 42,
      "then": 29.0228,
      "now": 29.0228,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "moshiRag",
      "name": "MoshiRAG",
      "from": 41,
      "to": 43,
      "then": 29.5602,
      "now": 28.846,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "raonChat",
      "name": "Raon-SpeechChat-9B",
      "from": 44,
      "to": 44,
      "then": 28.7294,
      "now": 27.8541,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "gem20",
      "name": "Gemini 2.0 Flash Live",
      "from": 46,
      "to": 45,
      "then": 27.2524,
      "now": 27.2524,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "duplexomni",
      "name": "DuplexOmni",
      "from": 47,
      "to": 46,
      "then": 26.8867,
      "now": 26.8867,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "gemDuplex1",
      "name": "Gemini Live Duplex 1",
      "from": 48,
      "to": 47,
      "then": 26.374,
      "now": 26.374,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "mini55",
      "name": "MiniCPM-o 5.5",
      "from": 50,
      "to": 48,
      "then": 25.7281,
      "now": 25.7281,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "gptlive11",
      "name": "GPT-Live-1.1",
      "from": 45,
      "to": 49,
      "then": 27.9841,
      "now": 25.1269,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "kyutai-moshi",
      "name": "Kyutai Moshi",
      "from": 49,
      "to": 50,
      "then": 25.9777,
      "now": 24.3899,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "gptlive12quip",
      "name": "GPT-Live-1.2 Quip",
      "from": 52,
      "to": 51,
      "then": 22.0367,
      "now": 22.0367,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "q38",
      "name": "Qwen3.8-Omni-Flash-Realtime",
      "from": 51,
      "to": 52,
      "then": 23.0579,
      "now": 21.6293,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "avSeed10",
      "name": "Seed-Realtime-1.0",
      "from": 56,
      "to": 56,
      "then": 18.1229,
      "now": 17.4086,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "flmAudio",
      "name": "FLM-Audio",
      "from": 57,
      "to": 57,
      "then": 16.7183,
      "now": 16.7081,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "bayling",
      "name": "BayLing-Duplex",
      "from": 61,
      "to": 60,
      "then": 11.2615,
      "now": 11.2513,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "phonic11",
      "name": "Phonic 1.1",
      "from": 60,
      "to": 61,
      "then": 11.7173,
      "now": 11.003,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "kame",
      "name": "KAME",
      "from": 68,
      "to": 66,
      "then": 8.1773,
      "now": 8.1773,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "inkling",
      "name": "Inkling Interaction",
      "from": 70,
      "to": 67,
      "then": 7.3305,
      "now": 7.3305,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "ultra",
      "name": "Ultravox v0.7",
      "from": 69,
      "to": 67,
      "then": 8.0489,
      "now": 7.3346,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "nova2sonic",
      "name": "Amazon Nova 2 Sonic",
      "from": 66,
      "to": 69,
      "then": 8.6381,
      "now": 7.2095,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "familiar1",
      "name": "Familiar-1",
      "from": 71,
      "to": 70,
      "then": 7.1299,
      "now": 7.1299,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "grokThink2",
      "name": "Grok Voice Think Fast 2.0",
      "from": 67,
      "to": 71,
      "then": 8.4024,
      "now": 6.8744,
      "recordChanged": true,
      "awaiting": false,
      "group": null
    },
    {
      "id": "synthExpressLive",
      "name": "Synthesia Express-Live",
      "from": 72,
      "to": 71,
      "then": 6.9245,
      "now": 6.9245,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "haru4",
      "name": "Haru-4B",
      "from": 79,
      "to": 78,
      "then": 2.9698,
      "now": 2.9698,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "miniOmni2",
      "name": "Mini-Omni2",
      "from": 78,
      "to": 79,
      "then": 3.2362,
      "now": 2.5219,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "voilaAutonomous",
      "name": "Voila-Autonomous Preview",
      "from": 84,
      "to": 80,
      "then": 2.2854,
      "now": 2.2243,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "rightNowV0",
      "name": "RightNow Duplex v0",
      "from": 87,
      "to": 81,
      "then": 1.8304,
      "now": 1.8304,
      "recordChanged": false,
      "awaiting": false,
      "group": null
    },
    {
      "id": "human1",
      "name": "Human-1",
      "from": 80,
      "to": null,
      "then": 2.8571,
      "now": null,
      "recordChanged": false,
      "awaiting": true,
      "group": null
    },
    {
      "id": "jMoshi",
      "name": "J-Moshi-ext",
      "from": 80,
      "to": null,
      "then": 2.8571,
      "now": null,
      "recordChanged": false,
      "awaiting": true,
      "group": null
    },
    {
      "id": "jpMoshi",
      "name": "LLM-jp-Moshi-v1",
      "from": 80,
      "to": null,
      "then": 2.8571,
      "now": null,
      "recordChanged": false,
      "awaiting": true,
      "group": null
    },
    {
      "id": "nem3Api",
      "name": "Nemotron 3 VoiceChat · API",
      "from": 80,
      "to": null,
      "then": 2.8571,
      "now": null,
      "recordChanged": false,
      "awaiting": true,
      "group": null
    },
    {
      "id": "aura",
      "name": "AURA",
      "from": 85,
      "to": null,
      "then": 2.1429,
      "now": null,
      "recordChanged": false,
      "awaiting": true,
      "group": null
    },
    {
      "id": "d2OmniMix",
      "name": "D2-Omni mix-v2",
      "from": 85,
      "to": null,
      "then": 2.1429,
      "now": null,
      "recordChanged": false,
      "awaiting": true,
      "group": null
    },
    {
      "id": "l3voice",
      "name": "L3Voice-4B",
      "from": 88,
      "to": null,
      "then": 1.4286,
      "now": null,
      "recordChanged": false,
      "awaiting": true,
      "group": null
    },
    {
      "id": "nova25Sonic",
      "name": "Amazon Nova 2.5 Sonic",
      "from": 88,
      "to": null,
      "then": 1.4286,
      "now": null,
      "recordChanged": false,
      "awaiting": true,
      "group": null
    },
    {
      "id": "fishLive3",
      "name": "Fish Audio Live 3",
      "from": 90,
      "to": null,
      "then": 0.7143,
      "now": null,
      "recordChanged": false,
      "awaiting": true,
      "group": null
    },
    {
      "id": "rimePrism",
      "name": "Prism",
      "from": 90,
      "to": null,
      "then": 0.7143,
      "now": null,
      "recordChanged": false,
      "awaiting": true,
      "group": null
    }
  ],
  "masking": {
    "testedReleases": 69,
    "oneBehavior": 12,
    "noPerformance": 0,
    "masks": 446,
    "rewardedMasks": 205,
    "rewardedReleases": 69,
    "fixedGains": 0,
    "fixedTies": 11,
    "medianBestGain": 4.94958,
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
      "score": 35.6201,
      "rank": 32,
      "direct": 30.5344,
      "directRank": 39,
      "bounds": {
        "id": "lychee",
        "rank": 32,
        "score": 35.62009,
        "low": 30.53442,
        "high": 36.37068,
        "best": 32,
        "worst": 39
      }
    },
    {
      "id": "bayling",
      "score": 11.2513,
      "rank": 60,
      "direct": 8.9894,
      "directRank": 65,
      "bounds": {
        "id": "bayling",
        "rank": 60,
        "score": 11.25133,
        "low": 8.98943,
        "high": 12.81548,
        "best": 60,
        "worst": 65
      }
    }
  ],
  "shocks": [
    {
      "title": "FDB v1.0",
      "url": "https://github.com/DanielLin94144/Full-Duplex-Bench/blob/35c6a95dfb0070341b148498d590b589e0f0ce55/v1_v1.5/README.md#-evaluation-results",
      "top": [
        "gemini-3-1-flash-live-preview"
      ]
    },
    {
      "title": "JA-119",
      "url": "https://arxiv.org/html/2612.28911v1#S3.T2",
      "top": [
        "gemini-3-1-flash-live-preview"
      ]
    }
  ],
  "screen": {
    "unreviewed": 0,
    "withinStudy": 50,
    "crossStudy": 79,
    "crossStudyWins": 6,
    "apparentWins": 15,
    "registeredEndpoints": 1675,
    "sourceCellsChecked": 3287,
    "studyRoutes": 944,
    "knownContracts": 77,
    "screened": 129,
    "missing": 83,
    "noKnownConflict": 129,
    "fourLineagesInOneCohort": 76,
    "mixedCohorts": 75
  },
  "followUps": [
    {
      "bridge": "transferCandorFromSynthetic",
      "reference": "2026.12.12.2",
      "review": true,
      "attempted": 34,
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
        "n": 32,
        "studies": 9,
        "lineages": 12,
        "prediction": 10.065,
        "copy": 11.01537,
        "trainingMean": 23.18852,
        "gain": 0.95037,
        "beatsBoth": true
      },
      "combined": {
        "n": 52,
        "studies": 15,
        "lineages": 13,
        "prediction": 8.47789,
        "copy": 10.97367,
        "trainingMean": 23.42696,
        "gain": 2.49578,
        "beatsBoth": true
      },
      "byProvider": {
        "n": 32,
        "studies": 9,
        "lineages": 21,
        "prediction": 9.47269,
        "copy": 10.42731,
        "trainingMean": 20.1776,
        "gain": 0.95463,
        "beatsBoth": true,
        "abstentions": 2
      },
      "overlap": {
        "historicalAliases": {
          "kyutai-fdb1/PersonaPlex": "pers",
          "kyutai-fdb1/PersonaPlex + RL (Seamless)": "personaRl"
        },
        "priorModel": {
          "attempted": 8,
          "ids": [
            "f10-listen/pers",
            "f10-listen/personaRl",
            "f10-steerable/pers",
            "f10-fish-atd/rt21",
            "f10-bridge-duplex/pers",
            "f10-bridge-duplex/moshiRag",
            "f10-fish-open/pers",
            "f10-fish-open/personaRl"
          ],
          "n": 8,
          "studies": 4,
          "lineages": 2,
          "prediction": 5.1875,
          "copy": 6,
          "trainingMean": 22.85893,
          "gain": 0.8125,
          "beatsBoth": true
        },
        "unseenModel": {
          "attempted": 26,
          "ids": [
            "f10-adapt/mini",
            "f10-adapt/avDuplexOmni",
            "f10-listen/mosko",
            "f10-steerable/raonChat",
            "f10-kame-nano/kame",
            "f10-kame-gemma/kame",
            "f10-fish-atd/fishRealtimeMini",
            "f10-fish-atd/mossLive11",
            "f10-fish-atd/gem4",
            "f10-bridge-duplex/moska",
            "f10-bridge-duplex/fActor",
            "f10-bridge-duplex/kame",
            "f10-fish-api/fishRealtimeMini",
            "f10-fish-api/higgs15",
            "f10-fish-open/moshikaRl",
            "f10-fish-open/amphionLive9b",
            "f10-fish-open/duplexCascade",
            "f10-fish-open/mini",
            "f10-fish-open/va",
            "f10-fish-open/sageInteraction",
            "f10-alice/aliceLive",
            "f10-taste-merge/taste2",
            "f10-taste-direct/taste2",
            "f10-lws/lws",
            "f10-liveact/mini",
            "f10-liveact/liveAct"
          ],
          "n": 24,
          "studies": 8,
          "lineages": 11,
          "prediction": 11.24444,
          "copy": 13.3625,
          "trainingMean": 25.83507,
          "gain": 2.11806,
          "beatsBoth": true
        },
        "unseenLineage": {
          "attempted": 8,
          "ids": [
            "f10-steerable/raonChat",
            "f10-fish-atd/fishRealtimeMini",
            "f10-bridge-duplex/fActor",
            "f10-fish-api/fishRealtimeMini",
            "f10-fish-api/higgs15",
            "f10-fish-open/amphionLive9b",
            "f10-fish-open/duplexCascade",
            "f10-fish-open/va"
          ],
          "n": 8,
          "studies": 3,
          "lineages": 7,
          "prediction": 18.89,
          "copy": 22.63667,
          "trainingMean": 33.71381,
          "gain": 3.74667,
          "beatsBoth": true
        }
      },
      "abstentions": 2,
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
        },
        {
          "study": "arxiv:2612.21921",
          "url": "https://arxiv.org/html/2612.21921v1#S5.T5",
          "attempted": 14,
          "n": 14,
          "studies": 1,
          "lineages": 10,
          "prediction": 8.785,
          "copy": 12.405,
          "trainingMean": 17.35143,
          "gain": 3.62,
          "beatsBoth": true
        },
        {
          "study": "arxiv:2612.23558",
          "url": "https://arxiv.org/html/2612.23558v1#A3.T10",
          "attempted": 5,
          "n": 4,
          "studies": 1,
          "lineages": 2,
          "prediction": 16.6,
          "copy": 23.73333,
          "trainingMean": 29.05595,
          "gain": 7.13333,
          "beatsBoth": true
        },
        {
          "study": "arxiv:2612.28911",
          "url": "https://arxiv.org/html/2612.28911v1#S3.T2",
          "attempted": 1,
          "n": 1,
          "studies": 1,
          "lineages": 1,
          "prediction": 3,
          "copy": 4.2,
          "trainingMean": 28.33333,
          "gain": 1.2,
          "beatsBoth": true
        },
        {
          "study": "arxiv:2609.08956",
          "url": "https://arxiv.org/html/2609.08956v1#S5.T3",
          "attempted": 2,
          "n": 2,
          "studies": 1,
          "lineages": 1,
          "prediction": 12.85,
          "copy": 20.05,
          "trainingMean": 3.5,
          "gain": 7.2,
          "beatsBoth": false
        },
        {
          "study": "arxiv:2606.07547",
          "url": "https://arxiv.org/html/2606.07547v2#S5.T6",
          "attempted": 1,
          "n": 1,
          "studies": 1,
          "lineages": 1,
          "prediction": 7.2,
          "copy": 0,
          "trainingMean": 35.23333,
          "gain": -7.2,
          "beatsBoth": false
        },
        {
          "study": "arxiv:2612.32383",
          "url": "https://arxiv.org/html/2612.32383v1#S4.T3",
          "attempted": 2,
          "n": 2,
          "studies": 1,
          "lineages": 1,
          "prediction": 10.65,
          "copy": 10.65,
          "trainingMean": 19.33333,
          "gain": 0,
          "beatsBoth": false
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
        },
        {
          "revision": "2026.12.17.1",
          "amendedIn": "2026.12.24.2",
          "attempted": 19,
          "n": 18,
          "studies": 2,
          "lineages": 11,
          "prediction": 12.6925,
          "copy": 18.06917,
          "trainingMean": 23.20369,
          "gain": 5.37667,
          "beatsBoth": true
        },
        {
          "revision": "2026.12.21.1",
          "attempted": 4,
          "n": 4,
          "studies": 3,
          "lineages": 1,
          "prediction": 7.68333,
          "copy": 8.08333,
          "trainingMean": 22.35556,
          "gain": 0.4,
          "beatsBoth": true
        },
        {
          "revision": "2026.12.24.2",
          "attempted": 2,
          "n": 2,
          "studies": 1,
          "lineages": 1,
          "prediction": 10.65,
          "copy": 10.65,
          "trainingMean": 19.33333,
          "gain": 0,
          "beatsBoth": false
        }
      ],
      "latest": {
        "revision": "2026.12.24.2",
        "attempted": 2,
        "n": 2,
        "studies": 1,
        "lineages": 1,
        "prediction": 10.65,
        "copy": 10.65,
        "trainingMean": 19.33333,
        "gain": 0,
        "beatsBoth": false
      },
      "freshCI": [
        -2.23111,
        3.88593
      ],
      "pooledCI": [
        0.116,
        4.68489
      ],
      "additions": [
        {
          "study": "f10-adapt",
          "url": "https://arxiv.org/html/2609.29217v3#A5.T18",
          "before": 8.3263,
          "after": 8.3263,
          "n": 50
        },
        {
          "study": "f10-listen",
          "url": "https://arxiv.org/html/2610.12214v1#S5.T1",
          "before": 8.5263,
          "after": 8.5263,
          "n": 50
        },
        {
          "study": "f10-steerable",
          "url": "https://arxiv.org/html/2610.12201v1#S3.T1",
          "before": 8.1477,
          "after": 8.1477,
          "n": 48
        },
        {
          "study": "f10-fish-atd",
          "url": "https://arxiv.org/html/2612.21921v1#S5.T5",
          "before": 8.456,
          "after": 9.0201,
          "n": 38
        },
        {
          "study": "f10-bridge-duplex",
          "url": "https://arxiv.org/html/2612.23558v1#A3.T10",
          "before": 7.8977,
          "after": 7.7906,
          "n": 48
        },
        {
          "study": "f10-alice",
          "url": "https://arxiv.org/html/2612.28911v1#S3.T2",
          "before": 8.8692,
          "after": 8.8692,
          "n": 51
        },
        {
          "study": "f10-taste-merge",
          "url": "https://arxiv.org/html/2609.08956v1#S5.T3",
          "before": 8.1656,
          "after": 8.1656,
          "n": 50
        },
        {
          "study": "f10-lws",
          "url": "https://arxiv.org/html/2606.07547v2#S5.T6",
          "before": 8.5692,
          "after": 8.5692,
          "n": 51
        },
        {
          "study": "f10-liveact",
          "url": "https://arxiv.org/html/2612.32383v1#S4.T3",
          "before": 8.3227,
          "after": 8.3227,
          "n": 50
        }
      ]
    }
  ],
  "repeatChanges": 21,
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
