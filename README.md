# Duplex Atlas

English · [简体中文](./README.zh-CN.md)

Duplex Atlas compares full-duplex speech model versions using measurements from public research papers and vendor reports. The English homepage opens on the Atlas composite leaderboard. [Atlas leaderboard](https://duplex-atlas.github.io/) · [FDB leaderboard](https://duplex-atlas.github.io/?board=fdb#leaderboard) · [Raw capability matrix](https://duplex-atlas.github.io/?board=capabilities#leaderboard) · [Scenario benchmarks](https://duplex-atlas.github.io/#explore) · [中文版](https://duplex-atlas.github.io/zh/)

## What the Atlas score covers

Atlas tracks six areas. Five percentage references contribute to the provisional composite: responding to an interruption and continuing after a listener backchannel (FDB v1.5), entering the reply window and answering from conversation context (InteractionBench), and strict tool-task Pass@1 (FDB v3). Stopping, reply onset and tool times keep their units, clock and measurement boundary. Current FDB reports do not provide a common calibration for a cross-hardware stop score.

Of 31 model versions, 21 have a reference percentage and 8 meet the composite threshold of at least three references from at least two protocols. The mean gives each covered reference equal weight. Coverage and evaluated configurations can differ. For example, Gemini 3.1 Flash Live Preview scores (96 + 88 + 54) / 3 = **79.3** on three of five percentages. Its 1,115 ms reply onset is visible in the latency evidence. [Method and worked example](https://duplex-atlas.github.io/#atlas-method)

## Compare the test conditions

Select two systems and compare a single report or choose an individual source and measure for each system. Each judgment names the behavior, population, statistic and setup that support or limit the comparison. The evidence includes the relevant original tables. [Same H100, same task](https://duplex-atlas.github.io/?a=mini&b=vuns&pair=multi-latency&run=multi-latency&metric=mptStopP50#compare) · [Cross-report stop timings](https://duplex-atlas.github.io/?a=freeze&b=rt2&pairMode=reports&runA=f15-orig&metricA=stop&runB=f15-qwen&metricB=stop#compare) · [Comparison conditions](https://duplex-atlas.github.io/#comparison-method)

The hardware calculator uses paired MiniCPM-o 4.5 streaming real-time factors (RTF) from its technical report. On RTX 4090 and DGX Spark, llama.cpp-omni FP16 measured 0.27 and 0.46 respectively. A 10-second media workload would thus take about 2.7 and 4.6 seconds to process at those rates. INT4 gives a different ratio. For end-to-end stop or reply time, separate evidence must establish the hardware-dependent portion and the remaining pipeline delay. [Hardware calculator](https://duplex-atlas.github.io/#hardware-calibration) · [Source · Table 12](https://arxiv.org/html/2604.27393v1#S7.T12)

## FDB three-part score

**FDB stands for Full-Duplex-Bench.** The benchmark measures how speech models handle overlapping voices in v1.5 and spoken tool tasks in v3. Duplex Atlas defines the three-part composite and its weights using those two evaluations. [FDB v1.5](https://arxiv.org/html/2507.23159v4#S3.T2) · [FDB v3](https://arxiv.org/html/2604.04847v1#S4.T2) · [Formula and worked example](https://duplex-atlas.github.io/#fdb-method)

The current snapshot includes 31 model versions (12 open weights, 19 hosted APIs). Six have a complete FDB three-part score. Access badges describe how the evaluated version is available. Filter by access to see which models qualify while keeping their scores and ranks in the selected comparison. Four research or human baselines are available in the scenario explorer and model library.

The FDB score is the equal-weight mean of genuine interruption response, appropriate continuation, and strict tool-task Pass@1. Appropriate continuation is itself the mean of the backchannel, side-talk and background-speech continuation rates. All five input percentages must come from the same model version in the matched FDB v1.5 and FDB v3 report series. For example, Qwen-Audio-3.1-Realtime scores `(84.5 + (96.94 + 96 + 87) / 3 + 54) / 3 = 77.3` after rounding. [Overlap results](https://arxiv.org/html/2609.25176v1#S6.T10) · [Tool results](https://arxiv.org/html/2609.25176v1#S6.T11)

Cross-report ranks are provisional because test setups can differ. Switch to within-report ranking for a matched comparison. Ties at the displayed one-decimal precision share a rank. The six-capability matrix also includes models with partial coverage. Open a measurement to inspect its original units, conditions and source. An empty cell means the site has no indexed value for that behavior. A measured zero is retained. [Scoring methodology](https://duplex-atlas.github.io/#methodology)

## Explore and compare results

1. **Open Scenarios and choose a conversation scenario.** Try interrupting the model, then switch to saying “mm-hmm” while it speaks. The first question measures time to stop in seconds. The second measures how often the model keeps talking through a listener’s acknowledgment. [Interruption results](https://duplex-atlas.github.io/?run=f15-orig&metric=stop#explore) · [Backchannel results](https://duplex-atlas.github.io/?run=f15-orig&metric=bc#explore)
2. **Read one report at a time.** Select a metric heading to bring that column forward. The table explains when numeric sorting is available and when results retain their source order. Descriptive timing distributions show their original signed values. “Not listed” marks a missing figure. Measured zeros appear as 0. On a phone, expand **Report, sorting and filters** to change these options.
3. **Check two model rows to compare them.** Open the comparison to see their values side by side for that report. Check the model snapshots, timing method and settings alongside the source, especially when the models were tested under different conditions. [Compare GPT-4o Realtime and Nova Sonic v1 in FDB v1.5](https://duplex-atlas.github.io/?run=f15-orig&metric=stop&a=gpt4o&b=sonic&pair=f15-orig#compare)

## Model library

The model library lists inputs, outputs, training data, training methods, weight availability and licensing, with links to the original documentation. [Browse model profiles](https://duplex-atlas.github.io/#library)

## Data and maintenance

Snapshot `2026.12.05.1` covers 492 public values in 20 evaluation tables and 35 models and baselines. The hardware calculator also includes seven measured RTF values and one published out-of-memory result. [Dataset and revision history](./atlas-data.js)

Add results only when they can be traced to a public primary source. Register the paper's table or the official report in `sources`. In `runs`, record the tested model version, conditions and metrics. Enter each row's `values` in the same order as its experiment's `metrics`, using `null` for a missing value. Keep independent evaluations of the same protocol in separate runs. When revising the data, update `asOf`, `revision` and `changes`.

The Chinese edition shares the results and source URLs with the English edition. Update its translated text alongside the English descriptions. [Chinese translations](./atlas-zh.js)

Both editions derive the leaderboard from the same data. For a new measurement, record the specific behavior, units, denominator or timing boundary and source table. Keep a paper’s aggregate distinguishable from its component results. A scoring input must match its column’s named protocol and measure. When adding an FDB evaluation, check versions and conditions before registering matched experiments. [Ranking calculation and metric mapping](./atlas-ranking.js)

The site uses static HTML, CSS and JavaScript. Open [index.html](./index.html) in a browser to preview it locally.

The site serves its own fonts. License notices are included for [Source Serif 4](./fonts/source-serif-4-OFL.txt) and [Source Sans 3](./fonts/source-sans-3-OFL.txt).
