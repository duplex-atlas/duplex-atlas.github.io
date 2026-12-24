# Ranking full-duplex voice systems under selective reporting

**A release-level study of missing measurements, transfer and rank sensitivity**
Duplex Atlas · Public research draft · Data cut 12 December 2026 · `2026.12.12.2`

[Interactive results](https://duplex-atlas.github.io/#reliability) · [中文交互结果](https://duplex-atlas.github.io/zh/#reliability) · [Study data](releases/2026.12.12.2.json) · [Sensitivity experiments](releases/2026.12.12.2-sensitivity.json) · [Screening log](releases/2026.12.12.2-screen.json) · [Reproduction](protocol.md)

**Follow-up** · [Replication on three additional studies](replication-study.md) reports a higher error than copying on the additional data. The tables below describe the original release.

**Current scoring policy.** This study preserves the December 12 design and figures. The [December 24 replay](../reviews/2026.12.24.1.md) tests core-weighted performance, two-sided decision scores, reviewed repeats and monotonic coverage on the later roster. Its [fixed-input comparison](../reviews/2026.12.24.1-scoring.csv) holds the December 21 observations constant across the rule changes.

## Abstract

Published evaluations of full-duplex voice systems cover different events, configurations and populations. An average over whichever results happen to be available can increase when the weakest result disappears. We audit a release-level ranking that separates directly measured breadth from fixed-weight performance and allows cross-dataset prediction only after checking the behavior, deployment, provenance and out-of-study error. Across 65 series, removing one observed behavior raised the available-weight mean in 106 of 235 interventions. A fixed denominator eliminated those increases by construction. In a separate test of pause takeover, a local correction trained on seven paired systems achieved a study-balanced absolute error of 6.10 percentage points on 20 external settings, compared with 10.91 for copying the source percentage. Adding another study to training worsened error twice and left it unchanged four times. Removing one of three influential sources changed the leader. The evidence supports a narrow, retrospective transfer and identifies which ranking decisions most need further measurements. No subsequent direct target has yet confirmed a published forecast.

## 1. Questions and contribution

Consider a voice system that stops promptly when interrupted. This says little about whether it answers a new question, ignores a listener's backchannel or remembers what the listener actually heard. A single family of benchmarks can also change the pause detector or the denominator. We study three decisions for an evolving leaderboard.

1. **Coverage.** When the reported cells vary by system, can hiding one measured behavior raise a score? How often does the incentive matter in public data?
2. **Prediction.** When the event is held fixed, does a transfer outperform copying, training averages and alternative calibrators on reports and model lineages excluded from fitting? Does adding a report help on the same remaining targets?
3. **Ranking.** How much do estimates, scoring choices, model identity and individual publications influence the order?

Prior work has studied [partial rankings with missing benchmark scores](https://arxiv.org/abs/2305.10284), [score matrix completion across tasks](https://aclanthology.org/2026.aacl-long.55/), [prediction from evaluation subsets](https://proceedings.neurips.cc/paper_files/paper/2025/hash/c57bacb5ea621582235c54ce2a83136d-Abstract-Conference.html) and [rank sensitivity to evaluation details](https://aclanthology.org/2024.acl-long.744/). A [recent audit of discrepancies across public sources](https://arxiv.org/abs/2612.11906) highlights missing protocol metadata. Here, the key challenge precedes statistical completion. Several cells with a similar label can represent different actions, or be citations of one measurement. Our contribution is an executable evaluation design that couples a provenance review with counterfactual withholding, study acquisition, abstention, and a register for later tests. The median estimator itself is elementary.

## 2. Observation, release and outcome

We freeze 5,120 numeric protocol observations from 166 runs in 68 scenario families and index 283 published tables. These levels overlap. Adding their cell counts would double count evidence. The [inventory](../scripts/source-inventory.cjs) stores fingerprints and distinguishes a link to some scored rows from a decision about the remaining source table. The [versioned dataset](../atlas-data.js) retains raw units, zeros, missing cells, sources, run identifiers and condition notes.

A measurement is a protocol × metric × deployment under a specified source. Aliases, cited values and later reproductions have separate attribution. A release is a public series within a named generation. Grouping sizes, tiers or reasoning modes changes its display. Each of the 166 rankable configurations keeps its own evidence. A series takes the highest full-precision total of any eligible configuration. The same configuration supplies its entire displayed row. Displayed one-decimal ties receive competition ranks. We keep 102 research records outside this selection, including baselines, intervention settings, sweeps and unresolved identities. This means a parameter sweep cannot create extra places. Series with many published configurations still have more chances to obtain a high score. We publish every series' observed score span and the selected identifier.

The target of the ranking is **documented breadth and performance under the registered tests**. An unknown outcome receives no points. The underlying ability remains unknown. This favors releases with public evaluations and can disadvantage a strong but underreported system. We expose measured, estimated and missing coverage, raw reports, a measured-only view and a filter for performance-bearing records. Nineteen representatives have qualifying evidence without a performance input.

For example, [HalluFDB](https://arxiv.org/html/2612.08536v1#S4) separates interruption behavior, elapsed time and subsequent content. A single dialogue example about recalled playback does not provide a population error rate. [TurnBench](https://turnbench.sesame.com/) evaluates a component at a specified decision time. These records cannot substitute for end-to-end speech stopping or a correct response to the new request. We leave latency outside the composite because clock endpoints, trial conditions, hardware and inference precision differ.

## 3. Fixed weights and an omission intervention

Let $B_a$ be the number of registered behaviors in ability $a$, $T_b$ the number of separately weighted conditions for behavior $b$, and $q_i$ the fraction of the condition represented by a verified subset. The full-test weight is $w_i=q_i/(7 B_a T_b)$. It is fixed before observing an outcome. For example, the single-step subset covers 36 of the original 100 FDB tool trials. It can fill 36% of that one slot when the full suite is unavailable. We never count the full suite and its subset twice. Let $s_i$ be the direction-adjusted outcome on 0–100 and $I_a$ indicate at least one qualifying direct measurement. The [full specification](../.agents/skills/duplex-atlas-scoring/references/scoring-rules.md) maps the seven abilities to 22 behaviors.

$$
S=0.95\sum_{i\in O\cup P} w_i s_i + \frac{5}{7}\sum_{a=1}^{7} I_a.
$$

$O$ and $P$ are disjoint sets of selected observations and admissible predictions. A directly measured zero earns the same one-time evidence credit as a successful test. A prediction earns no additional credit. For each compatible repeated endpoint, we use the latest independently published observation, averaging a tie on the same date. For the matched FDB calculation we preserve the paired report. A mean-of-reports sensitivity test is separate.

For the omission intervention we freeze each measured-only representative, its evidence credit, all other inputs and their weights. We disable fallbacks and transfers. With performance $F=0.95\sum_i w_i s_i$ and observed weight $W=\sum_i w_i$, the alternative available-weight mean is $F/W$ on a 95-point scale. Removing an entire behavior with contribution $f$ and weight $w$ changes that mean by

$$
\frac{F-f}{W-w}-\frac{F}{W}=\frac{wF-Wf}{W(W-w)}.
$$

When $W>w>0$, omission helps precisely when $f/w<F/W$. The fixed rule instead changes performance by $-f\leq 0$. This is a monotonicity property under the frozen intervention. A new direct result can lower a score if it replaces an estimate, a prior result or a different fallback.

| Intervention | Available-weight mean | Fixed weights |
| --- | ---: | ---: |
| Single-behavior masks with a gain | 106 / 235 | 0 / 235 |
| Series with at least one profitable omission | 38 / 38 | 0 / 38 |
| Median of the best available omission gain across eligible series | 6.38 | No positive gain |

Eight series with one measured behavior and 19 with none have no defined available-weight counterfactual. Nine interventions tie under fixed weights. The largest increase occurs on Qwen3.5-Omni-Flash-Realtime when listener feedback is hidden. The available-weight value rises from 52.89 to 84.04 while fixed performance falls from 6.30 to 6.00. This intervention quantifies a reporting incentive. It provides no evidence of deliberate withholding by any publisher.

## 4. Selecting and testing a cross-dataset prediction

### 4.1 Candidate search

The [screen](../scripts/scan-overlaps.cjs) enumerates 1,003 run–metric endpoints. Of these, 457 have an ability mapping and at least one independently reported compatible release observation. There are 47 distinct native routes into the performance grid. We consider directed pairs of different routes sharing an ability and the same percentage direction with a performance-bearing target. Two already mapped behaviors must agree. After requiring four or more shared lineages in co-listed configurations, 95 combinations remain. Of these, 52 cross source groups, 43 stay within a source group and 58 have at least one missing target.

Co-listing is an upper bound on deployment compatibility. We exclude known setup conflicts, select one calibration example nearest the median source observation per lineage, and hold out the tested lineage. Across the full diagnostic folds, 16 combinations including seven cross-source ones beat both copying and the training mean. Those diagnostic folds include extremes outside training support. The [screening log](releases/2026.12.12.2-screen.json) separately reports in-range errors. These are exploratory comparisons with overlapping data and many opportunities for selection. None warrants an additional ranking transfer. [Adjudications](overlap-adjudications.json) document the actor, protocol, denominator, setup or independent-validation problem for every combination. The previously registered FDB comparison is evaluated separately.

### 4.2 Calibration and abstention

The [registered comparison](bridges/transferCandorFromSynthetic.json) uses the percentage of trials with premature takeover in [FDB v1](https://arxiv.org/html/2503.04721v3#S3.T3). The input $x$ is from synthetic within-turn pauses. The target $y$ is from natural pauses in Candor. Both are lower-is-better percentages. For each paired model, both measurements must come from the same deployment. A copied number traces back to its original cell. Paper revisions and repository variants collapse to canonical source keys. The lineage registry groups known derivatives and otherwise uses a shared provider as a conservative proxy. These are operational groupings, with no claim of statistical independence.

The frozen pairs $(x_i,y_i)$ are Freeze-Omni (64.2, 48.1), Moshi (98.5, 98.0), Nemotron (15.3, 25.5), Gemini (25.5, 31.0), Awaken (17.0, 26.7), LFM3 (4.4, 11.6) and Sophon (0, 3.2). Exact identifiers, runs, lineages and citations are stored with the [release](releases/2026.12.12.2.json). A within-report pair can calibrate an event even if the published label is insufficient to join that system to a released checkpoint on the main board. That limitation applies to the original Moshi label.

For a candidate $x$, take all neighbors $N_3(x)$ within the third-smallest absolute source distance, including ties. Predict

$$
\hat{y}(x)=x+\operatorname{median}_{i\in N_3(x)}(y_i-x_i).
$$

Leave-one-model and leave-one-lineage-out calibration errors are identical here, since all seven anchors have different lineages. The mean absolute error (MAE) is 6.61 percentage points, compared with 7.49 for $x$ and 25.45 for the training target mean. The largest error is 21.60. We include both boundary folds in this diagnostic despite extrapolation. There is no clipping.

For ranking, we require the following.

- A verified measured input with no observed target. A zero target supersedes the prediction. No estimate can train or feed another.
- One training pair per lineage, a candidate outside those lineages, at least three neighbors and support inside both the calibration and external source ranges. The estimated target must lie within 0–100.
- Strict improvement over both baselines in global holdouts and in the held-out errors for the selected neighbors. External evaluation must support all declared cases, cover at least two separate study blocks and two lineages, and beat both baselines.
- A reviewed deployment, a signed-off [candidate decision](candidate-decisions.json), an eligible release and a unique behavior slot. Additional score credit for the estimate is zero.

For [Lychee-FD](https://arxiv.org/html/2607.06540v2#S4.T2), [Diffuplex](https://arxiv.org/html/2610.17780v1#S5.T2) identifies the 10% source as synthetic. The neighbors' offsets are 10.2, 7.2 and 9.7 points, yielding 19.7%. Its exact detector thresholds remain unpublished. For [BayLing-Duplex](https://arxiv.org/html/2610.17124v1#S4.T1), the reported 72.2% synthetic success has complement 27.8%, yielding 37.5% predicted takeover. The board converts these errors to 80.3 and 62.5 on the higher-is-better behavior scale. Neither is a direct Candor measurement.

### 4.3 External sources and comparisons

External cases come from six other publication or project groups. For every test case, we remove the entire registered test lineage from training, including relatives with a different name. We average absolute errors across configurations within each lineage in a study, across lineages within the study, then across studies. This gives a six-row sweep in one lineage the same study weight as a one-row report. Study groups can still share benchmark material or research teams. All errors below are in percentage points and smaller is better.

| External group | Settings | Local median | Copy source | Training target mean |
| --- | ---: | ---: | ---: | ---: |
| [FDB authors' additional rows](https://github.com/DanielLin94144/Full-Duplex-Bench/blob/35c6a95dfb0070341b148498d590b589e0f0ce55/v1_v1.5/README.md#-evaluation-results) | 3 | 3.95 | 11.15 | 22.82 |
| [Qwen](https://arxiv.org/html/2609.25176v1#S6.T10) | 4 | 2.86 | 5.80 | 27.09 |
| [PersonaPlex](https://research.nvidia.com/labs/adlr/files/personaplex/personaplex_preprint.pdf) | 1 | 2.40 | 7.30 | 18.75 |
| [MoshiRAG](https://arxiv.org/html/2604.12928v3#S5.T2) | 1 | 14.30 | 24.00 | 31.65 |
| [OpenMOSS](https://github.com/OpenMOSS/MOSS-Live/blob/de618ada5845bb3b2018d4c74ce47d3445cda4b7/README.md#fdb-v1) | 5 | 5.93 | 8.77 | 23.93 |
| [Kyutai](https://arxiv.org/html/2606.11167v1#S5.T1) | 6 | 7.15 | 8.45 | 18.47 |
| **Study-balanced MAE** | **20** | **6.10** | **10.91** | **23.78** |

All 20 cases are supported. The largest individual miss is 22.34 points. The paired study-level improvement over copying is 4.81 points with the same sign in all six groups. Dropping one external group at a time gives improvements from 3.84 to 5.52. Enumerating all $6^6$ ordered paired bootstrap resamples of the six group effects gives a descriptive 2.5th to 97.5th percentile range of 2.69 to 7.27. Enumerating 64 sign patterns gives a two-sided sign-flip probability of 0.03125 **under exchangeable signs**. Selection after publication, shared model families and only six groups make that assumption doubtful. These numbers describe sensitivity and do not establish a confirmatory significance result.

Equalizing lineages first across the evaluation population, then studies within each lineage, yields 3.93 against 9.13. Removing the author-maintained board and Kyutai comparisons together leaves 11 observations in four groups, giving 6.37 against 11.47. Restricting the evaluation to lineages entirely absent from the original seven anchors leaves six settings in three groups, giving 4.67 against 9.03.

| Predictive rule on the same 20 settings | Study-balanced MAE |
| --- | ---: |
| Training target mean | 23.7846 |
| Unadjusted source | 10.9111 |
| Global mean offset | 8.5982 |
| Global median offset | 6.7844 |
| Ordinary least-squares line with intercept | 9.3018 |
| Nearest offset with ties | 7.0622 |
| Mean of local offsets, three neighbors | 6.1528 |
| Median of local offsets, three neighbors | 6.0972 |
| Median of local offsets, five neighbors | 6.0978 |

The two local medians are effectively tied. There is no strong basis for selecting a neighborhood size from these data. A source-removal experiment also shows the importance of coverage. Removing the Sophon calibration report reduces support to 10 of 20 cases. Among the ten retained cases the error improves from 9.37 to 9.11, which alone would conceal the lost predictions.

**Protocol changes as controls.** Applying the original rule to [AmphionLive's alternate scorer](https://arxiv.org/html/2612.13684v1#S5.T2) yields 10.85 against 12.67 for copying on 15 cases, with one abstention. On [Raon's threshold variant](https://arxiv.org/html/2605.23912v1#S5.T6), the rule yields 11.64, worse than copying at 9.66 and the training mean at 8.32 on five cases. These are held apart from the external evaluation. Native measurements can still fill their own reviewed slots.

### 4.4 Would another study improve calibration?

For each external study, remove it from the evaluation set. Offer one observed representative per lineage in the added study to the calibration pool. Choose the row nearest the lineage median input and break ties by identifier. Retain existing representatives when the lineage is already covered. Exclude the test lineage from both pools, reselect neighbors and compare performance on common support. Each row evaluates a different set of studies, so comparisons are paired within a row.

| Study offered to training | Common cases | Predictions changed | Frozen MAE | Augmented MAE |
| --- | ---: | ---: | ---: | ---: |
| FDB author board | 17 | 0 | 6.53 | 6.53 |
| Qwen | 16 | 4 | 6.75 | 7.11 |
| PersonaPlex | 19 | 0 | 6.84 | 6.84 |
| MoshiRAG | 19 | 0 | 4.46 | 4.46 |
| OpenMOSS | 15 | 4 | 6.13 | 6.51 |
| Kyutai | 14 | 0 | 5.89 | 5.89 |

Support was unchanged. No addition improved paired error. Four ties reflect repeated lineages or unchanged local predictions. The result argues for testing the marginal contribution of proposed training data. A new report can still be valuable for a direct measurement, out-of-domain test or unresolved identity. The production pool stays frozen.

## 5. Sensitivity of release rankings

The default leaders are Gemini 3.1 Flash Live Preview (38.6), MiniCPM-o 4.5 (35.7) and Qwen Audio 3.1 Realtime (33.7). These totals measure evidence under the fixed scoring policy. Their order depends on the available studies and the choice of abilities.

| Change to the policy | Series changing rank | Series changing representative | Leader |
| --- | ---: | ---: | --- |
| Use only measured performance | 10 | 0 | Gemini |
| Mean of comparable repeats | 2 | 0 | Gemini |
| Reverse the order of native protocol alternatives | 22 | 0 | Gemini |
| Set evidence credit to zero | 41 | 4 | Gemini |
| Raise evidence budget to 10 points | 43 | 2 | Gemini |
| Halve the weight of dialogue quality | 37 | 0 | MiniCPM |
| Double the weight of multimodal and affective abilities | 32 | 1 | MiniCPM |
| Omit false interruption resistance | 59 | 4 | GPT-Realtime-2.1 |

The evidence-budget test reallocates the remaining points to performance. Ability tests multiply the whole ability, including its credit, and renormalize to 100. Each policy reselects the best complete configuration within each series. Ties make changes in rank distinct from reversals of preference. For example, removing estimates reverses seven of 2,080 pairs and changes one tie. Reversing route order reverses 24 pairs. The [interactive experiment](https://duplex-atlas.github.io/#reliability) includes all seven abilities.

Only two representatives use predictions. Lychee-FD moves from 14th (22.8) to 16th (20.6) without estimates. BayLing-Duplex moves from 32nd (8.3) to 37th (6.6). Varying each estimated input across the entire possible scale, preserving the other slots, yields attainable rank bounds of 14–16 and 31–37 respectively. These are deterministic extremes. They have no probabilistic interpretation and leave all unknown slots empty.

We separately remove each of 109 source groups, including attributable copies, from the measured-only board and recompute representative selection. Forty-five removals change at least one score or the set of ranked series. Three shift the lead to MiniCPM-o 4.5. Without [InteractionBench](https://arxiv.org/html/2611.02430v1#S5.T6), Gemini loses 12.00 points and moves to seventh. Without the [FDB v3 report](https://arxiv.org/html/2604.04847v1#S5.T3), it loses 6.70 points and moves to third. Without [JoyAI-Talker](https://arxiv.org/html/2608.01119v1#S3.T5), it loses 4.95 points and moves to third. These are deletion experiments on measured evidence. They do not simulate how other studies would have been conducted in its absence.

## 6. Limits and prospective test

Public measurements are selected by model developers, benchmark authors and data availability. They are missing non-randomly. We have aggregate outcomes and often lack denominators, covariance, checkpoint precision and trial-level timestamps. We cannot identify unobserved quality, establish universal calibration or attribute all score changes to model improvements. Normalized source identities, approximate lineage blocks and manual adjudications can miss dependence. Publication access during development makes every transfer result above retrospective. The candidate search and policy sensitivity tests are exploratory. The number of independent study blocks is small.

The next test freezes both allowed and withheld candidates with the data revision. Eight predictions have numerical support. Two refer to ranked releases and six to research-only streaming settings. Public target values must first appear after this release for the same deployment, protocol and metric. Resolve attribution and repeats without selecting on prediction accuracy. Compare the frozen prediction, raw source and frozen training target mean on the same matches. Count unconfirmed outcomes and report rankable releases separately. The current count is **0 confirmed out of 8**. Repeated forecasts across versions are dependent and must remain separate. [Scoring code](../scripts/score-forecasts.cjs)

The most informative additional measurements would evaluate both pause subsets on the same deployment of Lychee-FD or BayLing-Duplex, document effective counts and thresholds, and include a new lineage outside the training set. A second, behavior-distinct prediction task with independently specified tests would help determine whether this design generalizes beyond pauses. A conference submission should add prospective observations and independent adjudication of disputed identities and mappings.

## 7. Reproduction and materials

Use the commit containing this release to reproduce its exact protocol. Later releases keep the dated files. Node.js 24 runs the numerical checks offline.

```sh
node scripts/check-release.cjs
node scripts/scan-overlaps.cjs --all
node scripts/score-forecasts.cjs 2026.12.12.2
```

The [operating protocol](protocol.md) describes source retrieval, release checks and additions. The [screen](releases/2026.12.12.2-screen.json) stores the pairing decisions and diagnostics. The [release data](releases/2026.12.12.2.json) store each calibration and external observation, its lineage, predictions, acquisition folds and the ranking. The [sensitivity file](releases/2026.12.12.2-sensitivity.json) stores each mask, alternative fit, resampling summary, weight scenario and source deletion. The [migration table](../reviews/2026.12.12.2-rank-changes.csv) separates changes in displayed series from changes in measured performance. These files contain public measurement data and derived results. Source texts and test recordings remain with the original publishers.
