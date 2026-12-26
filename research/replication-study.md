# Do pause-transfer estimates generalize to additional full-duplex voice studies?

**A retrospective replication of the Duplex Atlas release-level evaluation**
Public research supplement · Atlas `2026.12.26.1` · 26 December 2026

[Initial study](validation-study.md) · [Interactive audit](https://duplex-atlas.github.io/#reliability) · [中文审计](https://duplex-atlas.github.io/zh/#reliability) · [Data and predictions](releases/2026.12.26.1-sensitivity.json) · [Admission records](replications.json)

## December 26 follow-up

[Shen et al., Table 5](https://arxiv.org/html/2610.11299v1#S5.T5) measures premature takeover on both synthetic pauses and natural Candor pauses. The source was published before the initial study and indexed later. This is a retrospective test. Five non-anchor systems belong to one study. The two models used for calibration and five additional control or agent conditions stay outside the independent sample. The [exclusion list](replications.json) records each decision.

| System | Synthetic (%) | Prediction (%) | Candor (%) | Absolute error, points |
| --- | ---: | ---: | ---: | ---: |
| MiniCPM-o 4.5 | 13.2 | 20.4 | 22.2 | 1.8 |
| Gander | 0 | 7.2 | 1.9 | 5.3 |
| Realtime-Venus-Omni | 0 | 7.2 | 1.9 | 5.3 |
| Qwen-Realtime | 7.4 | 14.6 | 27.8 | 13.2 |
| MoshiRAG | 100 | Abstain | 98.1 | Outside 0–64.2 after removing the Moshi lineage |

Using the original study and lineage weighting, the latest block gives errors of 6.033, 6.167 and 25.725 points for calibration, copying the input and predicting the training target mean. All five targets are directly measured, so no new predictions enter the ranking.

The follow-up cohort now covers 36 of 39 attempts in 10 studies and 13 lineages. Mean absolute errors are 9.662, 10.531 and 23.442 points. Resampling studies gives a 95% interval of −1.99 to 3.57 points for improvement over copying. It includes zero. Pooling the original and follow-up studies yields 56 tests in 16 studies, errors of 8.325, 10.673 and 23.571 and a study interval of 0.12 to 4.44. These results leave the frozen estimator in place and do not justify broader extrapolation.

A separate source check removes the Lychee-FD estimate from ranking. Diffuplex identifies a self-reported source without a matching independent measurement. The diagnostic prediction remains available. BayLing-Duplex retains an eligible source. See the [ranking replay](../reviews/2026.12.26.1.md) and [validation data](releases/2026.12.26.1-sensitivity.json).

## December 24 follow-up

The frozen procedure predicted the **wrong order** in [LiveAct table 3](https://arxiv.org/html/2612.32383v1#S4.T3). The table contains two compatible paired results. Removing the Qwen lineage leaves six references for each case. TOR is takeover rate during a pause. A lower value means fewer false takeovers.

| System | Synthetic TOR (%) | Predicted Candor TOR (%) | Measured Candor TOR (%) | Absolute error (points) |
| --- | ---: | ---: | ---: | ---: |
| MiniCPM-o 4.5 | 9.5 | 16.7 | 8.8 | 7.9 |
| LiveAct | 4.4 | 11.6 | 25.0 | 13.4 |

Copying the source rate and applying the transfer each give 10.65 points of mean absolute error in this study. Both models have measurements, which take priority. This is a retrospective test. None of the registered forecasts acquired a verified target here.

The [Fish Audio supplement](https://github.com/fishaudio/fish-realtime/blob/1fc6fb57a3d67ac55423e769ca99df3e19705880/evals/duplex_interaction/RESULTS.md) adds nine supported pairs and corrects the reported Higgs values. It belongs to the study in the 17 December batch. That batch is marked `amendedIn` 2026.12.24.2. Its [earlier snapshot](releases/2026.12.17.1-sensitivity.json) remains available. The paper and both commits together carry one study weight.

| Evaluation set | Supported pairs | Studies | Prediction MAE | Copy MAE | Training mean MAE |
| --- | ---: | ---: | ---: | ---: | ---: |
| Follow-up | 32 of 34 | 9 | 10.065 | 11.015 | 23.189 |
| Original plus follow-up | 52 | 15 | 8.478 | 10.974 | 23.427 |

The study-weighted improvement over copying in the follow-up is 0.950 points. Its 95% percentile interval is −2.231 to 3.886 in 100,000 study resamples. Five studies favor the estimator, two tie and two favor copying. The two-sided exact sign-flip test gives p = 0.5625 over 512 assignments. Small samples and shared lineages limit inference. No additional lineage or protocol receives prediction coverage in this release.

**12 月 24 日复核**　留出整个 Qwen 家族后，推算仍然把 MiniCPM-o 4.5 和 LiveAct 的自然停顿抢话率排反。两者都按实测计分。Fish 追加的配对测量和勘误归入原研究，沿用 12 月 17 日批次，保留旧快照。九份后续研究里推算比直接沿用合成值平均少错 0.950 个百分点，但区间跨零。继续等待独立实测。

[Release review](../reviews/2026.12.24.2.md) · [All individual predictions and intervals](releases/2026.12.24.2-sensitivity.json)

## December 21 follow-up

Four newly indexed pairs from three reports tested the frozen synthetic-to-Candor rule. All four use Qwen backbones. Excluding related references leaves six of the seven training references. Each report contributes once to the mean absolute error (MAE). Merge and Direct share one report. The measurements were available together, so none resolves a prospective forecast.

| Model and source | Synthetic TOR (%) | Predicted Candor TOR (%) | Measured Candor TOR (%) | Absolute error (points) |
| --- | ---: | ---: | ---: | ---: |
| [ALICE-Live](https://arxiv.org/html/2612.28911v1#A1.T3) | 3.7 | 10.9 | 7.9 | 3.0 |
| [TASTE2 Merge](https://arxiv.org/html/2609.08956v1#S5.T3) | 14.6 | 21.8 | 38.9 | 17.1 |
| [TASTE2 Direct](https://arxiv.org/html/2609.08956v1#S5.T3) | 16.1 | 23.3 | 31.9 | 8.6 |
| [Listen-Write-Speak](https://arxiv.org/html/2606.07547v2#S5.T6) | 1.0 | 8.2 | 1.0 | 7.2 |

TOR here measures premature takeovers during pauses. Lower is better. The public ranking uses the measured Candor rate for all four settings.

| Fixed evaluation | Supported / attempted | Rule MAE | Copy MAE | Training mean MAE |
| --- | ---: | ---: | ---: | ---: |
| December 21 additions, three studies | 4 / 4 | 7.68 | 8.08 | 22.36 |
| All follow-ups, eight studies | 21 / 23 | 9.71 | 10.79 | 24.09 |
| All fourteen studies | 41 / 43 | 8.16 | 10.84 | 23.96 |

**The follow-ups still leave the gain uncertain.** The 1.07 percentage point reduction relative to copying has a 95% study bootstrap interval of −2.505 to 4.358 points across 100,000 draws. The exact two-sided sign-flip test gives p = 0.5625. Five studies favor the frozen predictor, two favor copying and one ties. The December 21 additions span a single lineage. One offset severely understates the TASTE2 Merge pause rate and overstates the LWS rate. Keep the estimator frozen and seek independent paired tests on the two ranked targets. [Frozen predictions and uncertainty](releases/2026.12.21.1-sensitivity.json) · [Intake review](../reviews/2026.12.21.1.md)

**12 月 21 日复核。** 三份报告新增四组配对，均属于 Qwen 谱系。剔除同谱系后，六个参照仍在训练范围。TASTE2 两种配置按同一研究处理。八份后续研究中有 21/23 条配置可推算，平均绝对误差为 9.71 个百分点，比直接沿用合成结果低 1.07 个百分点。按报告重采样的 95% 区间为 −2.505 至 4.358，仍包含零。Merge 低估 17.1 个百分点，LWS 高估 7.2 个百分点。四条配置均使用自然停顿实测。前瞻验证继续等待目标模型的独立实测。下方保留历史结果。

## December 18 correction to the December 17 replay

**Atlas transposed the two pause columns in Bridge-Duplex Table 10.** The [PDF, page 24](https://arxiv.org/pdf/2612.23558v1#page=24) and [structured HTML](https://arxiv.org/html/2612.23558v1#A3.T10) identify the first Candor heading as smooth turn-taking. The next two columns are synthetic and Candor pause handling respectively. The [correction log](../reviews/2026.12.18.1.md) gives the seven source rows and changes to each affected release. Both studies retain their original batch. The [original release](releases/2026.12.17.1-sensitivity.json) remains available for comparison.

Nine of ten configurations added December 17 were in range. The Moshika checkpoint (reported as Moshi) had a synthetic takeover rate of 99.3%, outside the 0–64.2% range left after excluding its lineage. We withheld that prediction. The table reports mean absolute error in percentage points. Each study has equal weight, divided equally among its lineages.

| Evaluation set | Supported / attempted | Estimate | Copy synthetic | Training target mean |
| --- | ---: | ---: | ---: | ---: |
| [Fish ATD, Table 5](https://arxiv.org/html/2612.21921v1#S5.T5) | 5 / 5 | 6.54 | 10.20 | 20.74 |
| [Bridge-Duplex, Table 10](https://arxiv.org/html/2612.23558v1#A3.T10) | 4 / 5 | 16.60 | 23.73 | 29.06 |
| December 17 additions, corrected | 9 / 10 | 11.57 | 16.97 | 24.90 |
| All five follow-up papers | 17 / 19 | 10.93 | 12.41 | 25.14 |
| Original and follow-up studies | 37 / 39 | 8.29 | 11.59 | 24.40 |

The latest two studies favor the frozen estimator on average. Individual errors can still be large. For the KAME setup with an unspecified knowledge backend, a synthetic rate of 26.3% gives a prediction of 36.0% against 61.6% measured. This 25.6-point miss applies to this setup only. F-Actor's error was 21.8 points and PersonaPlex's was 1.4. Averaging the four errors directly would give the three Moshi derivatives three times the influence of the F-Actor lineage. The study estimate is `(21.8 + (1.4 + 25.6 + 7.2) / 3) / 2 = 16.6`.

Across the five follow-ups, the study-weighted gain over copying was 1.48 points. Its 95% study bootstrap interval was −2.54 to +5.01 across all 3,125 resamples. The two-sided sign-flip test gave p = 0.50. Removing one study at a time left gains of 0.065 to 3.32 points. Two out-of-range cases still trigger review. The earlier comparison that favored the training mean was sensitive to which observations were assigned to the target column.

Adding Fish to the reference pool raised error from 8.47 to 8.67 on 32 other supported cases. Adding Bridge-Duplex reduced it from 7.46 to 7.31 on 33 cases, changing just one prediction. Neither added coverage. The original seven references, estimator and scoring weights remain fixed.

In the [corrected ranking](releases/2026.12.18.1.json), switching to [measured only](https://duplex-atlas.github.io/?basis=measured#leaderboard) changes two scores and 14 ranks. Lychee-FD moves from #16 (22.82) to #19 (20.64) and BayLing-Duplex from #42 (8.31) to #49 (6.62). The two estimates are unchanged. Among 37 supported retrospective cases, one had the same three training neighbors as Lychee-FD and eleven shared BayLing's neighbor set. All eleven were from the Moshi lineage. The [per-case results](releases/2026.12.18.1-sensitivity.json) support these descriptive checks. They provide limited evidence for individual forecasts.

**12 月 18 日更正。** Atlas 将 [Bridge-Duplex 表 10](https://arxiv.org/pdf/2612.23558v1#page=24) 的合成与自然停顿抢话率录反。更正后，12 月 17 日补录的 9 组可推算配置平均误差为 11.57 个百分点，低于沿用原值的 16.97 和训练集目标均值的 24.90。5 份补录研究相对沿用原值的平均改善为 1.48 个百分点，95% 重采样区间为 −2.54 到 +5.01。另有 2 套配置超出可推算范围，保留复核提示。7 个参照模型与计分公式不变。[逐行更正和名次变化](../reviews/2026.12.18.1.md#本次更正)

The sections below preserve the December 12 experiment, including its ranking and evidence cutoff.

### 12 月 12 日研究摘要

本研究检验一个具体问题。已知同一设置在合成停顿上的抢话率，能否预测它在真实对话停顿中的抢话率？沿用上一版的七个参照和原公式，补录三篇研究、九套配置。每次排除与待测系统同谱系的参照。八套配置在支持范围内，一套拒绝外推。按论文等权，再按论文内谱系等权，推算平均绝对误差为 10.50 个百分点，直接沿用合成值为 9.37。两者在合并的九组来源上分别为 7.56 和 10.40。只看原验证集未见过的模型，五套可推算配置的误差为 11.925 和 13.175。再排除已知谱系，仅剩一个样本。新论文数量无法代表新模型家族数量。

对每份新研究，分别尝试把它加入校准集，再在剩余的同一批配置上复测。三次都没有改变其余预测。保留本轮反例和未能推算的配置，暂不扩大参照集。主榜中仅 Lychee-FD 与 BayLing-Duplex 的分数含推算。该研究是既有公开数据的回测，未来同设置实测需要单独登记和核对。

## 1. Research question

A public benchmark may add rows without improving either coverage of new model families or accuracy on a held-out source. We ask whether measurements in newly indexed studies support a previously specified transfer rule, whether the effect changes when a study contains familiar models, and whether adding a study to calibration changes predictions on the same remaining cases. The results illustrate why all three questions belong in a rolling leaderboard.

This supplement freezes the [earlier comparison](releases/2026.12.12.2.json) before reusing it on additional data. The papers were publicly available at the time of the original analysis and were indexed later. Selection can therefore depend on public visibility and completeness. A change of indexing date cannot create a prospective experiment. The released calculations use aggregate outcomes. We have no recording-level trials from which to estimate measurement variance.

## 2. Estimator and experimental units

The source variable *x* is the percentage of synthetic pause trials on which a model takes over. The target *y* is the analogous takeover percentage in recorded Candor conversations. A low rate is preferable. We use raw percentages on both sides, before direction reversal or leaderboard weighting. The same model, deployment and study must supply both test values. A prediction never supplies an anchor.

For a test configuration, remove calibration members from the same model lineage. Shared checkpoint ancestry takes precedence over vendor labels. Require at least three distinct remaining lineages and an *x* within the retained range. Select the three closest anchors in absolute source distance and include all ties at the third distance. With neighbor set *N*, use

```text
predicted y = x + median{y_i − x_i for i in N}
```

Reject out-of-range source inputs and predictions outside [0, 100]. The two comparators copy *x* and predict the mean retained *y*. All methods are compared on the same supported cases. In this cut the seven calibration points come from seven lineages. Their source and target values are in the [frozen approval](releases/2026.12.12.2.json), under `approvals[].anchors`.

A test contributes its absolute error in **percentage points**. First average deployments in each study and lineage cell, then lineages within the study, then studies. This prevents a paper with many configurations of one architecture from dominating. A study is a connected source group, with arXiv versions and known mirrors collapsed. Alternative weighting orders answer different questions.

For example, [AdaptDuplex](https://arxiv.org/html/2609.29217v3#A5.T18) gives MiniCPM-o 4.5 a synthetic rate of 27.0%. After removing Qwen-related anchors, the nearest offsets are +5.5, +10.2 and +7.2. The estimate is 34.2%. The observed Candor rate is 46.3%, an absolute error of 12.1 points. The rule reduces the error from copying on this model but increases it by the same amount on DuplexOmni. The study is a tie.

## 3. All attempted tests

The extra observations come from [AdaptDuplex, Table 18a](https://arxiv.org/html/2609.29217v3#A5.T18), [DiffuPlex, Table 1](https://arxiv.org/html/2610.12214v1#S5.T1) and [SteerablePlex, Table 1](https://arxiv.org/html/2610.12201v1#S3.T1). We read the original measured columns. We retain each KAME knowledge backend as a deployment within a single publication and lineage. We keep experimental decoding variants, citations and additional training conditions in the source panels. Transcribers and streaming implementations may still differ across reports. These differences limit transfer even when the event definition matches.

| Study | Tested setting | Lineage | Synthetic | Predicted | Candor | Absolute error |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| AdaptDuplex | MiniCPM-o 4.5 | Qwen | 27.0 | 34.2 | 46.3 | 12.1 |
| AdaptDuplex | DuplexOmni | Qwen | 11.6 | 18.8 | 9.7 | 9.1 |
| DiffuPlex | PersonaPlex | Moshi | 30.7 | 40.4 | 34.3 | 6.1 |
| DiffuPlex | PersonaPlex-RL, Seamless | Moshi | 29.9 | 39.6 | 30.1 | 9.5 |
| DiffuPlex | Moshiko | Moshi | 99.3 | Abstain | 100.0 | — |
| SteerablePlex | Raon-SpeechChat | KRAFTON | 65.0 | 64.5 | 88.0 | 23.5 |
| SteerablePlex | PersonaPlex | Moshi | 64.2 | 69.7 | 71.8 | 2.1 |
| SteerablePlex | KAME, Nano backend | Moshi | 61.3 | 66.8 | 68.5 | 1.7 |
| SteerablePlex | KAME, Gemma backend | Moshi | 62.0 | 67.5 | 71.8 | 4.3 |

For Moshiko, the remaining source range is 0–64.2%. The measured target remains public. The test contributes to attempted coverage and receives no hypothetical imputation loss. Raon gives the largest new absolute error. These cases matter because accuracy conditional on coverage can hide failures at the boundary.

## 4. Paired errors and uncertainty

| Cohort | Studies | Supported | Frozen rule | Copy | Training mean | Copy minus rule |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Original | 6 | 20 | 6.10 | 10.91 | 23.78 | +4.81 |
| Additions | 3 | 8 | 10.50 | 9.37 | 25.30 | −1.13 |
| Pooled | 9 | 28 | 7.56 | 10.40 | 24.29 | +2.83 |

The three new paper-level differences in error are 0, −5.9 and +2.5. We enumerate all 27 ordered resamples of the three studies as paired clusters, keeping correlated deployments together. The percentile range at 95% is [−5.90, +1.67]. Dropping one study at a time changes the gain to −1.70, +1.25 and −2.95. One study can reverse the sign.

For all nine studies, 100,000 paired study resamples with fixed seed 381937 give a percentile range of [+0.004, +5.49]. An exact two-sided sign-flip diagnostic over 512 assignments yields *p* = 0.102. The procedures have different assumptions and the empirical distribution has few independent units. The nearly zero lower percentile gives weak assurance. We make no claim of a significant or universal benefit. Reusing the original model-selection cohort also biases the pooled result toward the chosen rule.

**Checkpoint recurrence.** The [historical comparison](https://arxiv.org/html/2606.11167) already included PersonaPlex and its Seamless RL variant. We assign the historical labels to the corresponding model IDs and repeat the analysis in each subset. The groups overlap by design in the last two rows.

| Relationship to the original validation set | Attempted | Supported | Studies | Rule | Copy |
| --- | ---: | ---: | ---: | ---: | ---: |
| Previously represented model | 3 | 3 | 2 | 4.95 | 4.75 |
| Previously unseen model | 6 | 5 | 2 | 11.925 | 13.175 |
| Previously unseen lineage | 1 | 1 | 1 | 23.50 | 23.00 |

Each subset recomputes the study and lineage weights. Its error cannot be combined with another subset using raw row counts. The apparent gain for previously unseen models comes from two publications. Just one test involves a lineage absent from the earlier validation data. Strong claims about generalization to new architectures require more independent observations.

**Alternative units.** Giving each lineage the same weight first, then averaging studies within lineage, yields 13.12 versus 12.88 on the additions and 6.93 versus 10.87 on the pool. Grouping exclusively by provider changes both training exclusions and aggregation. The new-case errors become 10.23 versus 8.51. We retain the study-first calculation with explicit ancestry as primary. Neither unit fully captures correlations shared across the same test clips, evaluators or transcribers.

**Competing estimators.** The nine methods from the original study have eight supported cases in common here. The following comparison uses the frozen training pool. Selecting a new winner on these cases and reporting its error as an independent result would reuse the test set.

| Method | Error on additions |
| --- | ---: |
| Global median offset | 8.24 |
| Global mean offset | 8.30 |
| Local median, five neighbors | 8.38 |
| Copy | 9.37 |
| Frozen local median, three neighbors | 10.50 |
| Local mean, three neighbors | 11.46 |
| Linear regression | 12.08 |
| Nearest offset | 16.08 |
| Training target mean | 25.30 |

## 5. Does acquiring a study help?

We simulate adding one study at a time to the original calibration set. The evaluation set excludes the entire proposed study. A candidate represents its lineage within the added study and has the source value nearest the median for that lineage. Ties use a stable ID. We add no duplicate training lineage and no lineage related to the current held-out case. Both fits must support a case to enter the paired comparison. In this simulation the candidates come from supported tests. The experiment cannot measure expanded support among unobserved future models.

| Candidate study | Proposed representatives | Common tests | Before | After | Changed predictions |
| --- | --- | ---: | ---: | ---: | ---: |
| AdaptDuplex | MiniCPM-o 4.5 | 26 | 7.1854 | 7.1854 | 0 |
| DiffuPlex | PersonaPlex-RL | 26 | 7.5354 | 7.5354 | 0 |
| SteerablePlex | Raon-SpeechChat, KAME | 24 | 6.8729 | 6.8729 | 0 |

The Qwen and Moshi-derived candidates duplicate existing calibration lineages whenever those lineages are eligible. The Raon point can enter some folds without changing the median. These additions improve evidence about error, but provide no demonstrated calibration gain under this acquisition policy. Other weighting or replacement policies would require their own independent test.

## 6. Consequences for the board

Two ranked representatives use the pause mapping. Lychee-FD has a measured synthetic takeover rate of 10.0%, resulting in an estimate of 19.7%. BayLing-Duplex reports 72.2% success on the corresponding task. The registered conversion gives 27.8% takeover and an estimated 37.5% on Candor. Both inputs receive a +9.7 point median offset. A lower takeover rate is better, so the final contribution uses the complement of the estimated percentage. A predicted outcome cannot earn the direct-test credit.

| Series | Mixed rank and score | Measured-only rank and score | Rank under endpoint extremes |
| --- | --- | --- | --- |
| Lychee-FD | 14 · 22.82 | 17 · 20.64 | 14–17 |
| BayLing-Duplex | 34 · 8.26 | 39 · 6.57 | 33–39 |

Eleven ranks change when both estimates are switched off. The other nine changes are indirect. The endpoint bounds cover the full feasible range and have no probability interpretation. Six other predictions belong to research variants. None of the eight frozen forecasts has a subsequently confirmed matching target at this release. The replication samples answer a separate question about error on comparable deployments. We keep the original model and flag the adverse replication. Neither the calibration set nor the number of active mappings increases.

Two other interventions quantify the limits of interpreting a rank. Removing one performance behavior at a time for 40 eligible series produced 247 masks. Under available-weight scoring, 114 masks raised scores. Keeping fixed weights gave zero increases and nine ties. The intervention holds the rest of the evidence fixed. It tests reporting incentives, without estimating what an untested model could actually do. In a separate deletion experiment, removing any one of three source groups individually changed the leader to Qwen Audio 3.1 Realtime. They are [InteractionBench](https://arxiv.org/html/2611.02430v1#S5.T6), [FDB v3](https://arxiv.org/html/2604.04847v1#S5.T3) and [the JoyAI-Talker FDB v1.5 comparison](https://arxiv.org/html/2608.01119v1#S3.T5). The default rank measures documented performance under a particular evidence set.

## 7. Reproduction and next tests

Use Node.js 24 at the commit publishing `2026.12.12.3`. These commands are read-only. The full validation step recomputes the estimates, membership, ranks, study additions and sensitivity outputs before comparing against the release files.

```sh
node scripts/test-replication.cjs
node scripts/replicate-transfer.cjs --json
node scripts/check-release.cjs
```

The [machine-readable study](releases/2026.12.12.3-sensitivity.json) stores raw cases, selected neighbors and training support under `followUps[0]`. Inspect `overlap`, `uncertainty`, `pooledUncertainty`, `lineageUncertainty`, `pooledLineageUncertainty`, `alternatives` and `additions`. The [source manifest](releases/2026.12.12.3.json) records identities, input hashes and forecasts. The [protocol](protocol.md) explains independent downloads, dates, exclusions and corrections.

For the next cut, keep all new comparable tests in a dated batch and record unsupported cases before examining the errors. Report new and pooled results independently. Prioritize exact subsequent outcomes for Lychee-FD and BayLing-Duplex and tests near the upper source boundary on distinct lineages. Evaluate challenger estimators on subsequent studies even if they performed better here. A new scoring release requires a documented decision and a public comparison against the previous ranking.
