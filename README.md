# Duplex Atlas

English · [简体中文](./README.zh-CN.md)

How quickly does a voice model stop when you interrupt? Does it keep talking when you say “mm-hmm”? Duplex Atlas brings together full-duplex speech benchmarks from public research papers and vendor reports. Each chart links to the source of its figures. [Explore Duplex Atlas](https://duplex-atlas.github.io/)

## Reading the charts

- Under **Benchmarks**, choose a report and a metric. Bars follow the order of the source table. For example, FDB v1.5 measures how long a model takes to stop speaking after an interruption and how long it takes to reply once the user finishes. [Explore interruption stop latency](https://duplex-atlas.github.io/?run=f15-orig&metric=stop#explore)
- Under **Compare**, select two model versions and an experiment. Check the model snapshot, timing method and inference settings before comparing results. “Not listed” means the atlas has no figure for that model under those conditions. A measured zero appears as 0.
- The **Model library** lists inputs, outputs, training data, training methods, weight availability and licensing, with links to the original documentation.

## Data and maintenance

Snapshot `2026.12.04.1` covers six core benchmark protocols. Including additional benchmarks and vendor reports, it contains 15 experiments, 35 model versions and baselines, and 306 reported values. [Dataset and revision history](./atlas-data.js)

Add results only when they can be traced to a public primary source. Register the paper's table or the official report in `sources`. In `runs`, record the tested model version, conditions and metrics. Enter each row's `values` in the same order as its experiment's `metrics`, using `null` for a missing value. Keep independent evaluations of the same protocol in separate runs. When revising the data, update `asOf`, `revision` and `changes`.

The Chinese edition shares the results and source URLs with the English edition. Update its translated text alongside the English descriptions. [Chinese translations](./atlas-zh.js)

The site uses static HTML, CSS and JavaScript. Open [index.html](./index.html) in a browser to preview it locally.
