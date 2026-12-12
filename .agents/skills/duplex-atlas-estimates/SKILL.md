---
name: duplex-atlas-estimates
description: Maintain Duplex Atlas missing benchmark results (缺项估算、跨数据集推算). Use for recovering published counts, calibrating a target measure with shared model versions, auditing held-out error, or replacing an estimate with a measurement.
---

# Estimate a missing Duplex Atlas result

Work from the Duplex Atlas checkout containing `atlas-data.js`. The linked source files and commands refer to that repository.

Start with the exact model version, target dataset, behavior, metric, scorer and population. Search the public result tables for the target across reports in its protocol family. Keep the table's original unit and direction. A measured zero is evidence. A blank stays `null` in the source row even when Atlas can calculate a reference estimate elsewhere. [Source registry and runs](../../../atlas-data.js)

First distinguish an observed native result from a prediction. Selecting a registered native protocol for a shared behavior leaves other benchmarks’ raw cells missing. To publish a number for a different target protocol, use the calibration rules below.

For the multimodal and affective axis, check the input modality and target action (audiovisual QA, emotion recognition or requested emotional delivery). Keep judge-specific percentages and documented native scales separate. Apply the [multimodal transfer checks](references/estimation-rules.md#multimodal-and-affective-targets) before considering an estimate.

- **Published parts of the same experiment.** Recover counts only when the case totals, printed precision and complete partition identify a unique answer. Keep reconstructed and reweighted results labeled separately. [Count recovery and reweighting](references/estimation-rules.md#recover-a-result-within-one-protocol)
- **A different dataset tests the same behavior.** Register an explicit source-to-target pair, identify version-matched anchors measured on both, and evaluate how well the adjustment predicts withheld results. Use only original observations as inputs. Document differences in samples, task difficulty, scoring and deployment in both languages. Leave the target empty if the evidence fails the applicable checks. [Anchor selection, validation and examples](references/estimation-rules.md#calibrate-a-cross-dataset-transfer)
- **Time or hardware.** Use the capability result's own deployment and inference precision. Compare published times at the same workload, timing boundary, statistic and clock. For a device conversion, require measured calibration for that endpoint and matching inference settings. Streaming real-time factor can estimate processing duration for the calibrated workload. It cannot establish interruption or reply latency. [Deployment matching](../../../atlas-conditions.js) · [Hardware calculator](../../../atlas-calibration.js)
- **A target without a defensible estimate.** Keep its evidence missing. Its fixed weight stays unknown and earns zero board points. The score detail shows how many points those unknown tests could still earn. This calculation supplies no estimate for the missing performance. [Ranking implementation](../../../atlas-ranking.js)

From the repository root, run the audit after changing a source, configuration or transfer specification. Supply the specification ID to inspect one pair.

```sh
node .agents/skills/duplex-atlas-estimates/scripts/audit-transfers.cjs
node .agents/skills/duplex-atlas-estimates/scripts/audit-transfers.cjs transferCandorFromSynthetic
```

## When a model or measurement arrives

1. Run `node scripts/review-intake.cjs`. A candidate names one original observation and an existing transfer. Review the model ID, release track, source run and measured value, including a documented complement. Trace cited rows to an identical original cell. A candidate marked `requiresReview` needs an explicit decision, even if its label looks familiar. Exclude unverified deployments. Identify sweeps and evaluator interventions before inspecting rank.
2. Run `node scripts/review-intake.cjs research/example-intake.json` for a working example. For a new candidate, use a copy outside the checkout, naming the model, source run, supporting citation, bridge and rationale. A direct target anywhere in the registered target family wins, including zero. A passing preview only nominates a candidate. Verify a unique score slot and the same deployment in [the scoring policy](../duplex-atlas-scoring/SKILL.md).
3. Record the raw cell, source IDs, decision and reason in [candidate decisions](../../../research/candidate-decisions.json). Choose `rank`, `research`, `diagnostic` or `withhold`. For a reviewed prediction update the source runs, eligible IDs and candidate run in `transferSpecs`. Remove superseded decisions from the active file after recording the new direct evidence. Dated snapshots retain the earlier decisions. Run `node scripts/review-intake.cjs --check` and `node scripts/test-intake.cjs`.
4. Compare the mixed and measured-only boards. Only a supported multi-anchor transfer can fill its exact slot in the mixed score. Its measured input can establish the one-time 5/7 ability credit on both boards. An estimate supplies zero additional credit. Verify the source value, signed adjustment, support, errors, application scope and direct or missing target in both languages.

## When a benchmark or external study arrives

1. Run `node scripts/scan-overlaps.cjs --json`. Examine every new pair. Review the actor, event, population, denominator, timing, scorer, modality, deployment and source provenance. Record a reason in [overlap decisions](../../../research/overlap-adjudications.json). A numerical improvement in a screen alone cannot establish that the events match.
2. For a new prediction rule, propose a separate bridge using [the reviewed example](../../../research/bridges/transferCandorFromSynthetic.json) and the [contract and validation rules](references/estimation-rules.md). Register the candidate studies and exclusions before fitting. Select one original observed model per calibration lineage. Require deployments supported by explicit sources for cross-run pairs. Test every declared external case. Use `node scripts/review-intake.cjs PATH_TO_PROPOSAL`. Add the approved public proposal to `research/bridges/<id>.json` and the matching specification to the dataset. A raw external table also needs a reviewed canonical column mapping.
3. For each additional study, keep the existing calibration frozen and compare before and after on the same remaining studies. Remove the test lineage, prefer original independent observations, report support gained or lost, model and lineage errors, both baselines, largest miss, external groups and contrary protocols. The [study](../../../research/validation-study.md) gives a worked example. A new bridge requires its own study-addition test. Publish the negative results too. Never substitute training rows for held-out tests.
4. Run `node scripts/score-forecasts.cjs --all` before and after every update. Adjudicate each later target against its original dated prediction, matching the deployment and first public date before examining residuals. Store accepted proof in `research/confirmations/<revision>.json`. Retain unresolved matches in the review queue. Compare repeats separately by release.
5. Follow the [publication checklist](../../../research/protocol.md) and verify the on-site ranking, both languages and the mixed versus measured-only comparison. Flag material changes to support, admission, error, study sensitivity or representative selection.


## Review the origin of each input

Follow the [provenance review](../../../research/protocol.md#review-provenance-and-high-impact-claims) before adding a training anchor, held-out target or estimate input. Trace the actual evaluator through citations, leaderboard submissions and reprints. Keep unverified claims out of both training and validation. Do not count an author's duplicate table or a hosted copy as independent replication. Flag undisclosed test-set overlap, benchmark routing or selected trials where they affect interpretation.

Inspect `node scripts/audit-source-dependence.cjs --json` for changes driven by one report. Also check training-study and lineage holdouts. A count of direct performance sources excludes prediction references and cannot replace transfer validation. Notify the maintainer if a contested result would affect another model's prediction.

On both weekly checks and at intake, run `node scripts/audit-provenance.cjs --json` and inspect [the V1 evidence registry](../../../atlas-provenance.js) for every source, anchor and held-out target. Follow [the rerun and discrepancy rules](../../../research/protocol.md#v1-attribution-and-rerun-decisions). Apply the same transfer checks to provider and third-party measurements. Trace copies through to their exact metric. Exclude unresolved contradictory values from calibration, estimates and independent test cases. An estimate cannot earn a reproduction badge. A badge on a source carries no weight and cannot certify its inferred target. Recheck open disagreements and notify the maintainer if their resolution affects a prediction or rank. Keep future [V2](../../../ROADMAP.md) held-out items out of V1 and public files.

## Recurring verification

Run the [discovery and comparison procedure](../../../research/protocol.md) each Monday and Thursday and before publication. Recheck all [official channels](../../../reviews/), then run `node scripts/replicate-transfer.cjs`. Reconcile newly available paired observations against the frozen release. Keep same-day settings and related releases in the correct study and lineage blocks. Record unsupported inputs and both baselines in the [replication register](../../../research/replications.json) and [sensitivity output](../../../research/releases/). Report a failed replication, a change in measurement definition or an unsupported extrapolation with the affected model ranks. A newly indexed historical study is a retrospective check. A future prediction requires its own eligibility and release record.
