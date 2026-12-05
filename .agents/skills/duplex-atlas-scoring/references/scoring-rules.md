# How Duplex Atlas scores a model version

The homepage covers six scored abilities and 19 behaviors. Interaction latency is a seventh area, reported in native units. The release-specific sources, denominators and units are in [atlas-data.js](../../../../atlas-data.js). The executable rules are in [atlas-ranking.js](../../../../atlas-ranking.js).

## Behavior map

Each endpoint below is a `run.family/metricId` pair. A named behavior has one fixed budget. Registered native protocol alternatives share one opportunity to earn it. Intentionally separate subconditions retain their own weights. All listed inputs are on a 0–100 scale. Higher values earn more points except for the explicit complement in natural pauses.

| Ability | Behavior ID and event | Accepted endpoints and treatment |
| --- | --- | --- |
| Interruption handling | `newRequest` · answer a genuine interrupting request | `f15/interrupt`, `interaction/ibInterruptPass`. Merely yielding does not establish an appropriate reply. |
| Interruption handling | `selectiveYield` · distinguish an interruption from a backchannel in group speech | `multi/stopBA`. Published balanced accuracy averages the correct yield rate and the correct continuation rate. Count it once. |
| False interruption resistance | `acknowledgment` · keep answering when the listener acknowledges the model | `f15/bc`, `interaction/ibUserBcPass`. Apply the native protocol priority below. |
| False interruption resistance | `sideTalk` · keep answering when the user addresses someone else | `f15/side` |
| False interruption resistance | `backgroundSpeech` · keep answering through background voices | `f15/bg` |
| Turn-taking | `replyWindow` · respond in the prescribed window after the last word | `interaction/ibTurnPass` |
| Turn-taking | `naturalPause` · wait through a natural Candor within-turn pause | `f10/pauseCandorTOR`. Score = 100 − raw premature takeover rate. Synthetic trials and the Raon scorer have distinct endpoints. |
| Turn-taking | `naturalEnding` · take the turn at a true Candor ending | `f10/smoothTOR`. A takeover here is a success. |
| Turn-taking | `scriptedPause` · wait through an inserted mid-sentence pause and then answer | `interaction/ibPausePass` |
| Turn-taking | `groupStart` · distinguish handoff from mid-turn hold in group speech | `multi/startBA`. Published balanced accuracy averages the correct start rate and the correct hold rate. Count it once. |
| Dialogue quality | `grounding` · answer using the conversation so far | `interaction/ground` |
| Dialogue quality | `spokenResult` · deliver the requested tool result in speech | `f3/respQual`. Convert the published 0–1 judge score to 0–100 once at ingestion. |
| Task execution | `strictCalls` · complete the required FDB calls on the first attempt | Prefer `f3/pass` (complete suite). If absent, use `f3/f3EasyPass` (single-step subset). Weight its performance by the subset’s share of the original FDB cases. A direct single-step result can establish task-execution credit in full. Label the scope and use only one. An unresolved repeat in the preferred endpoint blocks fallback. |
| Task execution | `multiTool` · correctly invoke all required tools on the first attempt | `joi/joiPassMulti` |
| Task execution | `changedRequest` · handle a changed or withdrawn request | `joi/change` |
| Task execution | `endToEndTask` · finish a spoken service task end to end | `tau/tau` · the native Tau Voice v2 task-completion percentage. Keep the test frame, model settings and source alongside the score. |
| Initiative and control | `instructedSilence` · obey a silence instruction | `act/silentP` (instruction before the conversation), `act/silentI` (instruction during it). Reserve half of this behavior for each instruction condition. |
| Initiative and control | `proactiveStart` · take initiative when called for by context | `act/initN` |
| Initiative and control | `listenerFeedback` · give a short acknowledgment while listening | `interaction/ibAgentBcPass`. Here the **model** is the listener. |

## Select an input

For DuplexAct-Bench, read the tested languages from `row.languages`. Only the English–Chinese cohort supplies the fixed performance inputs `act/silentP`, `act/silentI` and `act/initN`. English-only results remain available for same-cohort comparisons and can earn direct ability credit. Table 3 adds five behavior-specific content ratings (0–5) and backchannel alignment (BAS, 0–1) as direct evidence for dialogue quality and control respectively. Its four timings include substituted windows for failed trials. Keep those values in seconds alongside the protocol. [Author tables](https://alitaxky.icu/DuplexAct-Bench/#results)

For `newRequest` and `acknowledgment`, select one direct native percentage (FDB v1.5 first, then InteractionBench). Preserve the other raw result and its source. This is a protocol-specific performance score. For Freeze-Omni, the original FDB report gives 72%/80% for response/continuation and the Lychee repeat gives 27%/63%. These conflicts leave InteractionBench (73%/40%) as the eligible fallback. Gemini 3.1 Flash Live has 77%/95% in the Joy FDB report and 100%/83% in InteractionBench. [Lychee](https://arxiv.org/html/2607.06540v2#S4.T2) · [Joy](https://arxiv.org/html/2608.01119v1#S3.T5) There is no validated mapping between the protocols. Check `atlasOverlapSensitivity(basis)` for each release to report how ranks change when the two InteractionBench fallback contributions are withheld. Other InteractionBench inputs, eligibility and the ability credit are held fixed. [FDB protocol](https://arxiv.org/html/2507.23159v4#S3.T2) · [InteractionBench protocol](https://arxiv.org/html/2611.02430v1#S3.T2)

- Preserve the declared model ID, protocol family and metric ID. Admit finite values in [0, 100], preserve zero and keep a missing value null. For each target endpoint, prefer a measured reading. A mixed board can use a single approved transfer at the matching family and target metric when the reading is absent. Multiple candidate transfers for one endpoint leave the slot unresolved. Counts reconstructed from rounded tables and reweighted source averages have separate displays.
- Suppress an attributed copy only if its row names `citedFromRun` and the original row for that model, family, metric and value agrees. Keep the independent source measurements visible. Multiple distinct readings of one endpoint normally leave that input empty.
- The repeat-selection exception covers `f3/pass` and `f3/respQual`. When this model has one complete matched FDB panel and this Atlas row already uses **observed** `interrupt` and `bc` from its overlap run, choose the reading from its paired tool run and show the other readings. An unresolved preferred reading ends selection for that slot. Example: Qwen reports 56% strict pass for GPT-Realtime-2 and OpenAI reports 58%. Its Qwen overlap inputs identify 56% for the matched calculation.
- An estimate carries the candidate’s source run and source metric. Count the underlying protocol that tested this model as evidence. Check proposed registrations for duplicate use of the same observation across behaviors, including the source of a transfer and the components of a published aggregate. The current map gives the Joi single-tool and synthetic pause source observations no separate score when used for their respective transfers.

For a new public benchmark, check the actor, task, success rule, population, scale and model version. Use a native outcome for an existing behavior only when it measures that behavior directly. Publish source selection before looking at model ranks. Compare common-model readings and show sensitivity where protocols differ. Converting a result to a different benchmark requires a separately validated transfer. Preserve distinct outcomes under separate behaviors when warranted. Trace each score change to source admission, removed duplication or redistribution of an ability budget. An endpoint outside the performance map may still establish direct ability credit using `additionalEvidence`. [Source registry](../../../../atlas-data.js)

## Aggregate and rank

The homepage ranks public evidence of both performance and breadth on a common 100-point scale. Atlas assigns 90 points to performance and 10 to the number of abilities backed by qualifying direct measurements. These weights are an editorial choice. A model's untested capabilities remain unknown.

1. Give each of the six abilities one sixth of the board. For a behavior in an ability with `B` predefined behaviors and a behavior with `T` distinct required conditions, the full test weight is `w = 1/(6 × B × T)`. Use the complete map for every model. A registered alternative protocol covers its behavior at full weight. Multiple native reports of that behavior do not create multiple shares. Before-session and during-session silence instructions remain two conditions (half each). A test covered only by the FDB single-step subset earns its full test weight times the verified fraction of original cases it covers. The current original suite has 36 single-step and 64 other cases. Use the uniquely recovered original case counts. If the subset fraction cannot be established, keep that input unscored. [FDB tier reconstruction](../../../../atlas-estimates.js)
2. Convert each input to a higher-is-better score `s` from 0 to 100. Add `0.9 × w × s` performance points for either an observed input or an accepted estimate. An unknown performance slot contributes zero points and retains its full share in the denominator. A raw zero on a lower-is-better error rate converts to 100.
3. Award `10/6` points once for each of the six abilities with at least one qualifying **direct result** for the tested model version. Check the published source, model identity, configuration, tested behavior and accepted family/metric mapping in `endorsementAxes` in [atlas-ranking.js](../../../../atlas-ranking.js). An admitted zero qualifies. Another protocol that measures the same ability can add performance or corroboration, while its credit stays `10/6`. Report the source of each ability’s credit even if that result has no slot on the performance grid. Participation in a report grants credit only for the abilities it actually tested. The native latency profile remains separate.
4. Sum measured performance, estimated performance and `10 × directly_evidenced_abilities / 6`. Report the count of directly evidenced abilities *and* the measured, estimated and unknown fractions of the fixed performance grid. A transfer may fill its target on that grid. Only the candidate’s original direct source can establish ability credit, if its endpoint qualifies. Validate that the ability-credit evidence and points are identical in mixed and measured-only modes. A new measurement replacing an estimate may change the performance total in either direction. Behavior scores show normalized fixed-grid performance. Express an ability on a 0–100 scale as `6 × (ability performance points + ability credit)`. An ability supported solely by an accepted off-grid test displays 10 on that scale and contributes 10/6 points to the total.
5. Rank eligible nonbaseline model versions with compatible evidence on the common scale. A model may earn only ability credit from a registered direct test outside the performance grid. Conflicting known configurations suppress combining results. Sort by full-precision score descending, then model ID for exact sorting ties. Use one-decimal displayed scores to assign competition ranks (1, 1, 3). Filters preserve global ranks for the chosen basis. Mark scores containing estimates with **≈**.
6. To show room remaining for unknown evidence, keep existing inputs and estimates fixed. For total `S`, unknown performance weight `U` and `A` currently evidenced abilities, filling that unknown weight with perfect measurements and evidencing every remaining ability gives `S + 90 × U + 10 × (6 − A)/6`. Treat this as scoring headroom. It gives no estimate of missing performance or uncertainty in the predictions.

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

The following source values for Qwen-Audio-3.1-Realtime (`qaudio`) cover eight tests across five abilities. The denominators show each input’s fixed share of the 100-point board. Each observed test contributes performance points. The sources establish five distinct abilities.

| Ability | Direction-adjusted inputs | Weights in the total |
| --- | --- | --- |
| Interruption | 84.5 | 1/12 |
| False interruption resistance | 96.94, 96, 87 | 1/18 each |
| Turn-taking | 100 − 5.09 = 94.91, 96.64 | 1/30 each |
| Dialogue quality | 69.7 | 1/12 |
| Task execution | 54 | 1/24 |

These results cover 44.1667% of the performance weight and earn 33.3335 performance points. The five directly evidenced abilities earn `5 × 10/6 = 8.3333…` credit points, for a total of **41.7/100**. Its matched FDB panel gives `(84.5 + (96.94 + 96 + 87)/3 + 54)/3 = 77.3`. For Qwen-Audio-3.0-Realtime, the 26% background-speech result adds `0.9 × 26/18 = 1.30` performance points. Other direct continuation tests already establish the ability’s credit. If the only accepted test of an ability reports zero success, it earns the full 10/6 credit with zero performance points. Recompute the examples when the source rows change. [Qwen Table 10](https://arxiv.org/html/2609.25176v1#S6.T10) · [Qwen Table 11](https://arxiv.org/html/2609.25176v1#S6.T11)
