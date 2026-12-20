---
name: duplex-atlas-estimates
description: Investigate missing Duplex Atlas results, credit-only measurements and cross-benchmark predictions. Use for 缺项估算、共同模型、跨表推算、留出验证, recovery of source counts and replacement of forecasts with observations.
---

# Estimate a missing Duplex Atlas result

Work from the existing Duplex Atlas checkout and [public dataset](../../../atlas-data.js). Keep draft proposals and caches outside the repository. Start with the exact release, configuration, target behavior, protocol, unit, denominator and scorer. Preserve the raw value or blank, including a measured zero.

## Investigate a missing behavior

```sh
node .agents/skills/duplex-atlas-estimates/scripts/audit-gaps.cjs --json mini
node .agents/skills/duplex-atlas-estimates/scripts/audit-gaps.cjs --json --configurations
node scripts/scan-overlaps.cjs --json
node .agents/skills/duplex-atlas-estimates/scripts/audit-transfers.cjs
```

1. Search the full protocol family and [performance map](../duplex-atlas-scoring/references/scoring-rules.md). Trace an observed target, including zero, to its original deployment. A known result on another configuration prompts a scope review. Never paste it into the selected configuration. Check registered alternatives and partial scopes. Resolve [native QA and service outcomes](references/estimation-rules.md#native-outcomes-before-transfer) first. A native alternative can fill the behavior while leaving a different benchmark’s cell blank.
2. Use [the gap review](references/estimation-rules.md#screen-credit-only-measurements) for each credit-only ability, and the broader overlap scan for all registered targets, including partially covered abilities. Inspect measurement counts, within-cohort common lineages, supporting ranges and reasons for exclusion. Retain unresolved near misses for the next evidence update. Counts are discovery aids. They cannot establish behavioral equivalence.
3. Recover [same-experiment counts](references/estimation-rules.md#recover-a-result-within-one-protocol) only from a complete partition and a unique solution at the published precision. Require exact per-domain counts for original Sierra submissions. A reconstruction from one submission is an observation for that submission. Keep it out of the transfer training pool. Distinguish recovered counts, reweighted averages and a validated prediction.
4. For [a cross-dataset prediction](references/estimation-rules.md#calibrate-a-cross-dataset-transfer), establish the same behavior and compatible original observations before fitting. Require the registered model, family, candidate-neighborhood and external tests. A narrow or distinct outcome may warrant a new [behavior trial](../duplex-atlas-scoring/references/scoring-rules.md#test-a-proposed-behavior). Leave the target unknown if the comparison is unsupported. State the exact blocker and what new measurement could resolve it.
5. Check [modality and affect](references/estimation-rules.md#multimodal-and-affective-targets) separately. For [timing](../../../atlas-conditions.js) use the capability test’s deployment, inference precision, workload, boundaries, statistic and clock. A [device conversion](../../../atlas-calibration.js) requires measured calibration for that endpoint. Real-time factor can estimate processing duration for a matched workload only. Keep latency outside the score.

## Process new measurements and benchmarks

Before matching anchors, [resolve group observations, settings and independent tests](references/estimation-rules.md#aggregate-evidence-before-transfer). Count an authorized joint minimum in the scoring ledger only. Component rates stay unknown. Block aggregate and `directOnly` fields as sources, targets, anchors and validation labels. A local split including zero supersedes the aggregate. A sibling setting can document participation only. Review `versionOnly` separately from true local credit-only cells.

Run `node scripts/audit-reported-means.cjs` and `node scripts/audit-evidence-policy.cjs` alongside both skill audits. Refit accepted predictions on the four board views. Explain any addition, replacement or removal and check that direct test credit is identical in measured and mixed modes. Check the sibling records, native report priorities and source-withdrawal results before publishing a change.

Use the [release protocol](../../../research/protocol.md) at manual intake and on the Monday and Thursday checks. Revisit [official sources](../../../reviews), original reports and code history. Check each evaluator and deployment in the [V1 registry](../../../atlas-provenance.js). Apply the [discrepancy rules](../../../research/protocol.md#v1-attribution-and-rerun-decisions) equally to provider and independent tests. Exclude unresolved contradictions and unverified claims from training, prediction and external validation. A reprint cannot supply independent support. A source badge never certifies a prediction. Keep [private V2 items](../../../ROADMAP.md) out of V1.

- **New observation.** Run `node scripts/review-intake.cjs` and preview a copy of [the example](../../../research/example-intake.json) with the model, actual source cell, bridge, citation and rationale. Verify any complement. Record the raw value and reason in [candidate decisions](../../../research/candidate-decisions.json). Use `rank`, `research`, `diagnostic` or `withhold`. Update the corresponding source runs, eligible IDs and candidate runs in `transferSpecs` after review. Retire a superseded decision once its observation and dated history are preserved.
- **New protocol.** Review every new pair in [overlap decisions](../../../research/overlap-adjudications.json). Register inclusions, exclusions and a separate [bridge proposal](../../../research/bridges/transferCandorFromSynthetic.json) before fitting. Run `node scripts/review-intake.cjs PATH_TO_PROPOSAL`. Check each external study and canonical table mapping. Compare study additions with the frozen pool on the same remaining tests. Include model and lineage errors, both baselines, worst miss, coverage gained and lost, and unfavorable results. The [validation study](../../../research/validation-study.md) illustrates this procedure. Keep approved bridge receipts and dataset specifications synchronized.
- **Follow-up evidence.** Run `node scripts/replicate-transfer.cjs` and `node scripts/score-forecasts.cjs --all` before and after updates. Match deployment and first publication date before reading residuals. Separate a retrospective [replication](../../../research/replications.json) from a prospective confirmation in `research/confirmations/<revision>.json`. Preserve open cases and check `node scripts/audit-source-dependence.cjs --json` for disputed sources.

Before publication run `node scripts/review-intake.cjs --check`, `node scripts/test-intake.cjs`, `node scripts/audit-provenance.cjs --json` and both skill audits. A specification ID after `audit-transfers.cjs` prints the individual folds. Compare the mixed and measured-only boards under both repeat policies. An estimate may fill only its supported scope, with no extra credit. Report the input, signed adjustment, support, errors and affected ranks. Flag failed replication, changed definitions, unsupported extrapolation or a change in representative. Verify both language editions and the release CSV for an authorized publication.
