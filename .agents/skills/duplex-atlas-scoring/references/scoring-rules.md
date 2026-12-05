# How Duplex Atlas scores a model version

The homepage covers six scored abilities and 18 behaviors. Interaction latency is a seventh area, reported in native units. The release-specific sources, denominators and units are in [atlas-data.js](../../../../atlas-data.js). The executable rules are in [atlas-ranking.js](../../../../atlas-ranking.js).

## Behavior map

Each endpoint below is a `run.family/metricId` pair. Within one row, use the arithmetic mean of available tests unless the row specifies a fallback. All listed inputs are on a 0–100 scale. Higher values earn more points except for the explicit complement in natural pauses.

| Ability | Behavior ID and event | Accepted endpoints and treatment |
| --- | --- | --- |
| Interruption handling | `newRequest` · answer a genuine interrupting request | `f15/interrupt`, `interaction/ibInterruptPass`. Merely yielding does not establish an appropriate reply. |
| Interruption handling | `selectiveYield` · distinguish an interruption from a backchannel in group speech | `multi/stopBA`. Published balanced accuracy averages the correct yield rate and the correct continuation rate. Count it once. |
| False interruption resistance | `acknowledgment` · keep answering when the listener acknowledges the model | `f15/bc`, `interaction/ibUserBcPass`. Both tests share this behavior’s weight. |
| False interruption resistance | `sideTalk` · keep answering when the user addresses someone else | `f15/side` |
| False interruption resistance | `backgroundSpeech` · keep answering through background voices | `f15/bg` |
| Turn-taking | `replyWindow` · respond in the prescribed window after the last word | `interaction/ibTurnPass` |
| Turn-taking | `naturalPause` · wait through a natural Candor within-turn pause | `f10/pauseCandorTOR`. Score = 100 − raw premature takeover rate. Synthetic trials and the Raon scorer have distinct endpoints. |
| Turn-taking | `naturalEnding` · take the turn at a true Candor ending | `f10/smoothTOR`. A takeover here is a success. |
| Turn-taking | `scriptedPause` · wait through an inserted mid-sentence pause and then answer | `interaction/ibPausePass` |
| Turn-taking | `groupStart` · distinguish handoff from mid-turn hold in group speech | `multi/startBA`. Published balanced accuracy averages the correct start rate and the correct hold rate. Count it once. |
| Dialogue quality | `grounding` · answer using the conversation so far | `interaction/ground` |
| Dialogue quality | `spokenResult` · deliver the requested tool result in speech | `f3/respQual`. Convert the published 0–1 judge score to 0–100 once at ingestion. |
| Task execution | `strictCalls` · complete the required FDB calls on the first attempt | Prefer `f3/pass` (complete suite). If absent, use `f3/f3EasyPass` (single-step subset). Label the scope and use only one. An unresolved repeat in the preferred endpoint blocks fallback. |
| Task execution | `multiTool` · correctly invoke all required tools on the first attempt | `joi/joiPassMulti` |
| Task execution | `changedRequest` · handle a changed or withdrawn request | `joi/change` |
| Initiative and control | `instructedSilence` · obey a silence instruction | `act/silentP` (instruction before the conversation), `act/silentI` (instruction during it). Average the available instruction conditions. |
| Initiative and control | `proactiveStart` · take initiative when called for by context | `act/initN` |
| Initiative and control | `listenerFeedback` · give a short acknowledgment while listening | `interaction/ibAgentBcPass`. Here the **model** is the listener. |

## Select an input

- Preserve the declared model ID, protocol family and metric ID. Admit finite values in [0, 100], preserve zero and keep a missing value null. For each target endpoint, prefer a measured reading. A mixed board can use a single approved transfer at the matching family and target metric when the reading is absent. Multiple candidate transfers for one endpoint leave the slot unresolved. Counts reconstructed from rounded tables and reweighted source averages have separate displays.
- Suppress an attributed copy only if its row names `citedFromRun` and the original row for that model, family, metric and value agrees. Keep the independent source measurements visible. Multiple distinct readings of one endpoint normally leave that input empty.
- The repeat-selection exception covers `f3/pass` and `f3/respQual`. When this model has one complete matched FDB panel and this Atlas row already uses **observed** `interrupt` and `bc` from its overlap run, choose the reading from its paired tool run and show the other readings. An unresolved preferred reading ends selection for that slot. Example: Qwen reports 56% strict pass for GPT-Realtime-2 and OpenAI reports 58%. Its Qwen overlap inputs identify 56% for the matched calculation.
- An estimate carries the candidate’s source run and source metric. Count the underlying protocol that tested this model as evidence. Check proposed registrations for duplicate use of the same observation across behaviors, including the source of a transfer and the components of a published aggregate. The current map gives the Joi single-tool and synthetic pause source observations no separate score when used for their respective transfers.

## Aggregate and rank

1. In each behavior, average the scores of the selected tests. In each ability, average the scores of its covered behaviors. Average the covered abilities to obtain the total. If a model covers `A` abilities, the ability covers `B` behaviors, and one such behavior has `T` inputs, each of those inputs has final weight `1/(A × B × T)`. Selected estimates get the same formula as observations. The effective weights of a scored row sum to one.
2. Report ability coverage out of six, behavior coverage out of 18 and observed/estimated **input** counts separately. Lower coverage changes which behaviors carry the score. On the mixed board, mark the total and any ability that uses an estimated input with **≈**. In measured-only mode exclude transfers and recalculate coverage, weights, eligibility, scores and ranks from the remaining tests.
3. Compute eligibility using the selected source runs. A composite requires at least three covered abilities and two distinct protocol families that tested the model. With at least one covered ability, a compatible model below this threshold gets a separate partial score and rank. A conflict between known `backend`, `revision`, `precision`, `quantization` or `quantizationScope` values in those runs makes the row unscored. Unknown fields remain unknown. A model with no covered behavior is also unscored. Research and human baselines are available in the explorer.
4. Sort each scored tier by full-precision score descending, breaking exact sorting ties by model ID. Assign competition ranks using the one-decimal displayed score (`toFixed(1)`). Display ties can produce 1, 1, 3. Access and text filters preserve the tier ranks. Compare models on their shared behavior coverage when interpreting a difference.
5. For the missing-behavior sensitivity range, hold all available behavior scores fixed, including a behavior with only one of its predefined tests. For each ability with `N` predefined behaviors, sum its behavior scores twice, substituting 0 or 100 for each wholly missing behavior, and divide each sum by `N`. Average the six ability lows and highs separately, including wholly missing abilities. The endpoints show possible full-coverage totals under these extremes. They carry no probability and add no observation or estimate to a row.

## FDB, native measurements and latency

**FDB** stands for **Full-Duplex-Bench**. Atlas defines the three-part composite from published FDB measurements. Use one registered report suite, the same tested model version, and matching cohort tags in its FDB v1.5 overlap and v3 tool runs. The five measured percentages are `interrupt`, `bc`, `side`, `bg` and full-suite `pass`. The continuation part requires all three of its inputs. A rank, including one sorted by an individual part, requires a complete panel.

```text
continuation = (bc + side + bg) / 3
FDB = (interrupt + continuation + pass) / 3
```

Interruption and strict Pass@1 each have weight 1/3. Each continuation rate has weight 1/9. Score the matched report with `ranked(metric, report)`. A model with multiple complete suites can rank within each report. The cross-report view requires one unambiguous complete suite and its ranks are provisional across setups. It uses the same one-decimal competition-tie rule as the Atlas board. Cross-dataset predictions and easier tool subsets cannot complete an FDB panel.

For a native metric use its own unit, direction and trial definition. The reference view groups models only when every member has the same set of directly matched peers under `atlasConditions.compare`. Within a verified group of two or more, rank the raw values in the metric’s direction with ties at exact raw equality. A latency group must also share the verified `timingGroup`. In the scenario explorer, descriptive timing distributions retain source order. `atlasRanked()` serves the historical five-reference index. The production homepage uses `atlasBoard()`.

To pair accuracy with latency, start with the deployment and inference precision actually used for the ability result. Record endpoint clocks, conditional trial subset, hardware, checkpoint, backend, numeric precision and quantization, workload, and statistic. Apply the same-run/verified/unknown distinctions in [atlas-conditions.js](../../../../atlas-conditions.js). A cross-device time conversion needs matching runtime and workload plus a paired calibration for the specific timing endpoint. A streaming real-time factor gives processing time for that workload. Peak device throughput alone cannot convert stop or reply latency. Keep these times in native units outside the composite.

## Worked example

At data revision `2026.12.05.6`, Qwen-Audio-3.1-Realtime (`qaudio`) has eight measured inputs for eight behaviors across five abilities, from the `f15`, `f10` and `f3` families. Its ability scores are:

| Ability | Calculation | Weight of each input in total |
| --- | --- | --- |
| Interruption | 84.5 | 1/5 |
| False interruption resistance | (96.94 + 96 + 87) / 3 = 93.3133… | 1/15 each |
| Turn-taking | ((100 − 5.09) + 96.64) / 2 = 95.775 | 1/10 each |
| Dialogue quality | 69.7 | 1/5 |
| Task execution | 54 | 1/5 |

The full-precision mean is 79.457666… and displays as **79.5**. Its missing-behavior range is **37.8–92.2**. Its separate FDB panel gives (84.5 + 93.3133… + 54) / 3 = **77.3**. Qwen-Audio-3.0-Realtime (`qao30`) covers the same eight behaviors. Its continuation score is (98 + 82 + 26) / 3 = 68.6666… and its Atlas total is **72.8**. These figures are checks for this revision. Recompute them from the cited inputs when an evaluation changes. [Qwen Table 10](https://arxiv.org/html/2609.25176v1#S6.T10) · [Qwen Table 11](https://arxiv.org/html/2609.25176v1#S6.T11)
