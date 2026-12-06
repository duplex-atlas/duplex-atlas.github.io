# Duplex Atlas

English · [简体中文](./README.zh-CN.md)

Duplex Atlas compares full-duplex speech model versions using measurements from public research papers and vendor reports. The English homepage opens on the Atlas composite leaderboard. [Atlas leaderboard](https://duplex-atlas.github.io/) · [FDB leaderboard](https://duplex-atlas.github.io/?board=fdb#leaderboard) · [Raw capability matrix](https://duplex-atlas.github.io/?board=capabilities#leaderboard) · [Scenario benchmarks](https://duplex-atlas.github.io/#explore) · [中文版](https://duplex-atlas.github.io/zh/)

## What the Atlas score covers

Six speech interaction abilities contribute to the score across 19 observable behaviors. The leaderboard also displays latency in seconds under the tested hardware, inference precision and clock, and lists published multimodal and affect evaluations for each model. [Behavior map and scoring rules](https://duplex-atlas.github.io/#atlas-method)

| Area | Behaviors or measurements |
| --- | --- |
| Interruption handling | Answer the new request and distinguish genuine interruptions from backchannels in group speech. |
| False interruption resistance | Continue through listener acknowledgment, side talk and background speech. |
| Turn-taking | Meet the reply window, hold through a natural pause, take a completed turn, wait through an inserted pause before answering, and distinguish group turn endings from holds. |
| Dialogue quality | Ground answers in prior conversation and deliver requested tool results in speech. |
| Task execution | Strict tool-task success, multi-tool first-attempt success, handling a changed request, and completing an end-to-end spoken service task. |
| Interaction initiative and control | Respect a silence instruction, speak proactively when called for and acknowledge the speaker while listening. |
| Interaction latency | Stop latency, reply or first-audio onset and tool-result delivery under the source test conditions. |
| Multimodal & affect | Visual understanding, emotion perception and emotion generation. Open a cell for the tasks, measurements and sources. |

The **Multimodal & affect** column sorts by how many of its three areas have a published result for the named version or configuration. Read each result on its own scale. A video question, a test of recognizing emotion and a test of producing expressive speech answer different questions. Empty areas identify gaps in indexed evidence. These evaluations carry no performance or coverage points in the speech composite. Future updates can register additional areas and cite model-matched results in the [evidence registry](./atlas-extensions.js). [Multimodal and affect methodology](https://duplex-atlas.github.io/#extension-method)

The main score combines **90 performance points and 10 points for directly tested abilities**. Each of six abilities earns its full 10/6 points as soon as one recognized public test directly measures it for that model version. A measured zero qualifies. Additional reports on the same ability add evidence and earn no duplicate credit. The detail lists the reports behind each ability.

Each ability has a 15-point performance budget. Its behaviors divide that budget equally. For answering an interruption and continuing through a listener acknowledgment, one direct native result covers the whole behavior. Atlas takes FDB v1.5 first, or InteractionBench when it supplies the available result. A measured zero retains priority. The two protocols have different conditions and lack a validated score conversion. The release comparison includes a second ranking using only FDB for those two behaviors. Explicitly different conditions keep their own shares, including silence instructions before and during a conversation. [Scoring method](https://duplex-atlas.github.io/#atlas-method) · [All 36 versions before and after](./reviews/2026.12.05.9.md)

When independent reports repeat a comparable test, the default board uses the latest published measurement. Select **Mean across reports** to give each independent evaluation one vote. Moshi scored 50% and 61% for answering an interruption and 6% and 26% for continuing through an acknowledgment. The default uses 61% and 26%. The means are 55.5% and 16%. [Default ranking](https://duplex-atlas.github.io/#leaderboard) · [Full ranking using report means](https://duplex-atlas.github.io/?repeats=mean#leaderboard)

GPT-Live-1 can delegate reasoning to different backends. Atlas ranks each documented test configuration separately, with its own performance and ability credit. InteractionBench used GPT-5.5, the OpenAI FDB v3 report specified Terra at low effort, Joi used GPT-5.6-Terra, and Sierra used GPT-6 Astra at medium effort. MultiPartyTurnBench documented a Marin Live session with internal floor control and left the backend unspecified. Its measurements belong to that study’s row. [GPT-Live-1 configurations](https://duplex-atlas.github.io/?q=GPT-Live-1#leaderboard) · [InteractionBench setups](https://arxiv.org/html/2611.02430v1#S5.T3) · [MultiPartyTurnBench setups](https://arxiv.org/html/2610.20172v1#A7.T33)

For a generation comparison, compare the same calls. With GPT-6 Sol at low effort, GPT-Live-1 and 1.1 completed 81.9% and 83.8% of Cekura’s tasks. CellCog measured 134/160 and 91/160 direct questions handed off in its early-start test. Moving the first question to ten seconds gave 48/60 for both. Both studies report the original test conditions. [Cekura](https://benchmarks.cekura.ai/speech-to-speech/real-calls) · [Compare the two versions in CellCog](https://duplex-atlas.github.io/?run=cellcog-live-11&metric=cellDirect&a=gptlive&b=gptlive11&pair=cellcog-live-11#compare)

Qwen-Audio-3.0 scored 98%, 82% and 26% for continuing through an acknowledgment, side talk and background speech. These contribute 4.90, 4.10 and 1.30 points, totaling **10.30 of 15**. For Gemini 4 Live, Google’s 79.6% on Tau Voice v2 gives **2.985 of 3.75** points for end-to-end task completion and one task-execution endorsement. [Qwen Table 10](https://arxiv.org/html/2609.25176v1#S6.T10) · [Google launch results](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-4-live-gemini-4-live-translate/)

Sierra’s six-language Tau Voice v2 release reports 79.9% for GPT Live 1 at medium reasoning. This observation appears under its own configuration. Sierra’s 68.5% for Gemini 3.8 Live names the extended-thinking version. Google’s 65.1% comparison leaves the thinking setting unspecified. Atlas displays their settings separately. [Sierra report](https://sierra.ai/blog/tau-i18n) · [Indexed Sierra result](https://duplex-atlas.github.io/?run=tau-i18n&metric=tau#explore)

## Scores estimated across datasets

A total marked **≈** includes one or more estimates. Each row lists its measured and estimated inputs. Open the score to see the weight, source and formula for each. A measured target takes priority. The measurement used to infer that target is counted only once. Moving to **Measured only** recalculates the ranking with the same fixed weights. [Method and validation](https://duplex-atlas.github.io/#transfer-method)

- **Lychee-FD on Candor.** Its published synthetic pause takeover rate is 10%. Of six shared models, the three closest on synthetic speech increased by 7.2, 9.7 and 10.2 percentage points on Candor. Adding the median change gives **19.7%**. Lower is better. The six-model holdout error averaged **6.63 points** and reached 21.6. Copying each source score gave an average error of 8.20 points. This estimate assumes the recommended FDB pause scorer. [Inspect the estimate](https://duplex-atlas.github.io/?axis=turn&measure=transferCandorFromSynthetic#leaderboard)
- **Grok Voice 3.0 and Gemini 3.8 Live on FDB v3 single-step tasks.** Both scored 96.67% on Joi single-tool cases. The shared model, GPT-Realtime-1.5, scored 100% on Joi and 75% on FDB single-step, giving **about 72%** for each. With only one reference, the prediction error is unknown. [Inspect the two exploratory estimates](https://duplex-atlas.github.io/?axis=tools&measure=transferFdbEasyFromJoiSingle#leaderboard)

Register each supported pair in `transferSpecs` with its datasets, metrics, raw source tables, model versions and limitations. The site computes predictions from observations and suppresses one when a target measurement becomes available. [Cross-dataset calculation](./atlas-transfer.js)

## Calculated tool results

Five Joi-Bench systems have a reconstructed 140-case pass rate. For GPT-Live-1, 60 single-tool and 71 multi-tool passes give **131/140 = 93.57%**. FDB Tables 2 and 4 also identify the counts in each difficulty group. Reweighting the original FDB results to the 60:80 split used in Joi gives GPT-Realtime-1.5 **61.61%** on FDB tasks at that mix. Each calculated result shows its formula, source groups and interpretation. [Calculated results](https://duplex-atlas.github.io/?axis=tools&measure=joiPassPooled#leaderboard) · [Method and transfer check](https://duplex-atlas.github.io/#estimation-method)

Fourteen versions have a published FDB v3 strict pass rate. OpenAI reports **87%** for GPT-Live-1 with Terra at low reasoning effort. Its InteractionBench result used GPT-5.5, so the two configurations do not form a composite. GPT-Realtime-2 has separate 56% and 58% measurements in Qwen’s and OpenAI’s reports. The open-weight NemotronLabs VoiceChat-11B scored 33% in NVIDIA’s evaluation. [OpenAI evaluation](https://openai.com/index/introducing-gpt-live-1-in-the-api/#gpt-live-card-6) · [Qwen Table 11](https://arxiv.org/html/2609.25176v1#S6.T11) · [NVIDIA Table 4](https://arxiv.org/html/2609.21967v2#S5.T4)

## Compare the test conditions

BayLing-Duplex stopped within two seconds on **100%** of the interruptions in its authors’ InstructS2S-Eval experiment. The quality of its answer to the interrupting question was **3.27/5**. On the English HumDial-FDBench test, the released model yielded on **76.0%** of genuine interruptions and mistakenly stopped on **79.5%** of listener backchannels. Each report retains its test population and scoring rule. [BayLing on the leaderboard](https://duplex-atlas.github.io/?q=BayLing#leaderboard) · [Authors’ Table 2](https://arxiv.org/html/2606.14528v1#S4.T2) · [Independent HumDial results](https://arxiv.org/html/2610.35581v4#S5.T2)

Select two systems and compare a single report or choose an individual source and measure for each system. Each judgment names the behavior, population, statistic and setup that support or limit the comparison. The evidence includes the relevant original tables. [Same H100, same task](https://duplex-atlas.github.io/?a=mini&b=vuns&pair=multi-latency&run=multi-latency&metric=mptStopP50#compare) · [Cross-report stop timings](https://duplex-atlas.github.io/?a=freeze&b=rt2&pairMode=reports&runA=f15-orig&metricA=stop&runB=f15-qwen&metricB=stop#compare) · [Comparison conditions](https://duplex-atlas.github.io/#comparison-method)

Pair a capability score with latency from the deployment that produced it. In MultiPartyTurnBench, MiniCPM-o 4.5 yielded within the 1.5-second window on **1.4%** of genuine interruptions and its median time to finish the current utterance was **8.6 seconds**. Both were measured on the same single-H100 deployment. Its inference precision is undisclosed. [Inspect the pair](https://duplex-atlas.github.io/?a=mini&b=mini&pairMode=reports&runA=multi&metricA=yield&runB=multi-latency&metricB=mptStopP50#compare) · [Capability results](https://arxiv.org/html/2610.20172v1#S6.T4) · [Timing and protocol](https://arxiv.org/html/2610.20172v1#A7.SS2)

The hardware calculator starts with the selected capability result. A cross-device estimate requires a documented match on the tested checkpoint, inference precision, quantization, runtime and workload, plus calibration for the timing quantity of interest. In the independent streaming benchmark, llama.cpp-omni FP16 measured real-time factors of 0.27 on RTX 4090 and 0.46 on DGX Spark. Processing 10 seconds of media at those rates would take about 2.7 and 4.6 seconds. The H100 interruption experiment provides no calibration linking these rates to stopping time. [Hardware calculator](https://duplex-atlas.github.io/#hardware-calibration) · [Hardware measurements · Table 12](https://arxiv.org/html/2604.27393v1#S7.T12)

Two vLLM-Omni deployments of MiniCPM-o 4.5 answered the same 1,197 Daily-Omni questions on two H200 GPUs at concurrency 10. Both scored 64.83%, while the mean time to first audio packet was 16.17 seconds with two stages and 3.24 seconds with three. The report leaves inference precision and quantization unspecified. [Deployment results](https://duplex-atlas.github.io/#daily-omni) · [Original measurements](https://github.com/vllm-project/vllm-omni/pull/5228#issuecomment-5067234382) · [Benchmark configuration](https://github.com/vllm-project/vllm-omni/blob/ad3a162eb8a843c734b48f8462ecb63abbf4df9b/recipes/OpenBMB/MiniCPM-o-4_5.md#performance-comparison)

## FDB three-part score

**FDB stands for Full-Duplex-Bench.** The benchmark measures how speech models handle overlapping voices in v1.5 and spoken tool tasks in v3. Duplex Atlas defines the three-part composite and its weights using those two evaluations. [FDB v1.5](https://arxiv.org/html/2507.23159v4#S3.T2) · [FDB v3](https://arxiv.org/html/2604.04847v1#S4.T2) · [Formula and worked example](https://duplex-atlas.github.io/#fdb-method)

The library has 69 model versions (38 open weights and 31 hosted APIs) and 23 research or human baselines. The Atlas board has 80 model or configuration entries, of which 78 have a rank. Six model versions have complete matched FDB three-part scores.

The FDB score is the equal-weight mean of genuine interruption response, appropriate continuation, and strict tool-task Pass@1. Appropriate continuation is itself the mean of the backchannel, side-talk and background-speech continuation rates. All five input percentages must come from the same model version in the matched FDB v1.5 and FDB v3 report series. For example, Qwen-Audio-3.1-Realtime scores `(84.5 + (96.94 + 96 + 87) / 3 + 54) / 3 = 77.3` after rounding. [Overlap results](https://arxiv.org/html/2609.25176v1#S6.T10) · [Tool results](https://arxiv.org/html/2609.25176v1#S6.T11)

Cross-report ranks are provisional because test setups can differ. Switch to within-report ranking for a matched comparison. Ties at the displayed one-decimal precision share a rank. The seven-area matrix also includes models with partial coverage. Open a measurement to inspect its definition, conditions and source. An empty cell means the site has no indexed value for that behavior. A measured zero is retained. [Scoring methodology](https://duplex-atlas.github.io/#methodology)

## Explore and compare results

1. **Open Scenarios and choose a conversation scenario.** Try interrupting the model, then switch to saying “mm-hmm” while it speaks. The first question measures time to stop in seconds. The second measures how often the model keeps talking through a listener’s acknowledgment. [Interruption results](https://duplex-atlas.github.io/?run=f15-orig&metric=stop#explore) · [Backchannel results](https://duplex-atlas.github.io/?run=f15-orig&metric=bc#explore)
2. **Read one report at a time.** Select a metric heading to bring that column forward. The table explains when numeric sorting is available and when results retain their source order. Descriptive timing distributions show their original signed values. “Not listed” marks a missing figure. Measured zeros appear as 0. On a phone, expand **Report, sorting and filters** to change these options.
3. **Check two model rows to compare them.** Open the comparison to see their values side by side for that report. Check the model snapshots, timing method and settings alongside the source, especially when the models were tested under different conditions. [Compare GPT-4o Realtime and Nova Sonic v1 in FDB v1.5](https://duplex-atlas.github.io/?run=f15-orig&metric=stop&a=gpt4o&b=sonic&pair=f15-orig#compare)

## Model library

The model library lists inputs, outputs, training data, training methods, weight availability and licensing, with links to the original documentation. [Browse model profiles](https://duplex-atlas.github.io/#library)

## Data and maintenance

The Monday and Thursday audit follows author sites, official submissions, repository changes and paper revisions. Run `python scripts/audit-fdb.py`, `python scripts/audit-speech-sources.py` and `python scripts/audit-published.py` to compare supported tables with their sources. Click a leaderboard column twice to reverse its order. Each displayed latency identifies the event, unit and source observation. [Author tables](https://duplex-atlas.github.io/#published) · [FDB channels](./reviews/sources-fdb.json) · [Conversation channels](./reviews/sources-conversation.json) · [Speech channels](./reviews/sources-speech.json) · [Serving and audiovisual channels](./reviews/sources-serving.json)

The Monday and Thursday update checks the DuplexAct-Bench authors’ results page, its Git history and arXiv revisions. The paper’s Tables 2 and 3 appear as Tables 1 and 2 on the website. They cover the same 12 systems. Eight were tested in English and Chinese, and four in English alone. To compare the local entries with the current author tables, run `python scripts/audit-duplexact.py`. A saved copy of the authors’ HTML can be passed as an argument to reproduce a particular snapshot. [Atlas behavior results](https://duplex-atlas.github.io/?run=act&metric=userN#explore) · [Atlas content and timing](https://duplex-atlas.github.io/?run=act-content-timing&metric=actUserContent#explore) · [Author results](https://alitaxky.icu/DuplexAct-Bench/#results) · [Result-page changes](https://github.com/Alita-xky/DuplexAct-Bench/commits/main/index.html) · [Paper versions](https://arxiv.org/abs/2609.39446)

Two repository skills document the calculations and include read-only Node.js audits. Use `$duplex-atlas-estimates` to decide whether a missing result can be inferred and inspect its held-out errors. Use `$duplex-atlas-scoring` to trace a model from the original measurements through its behavior weights, Atlas rank and separate FDB score. Each skill includes a worked example and a command to reproduce it. [Missing-result estimates](./.agents/skills/duplex-atlas-estimates/SKILL.md) · [Scores and rankings](./.agents/skills/duplex-atlas-scoring/SKILL.md)

Release `2026.12.05.15` contains 3,233 published numeric results in 86 scenario tables. Another 54 author tables retain original configurations, diagnostics and trial counts and overlap some scenario results. Three cross-dataset estimates and 15 within-protocol calculations are available. The hardware table includes real-time factor and memory by device. The Daily-Omni comparison lists ten measurements for each deployment. [Model-by-model changes](./reviews/2026.12.05.13.md) · [Dataset and revisions](./atlas-data.js)

Add results only when they can be traced to a public primary source. Register the paper's table or the official report in `sources`. In `runs`, record the tested model version, conditions and metrics. Enter each row's `values` in the same order as its experiment's `metrics`, using `null` for a missing value. Keep independent evaluations of the same protocol in separate runs. When revising the data, update `asOf`, `revision` and `changes`.

The Chinese edition shares the results and source URLs with the English edition. Update its translated text alongside the English descriptions. [Chinese translations](./atlas-zh.js)

Both editions derive the leaderboard from the same data. For a new measurement, record the specific behavior, units, denominator or timing boundary and source table. Keep a paper’s aggregate distinguishable from its component results. A scoring input must match its column’s named protocol and measure. When adding an FDB evaluation, check versions and conditions before registering matched experiments. [Ranking calculation and metric mapping](./atlas-ranking.js)

The site uses static HTML, CSS and JavaScript. Open [index.html](./index.html) in a browser to preview it locally.

The site serves its own fonts. License notices are included for [Source Serif 4](./fonts/source-serif-4-OFL.txt) and [Source Sans 3](./fonts/source-sans-3-OFL.txt).
