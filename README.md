# Duplex Atlas

English · [简体中文](./README.zh-CN.md)

Duplex Atlas compares full-duplex speech model versions using measurements from public research papers and vendor reports. The English homepage opens on the Atlas composite leaderboard. [Atlas leaderboard](https://duplex-atlas.github.io/) · [FDB leaderboard](https://duplex-atlas.github.io/?board=fdb#leaderboard) · [Raw capability matrix](https://duplex-atlas.github.io/?board=capabilities#leaderboard) · [Scenario benchmarks](https://duplex-atlas.github.io/#explore) · [中文版](https://duplex-atlas.github.io/zh/)

## Atlas composite across public benchmarks

Atlas organizes public results into six areas. Each score column specifies one reference behavior. The columns use FDB v1.5 response to a new request, FDB v1.5 continuation after a listener backchannel, InteractionBench turn-window pass rate, FDB v1.5 stop latency after interruption, InteractionBench groundedness-probe pass rate, and FDB v3 strict tool-task Pass@1. Stop times are converted relative to the median of the same experiment and clock group. The other five references use the reported percentages.

Of 31 model versions, 21 have at least one reference score and 8 qualify for a provisional composite. Eligibility requires at least three references and two protocols. The composite averages available reference scores equally. Open a cell to see the exact behavior, units, configuration and source for each measurement. The site distinguishes scores, related measurements, and cells for which it has no indexed evidence. Models can qualify on different references. Access filters preserve their global rank.

For Gemini 3.1 Flash Live Preview, the reply-window pass rate (96%), groundedness-probe pass rate (88%) and strict tool-task pass rate (54%) give **79.3 across 3/6 scoring references**. The paper also reports interruption pass (100%), user-backchannel pass (83%) and median reply onset (1,115 ms). These appear as separate behaviors alongside the scoring references. [Method and worked example](https://duplex-atlas.github.io/#atlas-method) · [InteractionBench timing scenarios](https://duplex-atlas.github.io/?run=interaction-timing&metric=ibInterruptPass#explore) · [Joi-Bench tool calls](https://duplex-atlas.github.io/?run=joi-tools&metric=joiPassMulti#explore)

## FDB three-part score

**FDB stands for Full-Duplex-Bench.** The benchmark measures how speech models handle overlapping voices in v1.5 and spoken tool tasks in v3. Duplex Atlas defines the three-part composite and its weights using those two evaluations. [FDB v1.5](https://arxiv.org/html/2507.23159v4#S3.T2) · [FDB v3](https://arxiv.org/html/2604.04847v1#S4.T2) · [Formula and worked example](https://duplex-atlas.github.io/#fdb-method)

The current snapshot includes 31 model versions (12 open weights, 19 hosted APIs). Six have a complete FDB three-part score. Access badges describe how the evaluated version is available. Filter by access to see which models qualify while keeping their scores and ranks in the selected comparison. Four research or human baselines are available in the scenario explorer and model library.

The FDB score is the equal-weight mean of genuine interruption response, appropriate continuation, and strict tool-task Pass@1. Appropriate continuation is itself the mean of the backchannel, side-talk and background-speech continuation rates. All five input percentages must come from the same model version in the matched FDB v1.5 and FDB v3 report series. For example, Qwen-Audio-3.1-Realtime scores `(84.5 + (96.94 + 96 + 87) / 3 + 54) / 3 = 77.3` after rounding. [Overlap results](https://arxiv.org/html/2609.25176v1#S6.T10) · [Tool results](https://arxiv.org/html/2609.25176v1#S6.T11)

Cross-report ranks are provisional because test setups can differ. Switch to within-report ranking for a matched comparison. Ties at the displayed one-decimal precision share a rank. The six-capability matrix also includes models with partial coverage. Open a measurement to inspect its original units, conditions and source. An empty cell means the site has no indexed value for that behavior. A measured zero is retained. [Scoring methodology](https://duplex-atlas.github.io/#methodology)

## Explore and compare results

1. **Open Scenarios and choose a conversation scenario.** Try interrupting the model, then switch to saying “mm-hmm” while it speaks. The first question measures time to stop in seconds. The second measures how often the model keeps talking through a listener’s acknowledgment. [Interruption results](https://duplex-atlas.github.io/?run=f15-orig&metric=stop#explore) · [Backchannel results](https://duplex-atlas.github.io/?run=f15-orig&metric=bc#explore)
2. **Read one report at a time.** Each row is a tested model version, and each metric has its own column. Select a metric heading to sort by it. Arrows show whether higher or lower values are better. Use the report selector to explore another evaluation and its test conditions. “Not listed” marks a missing figure. Measured zeros appear as 0. On a phone, expand **Report, sorting and filters** to change these options.
3. **Check two model rows to compare them.** Open the comparison to see their values side by side for that report. Check the model snapshots, timing method and settings alongside the source, especially when the models were tested under different conditions. [Compare GPT-4o Realtime and Nova Sonic v1 in FDB v1.5](https://duplex-atlas.github.io/?run=f15-orig&metric=stop&a=gpt4o&b=sonic&pair=f15-orig#compare)

## Model library

The model library lists inputs, outputs, training data, training methods, weight availability and licensing, with links to the original documentation. [Browse model profiles](https://duplex-atlas.github.io/#library)

## Data and maintenance

Snapshot `2026.12.04.2` contains 465 public measurements across 19 result tables and 35 model versions and baselines. Some tables break down the same experiment by behavior. [Dataset and revision history](./atlas-data.js)

Add results only when they can be traced to a public primary source. Register the paper's table or the official report in `sources`. In `runs`, record the tested model version, conditions and metrics. Enter each row's `values` in the same order as its experiment's `metrics`, using `null` for a missing value. Keep independent evaluations of the same protocol in separate runs. When revising the data, update `asOf`, `revision` and `changes`.

The Chinese edition shares the results and source URLs with the English edition. Update its translated text alongside the English descriptions. [Chinese translations](./atlas-zh.js)

Both editions derive the leaderboard from the same data. For a new measurement, record the specific behavior, units, denominator or timing boundary and source table. Keep a paper’s aggregate distinguishable from its component results. A scoring input must match its column’s named protocol and measure. When adding an FDB evaluation, check versions and conditions before registering matched experiments. [Ranking calculation and metric mapping](./atlas-ranking.js)

The site uses static HTML, CSS and JavaScript. Open [index.html](./index.html) in a browser to preview it locally.

The site serves its own fonts. License notices are included for [Source Serif 4](./fonts/source-serif-4-OFL.txt) and [Source Sans 3](./fonts/source-sans-3-OFL.txt).
