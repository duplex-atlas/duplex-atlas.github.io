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

Check the affected model in the mixed and measured-only boards. Only a validated multi-anchor transfer may enter its registered target slot in mixed mode. Compare both model and provider holdouts against source-copy and training-target-mean baselines. For a local estimator, repeat both comparisons on the candidate’s neighbors. Keep one-anchor and failed local calibrations in the metric detail with zero ranking weight. It earns performance points for the weight of its tested scope within the board’s 95-point performance budget. A predicted target never establishes that the target was tested. If the candidate’s original measured endpoint is accepted as direct evidence of this ability, that source establishes the full 5/7-point ability credit once in both scoring modes. A later direct target can change performance, while credit already earned for that ability stays the same. Keep the measured source, its scope and its provenance visible. Inspect the measured source, anchors, formula, errors or single-anchor limitation, and the target's measurement status in both languages. If a new report measures the target, enter the original result and verify that the estimate disappears automatically. [Audit helper](scripts/audit-transfers.cjs) · [Leaderboard scoring skill](../duplex-atlas-scoring/SKILL.md)

## Release intake and prospective validation

Run the discovery scan for new source observations on every update. Replay registered bridges through the intake preview. A new bridge needs a documented behavioral and deployment contract, independent held-out studies, model and lineage holdouts, error against both baselines, support and abstentions. Preserve direct zeros and retire a predicted target when a compatible measurement arrives. Test adding a study before promoting it. Re-score the prior frozen forecasts against newly observed compatible deployments and archive every result. Review the versioned snapshot, publish the bilingual release note, then verify the Pages files and rendered ranks. [Release protocol and commands](../../../research/protocol.md) · [Cohort registry](../../../atlas-families.js) · [Intake preview](../../../scripts/review-intake.cjs)
