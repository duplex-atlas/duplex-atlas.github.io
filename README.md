# Duplex Atlas

English · [简体中文](./README.zh-CN.md)

Duplex Atlas compares full-duplex speech model versions using measurements from public research papers and vendor reports. The English homepage opens on the Atlas composite leaderboard. [Atlas leaderboard](https://duplex-atlas.github.io/) · [FDB leaderboard](https://duplex-atlas.github.io/?board=fdb#leaderboard) · [Raw capability matrix](https://duplex-atlas.github.io/?board=capabilities#leaderboard) · [Scenario benchmarks](https://duplex-atlas.github.io/#explore) · [中文版](https://duplex-atlas.github.io/zh/)

## What the Atlas score covers

Atlas tracks six areas. Five percentage references contribute to the provisional composite: responding to an interruption and continuing after a listener backchannel (FDB v1.5), entering the reply window and answering from conversation context (InteractionBench), and strict tool-task Pass@1 (FDB v3). Stopping, reply onset and tool times keep their units, clock and measurement boundary. Current FDB reports do not provide a common calibration for a cross-hardware stop score.

Of 36 model versions, 22 have at least one scored reference and 8 qualify for the composite. This requires three references from at least two protocols with no known conflict in the tested reasoning backend. Available references have equal weight. For example, Gemini 3.1 Flash Live Preview scores (96 + 88 + 54) / 3 = **79.3**. [Method and worked example](https://duplex-atlas.github.io/#atlas-method)

## Scores estimated across datasets

When a model has a result on just one dataset, shared model versions can help estimate its score on the other. The homepage marks those results with ≈. Open one to see the source observation, the shared models’ results on both datasets and the calculation. Only observed inputs count toward composite coverage and ranking. [Method and validation](https://duplex-atlas.github.io/#transfer-method)

- **Lychee-FD on Candor.** Its published synthetic pause takeover rate is 10%. Of six shared models, the three closest on synthetic speech increased by 7.2, 9.7 and 10.2 percentage points on Candor. Adding the median change gives **19.7%**. Lower is better. The six-model holdout error averaged **6.63 points** and reached 21.6. Copying each source score gave an average error of 8.20 points. This estimate assumes the recommended FDB pause scorer. [Inspect the estimate](https://duplex-atlas.github.io/?axis=turn&measure=transferCandorFromSynthetic#leaderboard)
- **Grok Voice 3.0 and Gemini 3.8 Live on FDB v3 single-step tasks.** Both scored 96.67% on Joi single-tool cases. The shared model, GPT-Realtime-1.5, scored 100% on Joi and 75% on FDB single-step, giving **about 72%** for each. With only one reference, the prediction error is unknown. [Inspect the two exploratory estimates](https://duplex-atlas.github.io/?axis=tools&measure=transferFdbEasyFromJoiSingle#leaderboard)

Register each supported pair in `transferSpecs` with its datasets, metrics, raw source tables, model versions and limitations. The site computes predictions from observations and suppresses one when a target measurement becomes available. [Cross-dataset calculation](./atlas-transfer.js)

## Calculated tool results

Five Joi-Bench systems have a reconstructed 140-case pass rate. For GPT-Live-1, 60 single-tool and 71 multi-tool passes give **131/140 = 93.57%**. FDB Tables 2 and 4 also identify the counts in each difficulty group. Reweighting the original FDB results to the 60:80 split used in Joi gives GPT-Realtime-1.5 **61.61%** on FDB tasks at that mix. Each calculated result shows its formula, source groups and interpretation. [Calculated results](https://duplex-atlas.github.io/?axis=tools&measure=joiPassPooled#leaderboard) · [Method and transfer check](https://duplex-atlas.github.io/#estimation-method)

Fourteen versions have a published FDB v3 strict pass rate. OpenAI reports **87%** for GPT-Live-1 with Terra at low reasoning effort. Its InteractionBench result used GPT-5.5, so the two configurations do not form a composite. GPT-Realtime-2 has separate 56% and 58% measurements in Qwen’s and OpenAI’s reports. The open-weight NemotronLabs VoiceChat-11B scored 33% in NVIDIA’s evaluation. [OpenAI evaluation](https://openai.com/index/introducing-gpt-live-1-in-the-api/#gpt-live-card-6) · [Qwen Table 11](https://arxiv.org/html/2609.25176v1#S6.T11) · [NVIDIA Table 4](https://arxiv.org/html/2609.21967v2#S5.T4)

## Compare the test conditions

Select two systems and compare a single report or choose an individual source and measure for each system. Each judgment names the behavior, population, statistic and setup that support or limit the comparison. The evidence includes the relevant original tables. [Same H100, same task](https://duplex-atlas.github.io/?a=mini&b=vuns&pair=multi-latency&run=multi-latency&metric=mptStopP50#compare) · [Cross-report stop timings](https://duplex-atlas.github.io/?a=freeze&b=rt2&pairMode=reports&runA=f15-orig&metricA=stop&runB=f15-qwen&metricB=stop#compare) · [Comparison conditions](https://duplex-atlas.github.io/#comparison-method)

Pair a capability score with latency from the deployment that produced it. In MultiPartyTurnBench, MiniCPM-o 4.5 yielded within the 1.5-second window on **1.4%** of genuine interruptions and its median time to finish the current utterance was **8.6 seconds**. Both were measured on the same single-H100 deployment. Its inference precision is undisclosed. [Inspect the pair](https://duplex-atlas.github.io/?a=mini&b=mini&pairMode=reports&runA=multi&metricA=yield&runB=multi-latency&metricB=mptStopP50#compare) · [Capability results](https://arxiv.org/html/2610.20172v1#S6.T4) · [Timing and protocol](https://arxiv.org/html/2610.20172v1#A7.SS2)

The hardware calculator starts with the selected capability result. A cross-device estimate requires a documented match on the tested checkpoint, inference precision, quantization, runtime and workload, plus calibration for the timing quantity of interest. In the independent streaming benchmark, llama.cpp-omni FP16 measured real-time factors of 0.27 on RTX 4090 and 0.46 on DGX Spark. Processing 10 seconds of media at those rates would take about 2.7 and 4.6 seconds. The H100 interruption experiment provides no calibration linking these rates to stopping time. [Hardware calculator](https://duplex-atlas.github.io/#hardware-calibration) · [Hardware measurements · Table 12](https://arxiv.org/html/2604.27393v1#S7.T12)

Two vLLM-Omni deployments of MiniCPM-o 4.5 answered the same 1,197 Daily-Omni questions on two H200 GPUs at concurrency 10. Both scored 64.83%, while the mean time to first audio packet was 16.17 seconds with two stages and 3.24 seconds with three. The report leaves inference precision and quantization unspecified. [Deployment results](https://duplex-atlas.github.io/#daily-omni) · [Original measurements](https://github.com/vllm-project/vllm-omni/pull/5228#issuecomment-5067234382) · [Benchmark configuration](https://github.com/vllm-project/vllm-omni/blob/ad3a162eb8a843c734b48f8462ecb63abbf4df9b/recipes/OpenBMB/MiniCPM-o-4_5.md#performance-comparison)

## FDB three-part score

**FDB stands for Full-Duplex-Bench.** The benchmark measures how speech models handle overlapping voices in v1.5 and spoken tool tasks in v3. Duplex Atlas defines the three-part composite and its weights using those two evaluations. [FDB v1.5](https://arxiv.org/html/2507.23159v4#S3.T2) · [FDB v3](https://arxiv.org/html/2604.04847v1#S4.T2) · [Formula and worked example](https://duplex-atlas.github.io/#fdb-method)

The current snapshot includes 36 model versions (17 open weights, 19 hosted APIs). Six have a complete FDB three-part score. Access badges describe how the evaluated version is available. Filter by access to see which models qualify while keeping their scores and ranks in the selected comparison. Eight research or human baselines are available in the scenario explorer and model library.

The FDB score is the equal-weight mean of genuine interruption response, appropriate continuation, and strict tool-task Pass@1. Appropriate continuation is itself the mean of the backchannel, side-talk and background-speech continuation rates. All five input percentages must come from the same model version in the matched FDB v1.5 and FDB v3 report series. For example, Qwen-Audio-3.1-Realtime scores `(84.5 + (96.94 + 96 + 87) / 3 + 54) / 3 = 77.3` after rounding. [Overlap results](https://arxiv.org/html/2609.25176v1#S6.T10) · [Tool results](https://arxiv.org/html/2609.25176v1#S6.T11)

Cross-report ranks are provisional because test setups can differ. Switch to within-report ranking for a matched comparison. Ties at the displayed one-decimal precision share a rank. The six-capability matrix also includes models with partial coverage. Open a measurement to inspect its original units, conditions and source. An empty cell means the site has no indexed value for that behavior. A measured zero is retained. [Scoring methodology](https://duplex-atlas.github.io/#methodology)

## Explore and compare results

1. **Open Scenarios and choose a conversation scenario.** Try interrupting the model, then switch to saying “mm-hmm” while it speaks. The first question measures time to stop in seconds. The second measures how often the model keeps talking through a listener’s acknowledgment. [Interruption results](https://duplex-atlas.github.io/?run=f15-orig&metric=stop#explore) · [Backchannel results](https://duplex-atlas.github.io/?run=f15-orig&metric=bc#explore)
2. **Read one report at a time.** Select a metric heading to bring that column forward. The table explains when numeric sorting is available and when results retain their source order. Descriptive timing distributions show their original signed values. “Not listed” marks a missing figure. Measured zeros appear as 0. On a phone, expand **Report, sorting and filters** to change these options.
3. **Check two model rows to compare them.** Open the comparison to see their values side by side for that report. Check the model snapshots, timing method and settings alongside the source, especially when the models were tested under different conditions. [Compare GPT-4o Realtime and Nova Sonic v1 in FDB v1.5](https://duplex-atlas.github.io/?run=f15-orig&metric=stop&a=gpt4o&b=sonic&pair=f15-orig#compare)

## Model library

The model library lists inputs, outputs, training data, training methods, weight availability and licensing, with links to the original documentation. [Browse model profiles](https://duplex-atlas.github.io/#library)

## Data and maintenance

Snapshot `2026.12.05.4` covers 558 published values in 29 evaluation tables across 36 model versions and eight baselines. The leaderboard also lists 15 within-protocol calculations and three cross-dataset estimates. The hardware calculator contains seven measured RTF values and one out-of-memory result. Daily-Omni adds four deployment measures for each of two configurations. [Dataset and revision history](./atlas-data.js) · [Calculations](./atlas-estimates.js)

Add results only when they can be traced to a public primary source. Register the paper's table or the official report in `sources`. In `runs`, record the tested model version, conditions and metrics. Enter each row's `values` in the same order as its experiment's `metrics`, using `null` for a missing value. Keep independent evaluations of the same protocol in separate runs. When revising the data, update `asOf`, `revision` and `changes`.

The Chinese edition shares the results and source URLs with the English edition. Update its translated text alongside the English descriptions. [Chinese translations](./atlas-zh.js)

Both editions derive the leaderboard from the same data. For a new measurement, record the specific behavior, units, denominator or timing boundary and source table. Keep a paper’s aggregate distinguishable from its component results. A scoring input must match its column’s named protocol and measure. When adding an FDB evaluation, check versions and conditions before registering matched experiments. [Ranking calculation and metric mapping](./atlas-ranking.js)

The site uses static HTML, CSS and JavaScript. Open [index.html](./index.html) in a browser to preview it locally.

The site serves its own fonts. License notices are included for [Source Serif 4](./fonts/source-serif-4-OFL.txt) and [Source Sans 3](./fonts/source-sans-3-OFL.txt).
