---
name: duplex-atlas-scoring
description: Audit and maintain the Duplex Atlas leaderboard, ability and behavior weights, credit-only results, release ranks and the separate FDB composite. Use for 主榜计分、实测背书、缺项、权重与排名 and offline rubric comparisons.
---

# Duplex Atlas scoring

Run the [December 21 source replay](../../../scripts/audit-december-21.py) with `--cache DIR --fetch` and again offline. Check the FDB backchannel archive against the documented count. Keep thinking, local dialogue and remote task settings separate. Verify each pooled numerator, group size and failure class before assigning a joint contribution. Check spoken and written answer fields separately. Distinguish valid generations from emotion ratings and research previews from published endpoints.

Work from the existing Duplex Atlas checkout. Use its public sources and scripts. Keep private material and review scratch files outside it. For questions about the current score, start with the published revision and its actual representative. Keep rubric experiments separate from an evidence refresh.

## Explain or audit a score

Read the [behavior map and calculation](references/scoring-rules.md) alongside [the implementation](../../../atlas-ranking.js). The homepage uses `atlasBoard()` and [release grouping](../../../atlas-families.js). The legacy reference index and the matched FDB composite answer different questions.

```sh
node .agents/skills/duplex-atlas-scoring/scripts/audit-scores.cjs
node .agents/skills/duplex-atlas-scoring/scripts/audit-scores.cjs mini
node .agents/skills/duplex-atlas-scoring/scripts/audit-coverage.cjs --json
```

- Identify the series, winning record, basis and report policy. Distinguish a configuration rank from a series rank. Under a filter, identify both the visible record and the full-board winner. Never combine the best cells from different settings.
- Report measured performance, estimated performance, direct credits, unknown share and the contributing source cells. Preserve full precision, displaying one decimal. Count a qualifying direct measurement once per ability, including measured zero. An estimate adds no credit. Further studies cannot multiply one ability’s credit.
- If an ability has evidence but no performance input, use the [credit-only review](references/scoring-rules.md#review-credit-only-results). State which behaviors are missing, what was measured and how much it contributes. Trace the source run and original scale. An empty slot retains its budget. Apply fractions to numeric source counts, never translated display labels. Audit full and partial FDB, the two silence instructions, the two spoken QA splits and both τ-Voice versions independently. Use [the native score example](references/scoring-rules.md#native-scores-and-subsamples).
- For every new model or study, audit all seven abilities on every released configuration, including weak observations. Summarize coverage on the actual representatives. Compare measured and mixed results under latest and mean repeat selection. Inspect all new or changed credit-only cases with [the estimates skill](../duplex-atlas-estimates/SKILL.md). Include off-grid measurements when reviewing partially filled abilities.

## Admit public evidence

On intake and both weekly reviews, [audit combined measurements](references/scoring-rules.md#reported-pairs) before prediction. Use the exact combined contribution when identifiable. A named, approved two-rate policy can score its feasible minimum once. Leave both rates blank. A split, including zero, takes priority. Run `node scripts/audit-reported-means.cjs`.

Check the [deployment and panel rules](references/scoring-rules.md#reviewed-settings-and-independent-panels) on every model or benchmark change. Refresh the public row keys before enabling a route. Use audited cohort membership only for the single 5/7 participation award. Verify each performance input, time, estimate and filter on one setting. Trace direct-only panels to original endpoints, settings, event definitions and denominators. Report new or lost measurements, credibility issues and effects of withdrawing each source.

Run `node scripts/audit-evidence-policy.cjs` and the four-view coverage audit. During preparation the release gate writes the policy replay. Review all eight combinations, the two panel withdrawals, hidden configurations, exact representatives, ties and missingness. Check bilingual tables, score details, radar, CSV and the release comparison. Keep the published version immutable.

1. Use the [release protocol](../../../research/protocol.md) and the last [public review](../../../reviews) at manual intake and on the Monday and Thursday checks. Compare papers and revisions, project sites, leaderboard exports, author repositories and submissions. Check all rows, missing cells and column definitions. Maintain the appropriate channel in `reviews/sources-*.json`. Pin the source and preserve its values in [the dataset](../../../atlas-data.js).
2. Resolve product, numbered generation, size, tier, thinking setting, checkpoint, deployment and evaluator changes before looking at scores. Register verified variants under one release, keeping numbered releases separate. Attach a partial rerun to the existing identity. Use `boardConfigurations`, exclusive run IDs, setup citations and `displayTrack` to separate incompatible deployments. Keep research baselines, sweeps, unresolved identities and study-specific systems in the archive.
3. Match the speaker, trigger, response, success criterion, population, failures, trial unit, direction, judge, language and deployment. Apply the registered native priority before considering a prediction. A new measurement of the same behavior can replace a missing input after review. A distinct measurement can qualify for the one direct credit. Check repeated reports, copied results and compound metrics for duplicate use. Keep latency in seconds outside scoring. Keep input modalities, affect recognition and generation distinct.
4. Identify evaluator, model team, host and submitter separately in the [V1 registry](../../../atlas-provenance.js). Follow the [discrepancy rules](../../../research/protocol.md#v1-attribution-and-rerun-decisions). Apply equal standards to provider and third-party tests. An unsupported claim stays a lead. Check adverse results, test-specific settings, independent replication and withdrawals. A reproduction badge has no score weight. Keep [planned private V2 material](../../../ROADMAP.md) outside public V1 files.
5. Run `node scripts/audit-native-behaviors.cjs`, `node scripts/source-inventory.cjs --check`, `node scripts/audit-provenance.cjs --json`, `node scripts/audit-source-dependence.cjs --json`, `node scripts/review-intake.cjs --check`, `node scripts/scan-overlaps.cjs --json` and `node scripts/replicate-transfer.cjs`. Resolve unreviewed sources, candidate decisions and duplicates. Report lead changes or ties from removing a study, changing repeat policy, excluding scores without counts or reversing route priority. Report disagreements and failed replications. Verify the leader in each view separately.

## Evaluate a rubric change

Keep 95 performance points, 5 direct-evidence points, seven equal abilities and fixed missing shares for routine updates. To change the behavior map, follow the [fixed-input comparison](references/scoring-rules.md#test-a-proposed-behavior). Separate new evidence, redistributed weight, representative switches and changes in cohort membership. Show newly covered releases and any that lose points solely through reweighting. Evaluate the same rule across all models. A gain for a favored release or more filled cells alone cannot justify admission.

On adoption, synchronize the map, audit assertions, both skills where applicable, the English and Chinese methodology and both READMEs. For an authorized data release freeze the published SHA and use `node scripts/check-release.cjs --prepare PREVIOUS_SHA --browser` once on the new revision. Review all score and rank changes including unaffected models displaced by others, both bases, both repeat policies and the matched FDB panel. Re-run `node scripts/check-release.cjs --browser`, publish the bilingual review with the release, and verify the deployed bytes and both languages. A skills-only audit needs no new data revision.
