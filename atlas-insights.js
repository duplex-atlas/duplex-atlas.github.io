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
    "gemini-3-1-flash-live-preview": {
      "views": [
        1,
        1,
        1,
        1
      ],
      "records": [
        "gem31",
        "gem31",
        "gem31",
        "gem31"
      ],
      "withdrawal": [
        1,
        32
      ],
      "absent": 0,
      "reverse": 1
    },
    "rt15": {
      "views": [
        2,
        2,
        2,
        2
      ],
      "records": [
        "rt15",
        "rt15",
        "rt15",
        "rt15"
      ],
      "withdrawal": [
        1,
        37
      ],
      "absent": 0,
      "reverse": 2
    },
    "gemini-3-8-live": {
      "views": [
        3,
        3,
        3,
        3
      ],
      "records": [
        "gem38",
        "gem38",
        "gem38",
        "gem38"
      ],
      "withdrawal": [
        2,
        38
      ],
      "absent": 0,
      "reverse": 3
    },
    "rt2": {
      "views": [
        4,
        4,
        4,
        4
      ],
      "records": [
        "rt2",
        "rt2",
        "rt2",
        "rt2"
      ],
      "withdrawal": [
        2,
        4
      ],
      "absent": 0,
      "reverse": 4
    },
    "fishRealtimeMini": {
      "views": [
        5,
        5,
        5,
        5
      ],
      "records": [
        "fishRealtimeMini",
        "fishRealtimeMini",
        "fishRealtimeMini",
        "fishRealtimeMini"
      ],
      "withdrawal": [
        4,
        61
      ],
      "absent": 0,
      "reverse": 6
    },
    "mini": {
      "views": [
        6,
        10,
        6,
        10
      ],
      "records": [
        "mini",
        "mini",
        "mini",
        "mini"
      ],
      "withdrawal": [
        3,
        11
      ],
      "absent": 0,
      "reverse": 18
    },
    "grok3": {
      "views": [
        7,
        6,
        7,
        6
      ],
      "records": [
        "grok3",
        "grok3",
        "grok3",
        "grok3"
      ],
      "withdrawal": [
        6,
        32
      ],
      "absent": 0,
      "reverse": 7
    },
    "step": {
      "views": [
        8,
        7,
        8,
        7
      ],
      "records": [
        "step",
        "step",
        "step",
        "step"
      ],
      "withdrawal": [
        6,
        16
      ],
      "absent": 0,
      "reverse": 5
    },
    "gptlive": {
      "views": [
        9,
        9,
        9,
        9
      ],
      "records": [
        "gptlive-openmoss",
        "gptlive-openmoss",
        "gptlive-openmoss",
        "gptlive-openmoss"
      ],
      "withdrawal": [
        4,
        15
      ],
      "absent": 0,
      "reverse": 8
    },
    "rt21": {
      "views": [
        10,
        11,
        10,
        11
      ],
      "records": [
        "rt21-openmoss",
        "rt21-openmoss",
        "rt21-openmoss",
        "rt21-openmoss"
      ],
      "withdrawal": [
        5,
        11
      ],
      "absent": 0,
      "reverse": 9
    },
    "lingLive1": {
      "views": [
        11,
        12,
        11,
        12
      ],
      "records": [
        "lingLive1",
        "lingLive1",
        "lingLive1",
        "lingLive1"
      ],
      "withdrawal": [
        9,
        28
      ],
      "absent": 1,
      "reverse": 10
    },
    "gemLive1": {
      "views": [
        12,
        13,
        12,
        13
      ],
      "records": [
        "gemLive1",
        "gemLive1",
        "gemLive1",
        "gemLive1"
      ],
      "withdrawal": [
        10,
        55
      ],
      "absent": 0,
      "reverse": 11
    },
    "qao30": {
      "views": [
        13,
        14,
        13,
        14
      ],
      "records": [
        "qwen30PlusMoss-aa-plus",
        "qwen30PlusMoss-aa-plus",
        "qwen30PlusMoss-aa-plus",
        "qwen30PlusMoss-aa-plus"
      ],
      "withdrawal": [
        12,
        16
      ],
      "absent": 0,
      "reverse": 12
    },
    "seed": {
      "views": [
        14,
        16,
        14,
        16
      ],
      "records": [
        "seed",
        "seed",
        "seed",
        "seed"
      ],
      "withdrawal": [
        6,
        15
      ],
      "absent": 1,
      "reverse": 14
    },
    "sophon29v2": {
      "views": [
        15,
        17,
        15,
        17
      ],
      "records": [
        "sophon29v2",
        "sophon29v2",
        "sophon29v2",
        "sophon29v2"
      ],
      "withdrawal": [
        7,
        57
      ],
      "absent": 0,
      "reverse": 15
    },
    "pers": {
      "views": [
        16,
        14,
        16,
        14
      ],
      "records": [
        "pers",
        "pers",
        "pers",
        "pers"
      ],
      "withdrawal": [
        8,
        31
      ],
      "absent": 0,
      "reverse": 12
    },
    "gptlive12": {
      "views": [
        16,
        18,
        16,
        18
      ],
      "records": [
        "gptlive12-high",
        "gptlive12-high",
        "gptlive12-high",
        "gptlive12-high"
      ],
      "withdrawal": [
        15,
        57
      ],
      "absent": 0,
      "reverse": 16
    },
    "gem4": {
      "views": [
        18,
        19,
        18,
        19
      ],
      "records": [
        "gem4",
        "gem4",
        "gem4",
        "gem4"
      ],
      "withdrawal": [
        16,
        20
      ],
      "absent": 0,
      "reverse": 17
    },
    "gander": {
      "views": [
        19,
        20,
        19,
        20
      ],
      "records": [
        "gander",
        "gander",
        "gander",
        "gander"
      ],
      "withdrawal": [
        9,
        35
      ],
      "absent": 0,
      "reverse": 27
    },
    "freeze": {
      "views": [
        20,
        8,
        20,
        8
      ],
      "records": [
        "freeze",
        "freeze",
        "freeze",
        "freeze"
      ],
      "withdrawal": [
        10,
        35
      ],
      "absent": 0,
      "reverse": 22
    },
    "museVoice": {
      "views": [
        21,
        21,
        21,
        21
      ],
      "records": [
        "museVoice",
        "museVoice",
        "museVoice",
        "museVoice"
      ],
      "withdrawal": [
        18,
        59
      ],
      "absent": 0,
      "reverse": 19
    },
    "elevenRtMax": {
      "views": [
        22,
        22,
        22,
        22
      ],
      "records": [
        "elevenRtMax-aa-max",
        "elevenRtMax-aa-max",
        "elevenRtMax-aa-max",
        "elevenRtMax-aa-max"
      ],
      "withdrawal": [
        19,
        61
      ],
      "absent": 0,
      "reverse": 21
    },
    "amphion-live-1-0": {
      "views": [
        23,
        23,
        23,
        23
      ],
      "records": [
        "amphionLive9b",
        "amphionLive9b",
        "amphionLive9b",
        "amphionLive9b"
      ],
      "withdrawal": [
        12,
        32
      ],
      "absent": 1,
      "reverse": 20
    },
    "realtime-venus": {
      "views": [
        24,
        27,
        24,
        27
      ],
      "records": [
        "va",
        "va",
        "va",
        "va"
      ],
      "withdrawal": [
        13,
        27
      ],
      "absent": 0,
      "reverse": 28
    },
    "gpt-realtime-unsuffixed": {
      "views": [
        25,
        24,
        25,
        24
      ],
      "records": [
        "rtMiniOct",
        "rtMiniOct",
        "rtMiniOct",
        "rtMiniOct"
      ],
      "withdrawal": [
        22,
        44
      ],
      "absent": 0,
      "reverse": 24
    },
    "mossLive11": {
      "views": [
        25,
        24,
        25,
        24
      ],
      "records": [
        "mossLive11",
        "mossLive11",
        "mossLive11",
        "mossLive11"
      ],
      "withdrawal": [
        14,
        25
      ],
      "absent": 1,
      "reverse": 24
    },
    "higgsRt": {
      "views": [
        27,
        26,
        27,
        26
      ],
      "records": [
        "higgsRt",
        "higgsRt",
        "higgsRt",
        "higgsRt"
      ],
      "withdrawal": [
        23,
        48
      ],
      "absent": 0,
      "reverse": 26
    },
    "nem11": {
      "views": [
        28,
        28,
        28,
        28
      ],
      "records": [
        "nem11",
        "nem11",
        "nem11",
        "nem11"
      ],
      "withdrawal": [
        15,
        28
      ],
      "absent": 0,
      "reverse": 35
    },
    "lychee": {
      "views": [
        29,
        29,
        36,
        36
      ],
      "records": [
        "lychee",
        "lychee",
        "lychee",
        "lychee"
      ],
      "withdrawal": [
        24,
        49
      ],
      "absent": 0,
      "reverse": 41
    },
    "higgs15": {
      "views": [
        30,
        30,
        29,
        29
      ],
      "records": [
        "higgs15",
        "higgs15",
        "higgs15",
        "higgs15"
      ],
      "withdrawal": [
        16,
        58
      ],
      "absent": 0,
      "reverse": 29
    },
    "opalCk": {
      "views": [
        31,
        31,
        30,
        30
      ],
      "records": [
        "opalCk",
        "opalCk",
        "opalCk",
        "opalCk"
      ],
      "withdrawal": [
        25,
        48
      ],
      "absent": 0,
      "reverse": 30
    },
    "q35FlashRealtime": {
      "views": [
        32,
        32,
        31,
        31
      ],
      "records": [
        "q35PlusRealtime",
        "q35PlusRealtime",
        "q35PlusRealtime",
        "q35PlusRealtime"
      ],
      "withdrawal": [
        23,
        49
      ],
      "absent": 0,
      "reverse": 32
    },
    "seedDuplex30": {
      "views": [
        32,
        32,
        31,
        31
      ],
      "records": [
        "seedDuplex30",
        "seedDuplex30",
        "seedDuplex30",
        "seedDuplex30"
      ],
      "withdrawal": [
        18,
        31
      ],
      "absent": 1,
      "reverse": 32
    },
    "sageInteraction": {
      "views": [
        34,
        34,
        33,
        33
      ],
      "records": [
        "sageInteraction-fish",
        "sageInteraction-fish",
        "sageInteraction-fish",
        "sageInteraction-fish"
      ],
      "withdrawal": [
        19,
        59
      ],
      "absent": 0,
      "reverse": 34
    },
    "moshikaRl": {
      "views": [
        35,
        35,
        34,
        34
      ],
      "records": [
        "moshikaRl",
        "moshikaRl",
        "moshikaRl",
        "moshikaRl"
      ],
      "withdrawal": [
        21,
        34
      ],
      "absent": 1,
      "reverse": 36
    },
    "qaudio": {
      "views": [
        35,
        36,
        34,
        35
      ],
      "records": [
        "qAudio31Plus",
        "qAudio31Plus",
        "qAudio31Plus",
        "qAudio31Plus"
      ],
      "withdrawal": [
        21,
        58
      ],
      "absent": 0,
      "reverse": 36
    },
    "duplexCascade": {
      "views": [
        37,
        37,
        36,
        36
      ],
      "records": [
        "duplexCascade",
        "duplexCascade",
        "duplexCascade",
        "duplexCascade"
      ],
      "withdrawal": [
        24,
        37
      ],
      "absent": 1,
      "reverse": 39
    },
    "personaRl": {
      "views": [
        38,
        39,
        38,
        39
      ],
      "records": [
        "personaRl",
        "personaRl",
        "personaRl",
        "personaRl"
      ],
      "withdrawal": [
        26,
        39
      ],
      "absent": 0,
      "reverse": 30
    },
    "gpt4o": {
      "views": [
        39,
        40,
        39,
        40
      ],
      "records": [
        "gpt4o",
        "gpt4o",
        "gpt4o",
        "gpt4o"
      ],
      "withdrawal": [
        31,
        40
      ],
      "absent": 0,
      "reverse": 38
    },
    "moshiRag": {
      "views": [
        40,
        37,
        40,
        36
      ],
      "records": [
        "moshiRag",
        "moshiRag",
        "moshiRag",
        "moshiRag"
      ],
      "withdrawal": [
        27,
        41
      ],
      "absent": 1,
      "reverse": 40
    },
    "raonChat": {
      "views": [
        41,
        41,
        41,
        41
      ],
      "records": [
        "raonChat",
        "raonChat",
        "raonChat",
        "raonChat"
      ],
      "withdrawal": [
        30,
        46
      ],
      "absent": 0,
      "reverse": 22
    },
    "gem20": {
      "views": [
        42,
        42,
        42,
        42
      ],
      "records": [
        "gem20",
        "gem20",
        "gem20",
        "gem20"
      ],
      "withdrawal": [
        28,
        55
      ],
      "absent": 0,
      "reverse": 42
    },
    "duplexomni": {
      "views": [
        43,
        43,
        43,
        43
      ],
      "records": [
        "avDuplexOmni",
        "avDuplexOmni",
        "avDuplexOmni",
        "avDuplexOmni"
      ],
      "withdrawal": [
        29,
        45
      ],
      "absent": 1,
      "reverse": 43
    },
    "gemDuplex1": {
      "views": [
        44,
        44,
        44,
        44
      ],
      "records": [
        "gemDuplex1",
        "gemDuplex1",
        "gemDuplex1",
        "gemDuplex1"
      ],
      "withdrawal": [
        36,
        44
      ],
      "absent": 0,
      "reverse": 45
    },
    "kyutai-moshi": {
      "views": [
        45,
        45,
        45,
        45
      ],
      "records": [
        "moska",
        "moska",
        "moska",
        "moska"
      ],
      "withdrawal": [
        31,
        46
      ],
      "absent": 0,
      "reverse": 44
    },
    "q38": {
      "views": [
        46,
        46,
        46,
        46
      ],
      "records": [
        "q38-sage",
        "q38-sage",
        "q38-sage",
        "q38-sage"
      ],
      "withdrawal": [
        33,
        51
      ],
      "absent": 0,
      "reverse": 46
    },
    "gem25": {
      "views": [
        47,
        47,
        47,
        47
      ],
      "records": [
        "gem25",
        "gem25",
        "gem25",
        "gem25"
      ],
      "withdrawal": [
        34,
        52
      ],
      "absent": 0,
      "reverse": 48
    },
    "sonic": {
      "views": [
        48,
        48,
        48,
        48
      ],
      "records": [
        "sonic",
        "sonic",
        "sonic",
        "sonic"
      ],
      "withdrawal": [
        35,
        48
      ],
      "absent": 1,
      "reverse": 49
    },
    "avSeed10": {
      "views": [
        49,
        49,
        49,
        49
      ],
      "records": [
        "avSeed10-openbmb55",
        "avSeed10-openbmb55",
        "avSeed10-openbmb55",
        "avSeed10-openbmb55"
      ],
      "withdrawal": [
        36,
        49
      ],
      "absent": 1,
      "reverse": 50
    },
    "flmAudio": {
      "views": [
        50,
        50,
        50,
        50
      ],
      "records": [
        "flmAudio",
        "flmAudio",
        "flmAudio",
        "flmAudio"
      ],
      "withdrawal": [
        42,
        50
      ],
      "absent": 0,
      "reverse": 47
    },
    "vita15": {
      "views": [
        51,
        51,
        51,
        51
      ],
      "records": [
        "vita15",
        "vita15",
        "vita15",
        "vita15"
      ],
      "withdrawal": [
        40,
        56
      ],
      "absent": 0,
      "reverse": 51
    },
    "bayling": {
      "views": [
        52,
        52,
        55,
        55
      ],
      "records": [
        "bayling",
        "bayling",
        "bayling",
        "bayling"
      ],
      "withdrawal": [
        45,
        63
      ],
      "absent": 0,
      "reverse": 52
    },
    "phonic11": {
      "views": [
        53,
        53,
        52,
        52
      ],
      "records": [
        "phonic11",
        "phonic11",
        "phonic11",
        "phonic11"
      ],
      "withdrawal": [
        44,
        55
      ],
      "absent": 0,
      "reverse": 53
    },
    "phonic1": {
      "views": [
        54,
        54,
        53,
        53
      ],
      "records": [
        "phonic1",
        "phonic1",
        "phonic1",
        "phonic1"
      ],
      "withdrawal": [
        45,
        58
      ],
      "absent": 0,
      "reverse": 54
    },
    "fActor": {
      "views": [
        55,
        55,
        54,
        54
      ],
      "records": [
        "fActor",
        "fActor",
        "fActor",
        "fActor"
      ],
      "withdrawal": [
        43,
        54
      ],
      "absent": 1,
      "reverse": 55
    },
    "kame": {
      "views": [
        56,
        56,
        56,
        56
      ],
      "records": [
        "kame-nano",
        "kame-nano",
        "kame-nano",
        "kame-nano"
      ],
      "withdrawal": [
        46,
        56
      ],
      "absent": 1,
      "reverse": 56
    },
    "ultra": {
      "views": [
        57,
        57,
        57,
        57
      ],
      "records": [
        "ultra",
        "ultra",
        "ultra",
        "ultra"
      ],
      "withdrawal": [
        47,
        57
      ],
      "absent": 1,
      "reverse": 57
    },
    "inkling": {
      "views": [
        57,
        57,
        57,
        57
      ],
      "records": [
        "inkling-delegated",
        "inkling-delegated",
        "inkling-delegated",
        "inkling-delegated"
      ],
      "withdrawal": [
        49,
        57
      ],
      "absent": 1,
      "reverse": 57
    },
    "nova2sonic": {
      "views": [
        59,
        59,
        59,
        59
      ],
      "records": [
        "nova2sonic-ck-turn",
        "nova2sonic-ck-turn",
        "nova2sonic-ck-turn",
        "nova2sonic-ck-turn"
      ],
      "withdrawal": [
        48,
        60
      ],
      "absent": 0,
      "reverse": 59
    },
    "synthExpressLive": {
      "views": [
        60,
        60,
        60,
        60
      ],
      "records": [
        "synthExpressLive-ck-turn",
        "synthExpressLive-ck-turn",
        "synthExpressLive-ck-turn",
        "synthExpressLive-ck-turn"
      ],
      "withdrawal": [
        51,
        60
      ],
      "absent": 1,
      "reverse": 60
    },
    "grokThink2": {
      "views": [
        60,
        60,
        60,
        60
      ],
      "records": [
        "grokThink2",
        "grokThink2",
        "grokThink2",
        "grokThink2"
      ],
      "withdrawal": [
        51,
        62
      ],
      "absent": 0,
      "reverse": 61
    },
    "gptlive11": {
      "views": [
        62,
        62,
        62,
        62
      ],
      "records": [
        "gptlive11-familiar-luna",
        "gptlive11-familiar-luna",
        "gptlive11-familiar-luna",
        "gptlive11-familiar-luna"
      ],
      "withdrawal": [
        54,
        63
      ],
      "absent": 0,
      "reverse": 61
    },
    "grokVtf1": {
      "views": [
        63,
        63,
        63,
        63
      ],
      "records": [
        "grokVtf1",
        "grokVtf1",
        "grokVtf1",
        "grokVtf1"
      ],
      "withdrawal": [
        56,
        63
      ],
      "absent": 2,
      "reverse": 63
    },
    "haru4": {
      "views": [
        64,
        64,
        64,
        64
      ],
      "records": [
        "haru4",
        "haru4",
        "haru4",
        "haru4"
      ],
      "withdrawal": [
        60,
        64
      ],
      "absent": 1,
      "reverse": 64
    },
    "miniOmni2": {
      "views": [
        65,
        65,
        65,
        65
      ],
      "records": [
        "miniOmni2",
        "miniOmni2",
        "miniOmni2",
        "miniOmni2"
      ],
      "withdrawal": [
        61,
        66
      ],
      "absent": 0,
      "reverse": 65
    },
    "voilaAutonomous": {
      "views": [
        66,
        66,
        66,
        66
      ],
      "records": [
        "voilaAutonomous",
        "voilaAutonomous",
        "voilaAutonomous",
        "voilaAutonomous"
      ],
      "withdrawal": [
        62,
        66
      ],
      "absent": 1,
      "reverse": 66
    }
  },
  "awaiting": 10,
  "verification": 32,
  "protocols": {
    "endpoints": 77,
    "behaviors": 23,
    "ledgers": [
      {
        "basis": "mixed",
        "repeat": "mean",
        "checked": 391,
        "ranked": 66,
        "awaiting": 10,
        "verification": 22,
        "zero": 28
      },
      {
        "basis": "mixed",
        "repeat": "latest",
        "checked": 391,
        "ranked": 66,
        "awaiting": 10,
        "verification": 22,
        "zero": 28
      },
      {
        "basis": "measured",
        "repeat": "mean",
        "checked": 391,
        "ranked": 66,
        "awaiting": 10,
        "verification": 22,
        "zero": 28
      },
      {
        "basis": "measured",
        "repeat": "latest",
        "checked": 391,
        "ranked": 66,
        "awaiting": 10,
        "verification": 22,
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
        "largestMove": 12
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
        "changedRanks": 32,
        "largestMove": 8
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
        "changedRanks": 13,
        "largestMove": 8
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
        "largestMove": 6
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
        "changedRanks": 6,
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
        "changedScores": 1,
        "changedRanks": 1,
        "largestMove": 1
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
        "changedRanks": 2,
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
        "changedScores": 1,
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
        "changedRanks": 3,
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
  "revision": "2026.12.25.2",
  "previous": "2026.12.25.1",
  "summary": {
    "releases": 66,
    "coverageOnly": 0,
    "affectedByEstimates": 2,
    "rerankedByEstimates": 13,
    "affectedByRouteOrder": 22,
    "rerankedByRouteOrder": 37,
    "possibleRankChanges": 13,
    "sourceGroups": 207,
    "affectScore": 56,
    "affectLeader": 4
  },
  "newTables": 0,
  "newRuns": 0,
  "changes": [
    {
      "id": "gemini-3-1-flash-live-preview",
      "name": "Gemini 3.1 Flash Live Preview",
      "from": 2,
      "to": 1,
      "then": 48.7924,
      "now": 48.7924,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "rt15",
      "name": "GPT-Realtime-1.5",
      "from": 3,
      "to": 2,
      "then": 48.4784,
      "now": 48.4784,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "gemini-3-8-live",
      "name": "Gemini 3.8 Live",
      "from": 5,
      "to": 3,
      "then": 46.7769,
      "now": 46.7769,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "rt2",
      "name": "GPT-Realtime-2",
      "from": 6,
      "to": 4,
      "then": 45.6222,
      "now": 45.6222,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "fishRealtimeMini",
      "name": "Fish Audio Realtime1-Mini",
      "from": 8,
      "to": 5,
      "then": 44.557,
      "now": 44.557,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "mini",
      "name": "MiniCPM-o 4.5",
      "from": 9,
      "to": 6,
      "then": 44.0167,
      "now": 44.0167,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "grok3",
      "name": "Grok Voice 3.0",
      "from": 11,
      "to": 7,
      "then": 42.8029,
      "now": 42.8029,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "step",
      "name": "StepAudio 3 Realtime",
      "from": 12,
      "to": 8,
      "then": 42.6873,
      "now": 42.6873,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "gptlive",
      "name": "GPT-Live-1",
      "from": 13,
      "to": 9,
      "then": 42.3068,
      "now": 42.3068,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "rt21",
      "name": "GPT-Realtime-2.1",
      "from": 14,
      "to": 10,
      "then": 41.8134,
      "now": 41.8134,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "lingLive1",
      "name": "LingX-Live-1",
      "from": 15,
      "to": 11,
      "then": 41.1012,
      "now": 41.1012,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "gemLive1",
      "name": "Gemini Live 1",
      "from": 16,
      "to": 12,
      "then": 40.7366,
      "now": 40.7366,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "qao30",
      "name": "Qwen Audio 3.0 Realtime",
      "from": 7,
      "to": 13,
      "then": 44.8958,
      "now": 40.5736,
      "recordChanged": true,
      "awaiting": false,
      "held": "qao30",
      "group": null
    },
    {
      "id": "seed",
      "name": "SeedDuplex 1.2.6.1",
      "from": 17,
      "to": 14,
      "then": 40.3128,
      "now": 40.3128,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "sophon29v2",
      "name": "Sophon-Realtime v2 (29B)",
      "from": 18,
      "to": 15,
      "then": 40.2094,
      "now": 40.2094,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "gptlive12",
      "name": "GPT-Live-1.2",
      "from": 19,
      "to": 16,
      "then": 39.8545,
      "now": 39.8545,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "pers",
      "name": "PersonaPlex-7B-v1",
      "from": 19,
      "to": 16,
      "then": 39.8746,
      "now": 39.8746,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "gem4",
      "name": "Gemini 4 Live",
      "from": 21,
      "to": 18,
      "then": 39.438,
      "now": 39.438,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "gander",
      "name": "Gander",
      "from": 22,
      "to": 19,
      "then": 39.3483,
      "now": 39.3483,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "freeze",
      "name": "Freeze-Omni",
      "from": 23,
      "to": 20,
      "then": 38.8502,
      "now": 38.8502,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "museVoice",
      "name": "Muse Realtime Voice",
      "from": 24,
      "to": 21,
      "then": 38.7245,
      "now": 38.7245,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "elevenRtMax",
      "name": "Eleven Realtime v1",
      "from": 25,
      "to": 22,
      "then": 38.0379,
      "now": 38.0379,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "amphion-live-1-0",
      "name": "AmphionLive-1.0",
      "from": 26,
      "to": 23,
      "then": 37.673,
      "now": 37.673,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "realtime-venus",
      "name": "Realtime-Venus",
      "from": 27,
      "to": 24,
      "then": 37.6297,
      "now": 37.6297,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "gpt-realtime-unsuffixed",
      "name": "GPT-Realtime",
      "from": 28,
      "to": 25,
      "then": 37.2217,
      "now": 37.2217,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "mossLive11",
      "name": "MOSS-Live-1.1",
      "from": 28,
      "to": 25,
      "then": 37.1851,
      "now": 37.1851,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "higgsRt",
      "name": "Higgs Realtime",
      "from": 30,
      "to": 27,
      "then": 36.9703,
      "now": 36.9703,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "nem11",
      "name": "NVIDIA NemotronLabs VoiceChat-11B",
      "from": 31,
      "to": 28,
      "then": 36.5391,
      "now": 36.5391,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "lychee",
      "name": "Lychee-FD",
      "from": 32,
      "to": 29,
      "then": 35.6201,
      "now": 35.6201,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "higgs15",
      "name": "Higgs Realtime 1.5",
      "from": 34,
      "to": 30,
      "then": 34.748,
      "now": 34.748,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "opalCk",
      "name": "Deepslate Opal",
      "from": 35,
      "to": 31,
      "then": 34.4479,
      "now": 34.4479,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "q35FlashRealtime",
      "name": "Qwen3.5-Omni Realtime",
      "from": 36,
      "to": 32,
      "then": 34.3328,
      "now": 34.3328,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "seedDuplex30",
      "name": "SeedDuplex 3.0",
      "from": 36,
      "to": 32,
      "then": 34.3023,
      "now": 34.3023,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "sageInteraction",
      "name": "Sage-Interaction",
      "from": 38,
      "to": 34,
      "then": 33.758,
      "now": 33.758,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "moshikaRl",
      "name": "Moshika-RL (Seamless)",
      "from": 39,
      "to": 35,
      "then": 32.1082,
      "now": 32.1082,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "qaudio",
      "name": "Qwen Audio 3.1 Realtime",
      "from": 4,
      "to": 35,
      "then": 48.1218,
      "now": 32.1004,
      "recordChanged": true,
      "awaiting": false,
      "held": "qaudio",
      "group": null
    },
    {
      "id": "duplexCascade",
      "name": "DuplexCascade",
      "from": 40,
      "to": 37,
      "then": 30.4812,
      "now": 30.4812,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "personaRl",
      "name": "PersonaPlex-RL (Seamless)",
      "from": 41,
      "to": 38,
      "then": 29.3965,
      "now": 29.3965,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "gpt4o",
      "name": "GPT-4o Realtime · 2024-12-17",
      "from": 42,
      "to": 39,
      "then": 29.0228,
      "now": 29.0228,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "moshiRag",
      "name": "MoshiRAG",
      "from": 43,
      "to": 40,
      "then": 28.846,
      "now": 28.846,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "raonChat",
      "name": "Raon-SpeechChat-9B",
      "from": 44,
      "to": 41,
      "then": 27.8541,
      "now": 27.8541,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "gem20",
      "name": "Gemini 2.0 Flash Live",
      "from": 45,
      "to": 42,
      "then": 27.2524,
      "now": 27.2524,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "duplexomni",
      "name": "DuplexOmni",
      "from": 46,
      "to": 43,
      "then": 26.8867,
      "now": 26.8867,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "gemDuplex1",
      "name": "Gemini Live Duplex 1",
      "from": 47,
      "to": 44,
      "then": 26.374,
      "now": 26.374,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "kyutai-moshi",
      "name": "Kyutai Moshi",
      "from": 50,
      "to": 45,
      "then": 24.3899,
      "now": 24.3899,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "q38",
      "name": "Qwen3.8-Omni-Flash-Realtime",
      "from": 52,
      "to": 46,
      "then": 21.6293,
      "now": 21.6293,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "gem25",
      "name": "Gemini 2.5 Native Audio",
      "from": 54,
      "to": 47,
      "then": 19.1897,
      "now": 19.1897,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "sonic",
      "name": "Nova Sonic v1",
      "from": 55,
      "to": 48,
      "then": 18.5134,
      "now": 18.5134,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "avSeed10",
      "name": "Seed-Realtime-1.0",
      "from": 56,
      "to": 49,
      "then": 17.4086,
      "now": 17.4086,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "flmAudio",
      "name": "FLM-Audio",
      "from": 57,
      "to": 50,
      "then": 16.7081,
      "now": 16.7081,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "vita15",
      "name": "VITA-1.5",
      "from": 58,
      "to": 51,
      "then": 14.3422,
      "now": 14.3422,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "bayling",
      "name": "BayLing-Duplex",
      "from": 60,
      "to": 52,
      "then": 11.2513,
      "now": 11.2513,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "phonic11",
      "name": "Phonic 1.1",
      "from": 61,
      "to": 53,
      "then": 11.003,
      "now": 11.003,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "phonic1",
      "name": "Phonic 1",
      "from": 62,
      "to": 54,
      "then": 10.7878,
      "now": 10.7878,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "fActor",
      "name": "F-Actor",
      "from": 63,
      "to": 55,
      "then": 10.5124,
      "now": 10.5124,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "kame",
      "name": "KAME",
      "from": 66,
      "to": 56,
      "then": 8.1773,
      "now": 8.1773,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "inkling",
      "name": "Inkling Interaction",
      "from": 67,
      "to": 57,
      "then": 7.3305,
      "now": 7.3305,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "ultra",
      "name": "Ultravox v0.7",
      "from": 67,
      "to": 57,
      "then": 7.3346,
      "now": 7.3346,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "nova2sonic",
      "name": "Amazon Nova 2 Sonic",
      "from": 69,
      "to": 59,
      "then": 7.2095,
      "now": 7.2095,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "grokThink2",
      "name": "Grok Voice Think Fast 2.0",
      "from": 71,
      "to": 60,
      "then": 6.8744,
      "now": 6.8744,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "synthExpressLive",
      "name": "Synthesia Express-Live",
      "from": 71,
      "to": 60,
      "then": 6.9245,
      "now": 6.9245,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "gptlive11",
      "name": "GPT-Live-1.1",
      "from": 49,
      "to": 62,
      "then": 25.1269,
      "now": 6.7838,
      "recordChanged": true,
      "awaiting": false,
      "held": "gptlive11-release",
      "group": null
    },
    {
      "id": "grokVtf1",
      "name": "Grok Voice Think Fast 1.0",
      "from": 75,
      "to": 63,
      "then": 4.9991,
      "now": 4.9991,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "haru4",
      "name": "Haru-4B",
      "from": 78,
      "to": 64,
      "then": 2.9698,
      "now": 2.9698,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "miniOmni2",
      "name": "Mini-Omni2",
      "from": 79,
      "to": 65,
      "then": 2.5219,
      "now": 2.5219,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "voilaAutonomous",
      "name": "Voila-Autonomous Preview",
      "from": 80,
      "to": 66,
      "then": 2.2243,
      "now": 2.2243,
      "recordChanged": false,
      "awaiting": false,
      "held": null,
      "group": null
    },
    {
      "id": "aliceLive",
      "name": "ALICE-Live",
      "from": 1,
      "to": null,
      "then": 50.0298,
      "now": null,
      "recordChanged": false,
      "awaiting": false,
      "held": "aliceLive-fdb",
      "group": null
    },
    {
      "id": "mossLive",
      "name": "MOSS-Live",
      "from": 10,
      "to": null,
      "then": 43.7483,
      "now": null,
      "recordChanged": false,
      "awaiting": false,
      "held": "mossLive",
      "group": null
    },
    {
      "id": "liveAct",
      "name": "LiveAct",
      "from": 33,
      "to": null,
      "then": 35.0002,
      "now": null,
      "recordChanged": false,
      "awaiting": false,
      "held": "liveAct-voice",
      "group": null
    },
    {
      "id": "mini55",
      "name": "MiniCPM-o 5.5",
      "from": 48,
      "to": null,
      "then": 25.7281,
      "now": null,
      "recordChanged": false,
      "awaiting": false,
      "held": "mini55-duplex",
      "group": null
    },
    {
      "id": "gptlive12quip",
      "name": "GPT-Live-1.2 Quip",
      "from": 51,
      "to": null,
      "then": 22.0367,
      "now": null,
      "recordChanged": false,
      "awaiting": false,
      "held": "gptlive12quip-release",
      "group": null
    },
    {
      "id": "awaken",
      "name": "Awaken · Qwen3-Omni",
      "from": 53,
      "to": null,
      "then": 21.2812,
      "now": null,
      "recordChanged": false,
      "awaiting": false,
      "held": "awaken",
      "group": null
    },
    {
      "id": "lws",
      "name": "Listen-Write-Speak",
      "from": 59,
      "to": null,
      "then": 13.3473,
      "now": null,
      "recordChanged": false,
      "awaiting": false,
      "held": "lws",
      "group": null
    },
    {
      "id": "lfm3fd",
      "name": "LFM3-Audio-2B Full-Duplex · MAdel121",
      "from": 64,
      "to": null,
      "then": 10.4088,
      "now": null,
      "recordChanged": false,
      "awaiting": false,
      "held": "lfm3fd",
      "group": null
    },
    {
      "id": "taste2",
      "name": "TASTE2",
      "from": 65,
      "to": null,
      "then": 9.6689,
      "now": null,
      "recordChanged": false,
      "awaiting": false,
      "held": "taste2-merge",
      "group": null
    },
    {
      "id": "familiar1",
      "name": "Familiar-1",
      "from": 70,
      "to": null,
      "then": 7.1299,
      "now": null,
      "recordChanged": false,
      "awaiting": false,
      "held": "familiar1",
      "group": null
    },
    {
      "id": "avaZero",
      "name": "Ava Zero",
      "from": 73,
      "to": null,
      "then": 6.0367,
      "now": null,
      "recordChanged": false,
      "awaiting": false,
      "held": "avaZero",
      "group": null
    },
    {
      "id": "sophon-realtime-flash",
      "name": "Sophon-Realtime",
      "from": 74,
      "to": null,
      "then": 5.2321,
      "now": null,
      "recordChanged": false,
      "awaiting": false,
      "held": "sophon4Flash",
      "group": null
    },
    {
      "id": "fullplex1",
      "name": "Fullplex 1",
      "from": 76,
      "to": null,
      "then": 4.6797,
      "now": null,
      "recordChanged": false,
      "awaiting": false,
      "held": "fullplex1",
      "group": null
    },
    {
      "id": "hydra11",
      "name": "Hydra 1.1",
      "from": 76,
      "to": null,
      "then": 4.7404,
      "now": null,
      "recordChanged": false,
      "awaiting": false,
      "held": "hydra11",
      "group": null
    },
    {
      "id": "rightNowV0",
      "name": "RightNow Duplex v0",
      "from": 81,
      "to": null,
      "then": 1.8304,
      "now": null,
      "recordChanged": false,
      "awaiting": false,
      "held": "rightNowV0",
      "group": null
    }
  ],
  "masking": {
    "testedReleases": 59,
    "oneBehavior": 7,
    "noPerformance": 0,
    "masks": 403,
    "rewardedMasks": 185,
    "rewardedReleases": 59,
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
      "rank": 29,
      "direct": 30.5344,
      "directRank": 36,
      "bounds": {
        "id": "lychee",
        "rank": 29,
        "score": 35.62009,
        "low": 30.53442,
        "high": 36.37068,
        "best": 29,
        "worst": 36
      }
    },
    {
      "id": "bayling",
      "score": 11.2513,
      "rank": 52,
      "direct": 8.9894,
      "directRank": 55,
      "bounds": {
        "id": "bayling",
        "rank": 52,
        "score": 11.25133,
        "low": 8.98943,
        "high": 12.81548,
        "best": 52,
        "worst": 55
      }
    }
  ],
  "shocks": [
    {
      "title": "InteractionBench",
      "url": "https://arxiv.org/html/2611.02430v1#S5.T6",
      "top": [
        "rt15"
      ]
    },
    {
      "title": "AnchorSpeech",
      "url": "https://arxiv.org/html/2609.05592v2#S5.T2",
      "top": [
        "gemini-3-1-flash-live-preview",
        "rt15"
      ]
    },
    {
      "title": "FDB v3",
      "url": "https://arxiv.org/html/2604.04847v1#S5.T3",
      "top": [
        "rt15"
      ]
    },
    {
      "title": "JoyAI-Talker · FDB v1.5",
      "url": "https://arxiv.org/html/2608.01119v1#S3.T5",
      "top": [
        "rt15"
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
  "repeatChanges": 22,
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
