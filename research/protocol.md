# Validating cross-benchmark estimates in Duplex Atlas

Duplex Atlas measures how much published evidence supports seven full-duplex abilities. The headline score uses a fixed denominator. Missing evidence limits the attainable total. The release score selects one complete eligible configuration. It never combines the best individual cells across sizes, reasoning levels or deployments. A single admissible direct test earns its ability's evidence credit once, including a measured zero. [Score specification](../.agents/skills/duplex-atlas-scoring/references/scoring-rules.md)

## Research question

Can a result on one dataset predict a missing measurement of the same behavior on another dataset, and does an additional study improve out-of-study prediction? The observational unit is a model deployment in a study under an identified protocol. A reported number, canonical identity, release family and public rank are distinct units. A frozen release stores the full ranked cohort, representative IDs, direct-only sensitivity, external prediction errors and every study-addition fold. The previous release can be reconstructed from Git. [Reproduction data](releases/2026.12.12.1.json) · [Rank changes](../reviews/2026.12.12.1-rank-changes.csv)

## Admission procedure

1. Inspect author-maintained sites, paper versions, release tags, submissions, datasets and model cards. Reconcile row labels and metric columns against the archived table. Record the retrieval, version, table, units, denominator, direction, scorer, population and conditions. Keep measured zero and missing values distinct. Use the inventory to find missing channel registrations and unlinked tables. A text match only nominates a record for identity review. [Watch registries](../reviews) · [Source inventory](../scripts/source-inventory.cjs)
2. Identify the release, size, reasoning setting, model snapshot, front end, backend and evaluator intervention that produced the observation. Group documented variants for display only. Published derivatives with their own weights can qualify. An evaluator's VAD wrapper, fixed reply, backend substitution, parameter sweep or unresolved variant has a research record with its source. Registry additions default to pending. A new study of an existing release needs a scoped configuration when conditions differ or compatibility cannot be established. Determine the configuration before consulting its resulting rank. [Identity and configuration policy](../atlas-families.js)
3. Map each endpoint to a single existing behavior when the test supports that interpretation. Prefer a compatible direct measure. A mixed endpoint can back an ability while its original result remains visible. Keep a mismatched population, action, timing origin, mode or scorer in its own table. For latency, retain checkpoint, precision used in the ability test, quantization, hardware, streaming settings and timing endpoints. Hardware throughput alone cannot calibrate a different end-to-end clock. [Measurement rules](../.agents/skills/duplex-atlas-estimates/references/estimation-rules.md)
4. For an unmeasured target on a registered bridge, identify a single public source observation on the correct deployment. Run the intake preview and inspect the entire input row, formula, shared anchors, eligible support and holdouts. A direct target overrides prediction, even when it is zero. Neither estimates nor grouped display aliases can serve as anchors. A new bridge requires two endpoint definitions, a common behavioral contract, measured model pairs and separate external tests. Cross-report anchors require affirmative deployment evidence. Labels, shared ability names and an absence of known contradictions cannot establish that match.
5. Hold out entire models and lineages. Compare with copying the source score and predicting the training target mean. Inspect sample size, range, maximum error, local errors, abstentions and the comparison on common support. For a new benchmark proposal require support on every declared external case, at least two held-out study sources and lower external macro-MAE than both baselines. Register the independent study list before examining its outcomes. Persist the reviewed request in `research/bridges/<id>.json` when promoting a bridge. A passing preview still needs a public release decision, native score-slot mapping and a rank-delta audit. An independently evaluated but incompatible construct stays in the source tables.
6. On Mondays and Thursdays recheck author channels and new papers. Validate updated tables and direct replacements, regenerate the versioned snapshot, compare the previous published commit and review both languages. Record reasons for inclusion, exclusion and method changes. Verify the Pages dataset and rendered scores after deployment. Publish method-change news when assumptions, holdouts or release identity change. Record failed checks and sources that could not be reached.

## Reproduction

Node 24 runs the checks below without third-party packages. Python 3 can independently compare the DSB-IFEval transcription with the pinned paper.

```sh
node scripts/watch-sources.cjs ../atlas-watch-cache.json
node scripts/source-inventory.cjs > source-inventory.json
node scripts/review-intake.cjs > candidate-observations.json
node scripts/review-intake.cjs research/example-intake.json
node scripts/test-intake.cjs
node scripts/audit-release.cjs
node scripts/compare-releases.cjs 5bd4815d8b6a2020506e8dd1abb68abf6831bcef
python scripts/audit-dsb.py
```

The channel watcher stores hashes and HTTP validators in a private working cache outside the public checkout. A content change triggers a manual table and release review. A failed request retains the last successful fingerprint. The 58 registered scenario families all have mapped author channels. New studies outside the registry still require public discovery. The inventory also lists first-column labels that have no exact profile match. These include components and challenge submissions. Count new releases only after resolving the source identity. For a new revision, use `node scripts/audit-release.cjs --write` and `node scripts/compare-releases.cjs <previous-commit> --write`, then review the generated differences. Versioned snapshots belong to the corresponding revision. Scratch discovery files do not need to be committed.

A candidate request names `kind`, `bridge`, `model`, `run`, `evidence` and `rationale`. A new benchmark request uses `kind: "benchmark"`, a new bridge ID, `ability`, `source` and `target` objects with metricId and datasetId, and a contract with behavior, population, denominator, direction, scorer, conditions and lineagePolicy. Each pair names model, sourceRun, targetRun and lineage. Different source and target runs also require setupSource and deployment. Each external test names model, run and lineage. Inputs are registered raw cells. The preview returns the decision, validation details, baseline errors and any withheld cases. [Candidate example](example-intake.json) · [Executable examples and exclusion cases](../scripts/test-intake.cjs)

## Study-addition experiment

The registered FDB bridge predicts the percentage of mid-turn pauses on which a model takes the floor in natural Candor speech, using its percentage on synthetic pauses. The point estimate adds the median target-minus-source offset from the three nearest calibration observations, including ties. A frozen set of seven paired models was available. Ten observations from five follow-up reports and six observations from one Kyutai report provided published external outcomes. Some follow-ups are related systems. Treating all 16 as independent models would overstate the evidence. [Original FDB](https://github.com/DanielLin94144/Full-Duplex-Bench) · [External study inputs](../scripts/audit-board-transfers.cjs)

Each experiment adds exactly one report to the frozen training pool and tests on the remaining reports. Exclude the tested lineage from both training pools. Collapse siblings in the added report to a real observation closest to the lineage median source value, breaking ties by ID. Compare the two predictions on identical in-range test observations. Average absolute errors first within lineage, then within study, then across studies. Report support before and after as well as error on the intersection. The protocol, candidate lists and dependence assumptions are visible in the script. [Experiment](../scripts/audit-release.cjs)

| Added report | Common test observations | Frozen MAE (pp) | Augmented MAE (pp) |
| --- | ---: | ---: | ---: |
| FDB author results | 13 | 5.36 | 6.30 |
| Qwen report | 12 | 5.57 | 5.91 |
| PersonaPlex release | 15 | 5.67 | 5.67 |
| MoshiRAG | 15 | 3.29 | 3.29 |
| OpenMOSS | 15 | 6.13 | 6.13 |
| Kyutai | 10 | 4.72 | 4.72 |

The fixed calibration has leave-one-model-out MAE of 6.61 percentage points against 7.49 for copying the source and 25.45 for the training target mean. Its largest error is 21.6 points. On the ten follow-up observations the frozen rule scores 4.03 against 9.69 for copying. On the separate six-row Kyutai panel the figures are 7.15 and 8.45. Those two panels use ordinary per-observation means. The study-addition experiment above uses study-balanced, lineage-held-out errors, so its values answer a different question. Adding a study increased error twice and left it unchanged four times. This release retains the frozen calibration. [Fold-level results](releases/2026.12.12.1.json)

## Rank sensitivity and limits

Removing estimates changes 12 of the 72 displayed ranks, through direct and displaced positions. Only Lychee-FD and BayLing-Duplex change composite score. Lychee moves from 14th to 18th and BayLing from 35th to 40th. Report coverage and ability scores for every representative. Multiple tested configurations give a release more opportunities for a high observed score. The JSON includes the lowest and best observed records, their score span and the measured-only rank. This span also reflects different benchmark coverage. It is not a confidence interval.

M3, τ-Voice and complete-clip audiovisual comparisons produce distinct transfer screens. A match on a broad ability does not guarantee that endpoints measure the same behavior. The audiovisual sensitivity panel that includes two unspecified hosted snapshots improves on the numerical baselines but fails the deployment-identity check. DSB-IFEval's IAS combines several floor actions, and its PAS grades persona-consistent content. Both remain publicly inspectable. Only the identifiable L2 systems receive tested control credit. [DSB-IFEval](https://dsb-ifeval.github.io/)

The study-addition results cover one target endpoint, six follow-up reports and a non-randomly measured set of models. Provider and lineage labels only approximate dependence. The historical calibration and screening choices were made with access to published data. A prospective test should freeze this release before evaluating the next independent study and publish all predictions and abstentions before revealing target labels. Evidence for generalization to other abilities, for population-wide model quality and for conference acceptance remains open.


## Prospective register

Eight eligible forecast records are frozen with source run, measured source value, target metric, calibration mean and prediction in the 2026.12.12.1 snapshot. Run `node scripts/score-forecasts.cjs 2026.12.12.1` on later releases. Each new target first appears as pending attribution. To score it, pass a public JSON list as a second argument. Each match requires forecast, targetRun, setupSource, deployment and firstPublicDate. Adjudicate matching and repeat selection without consulting prediction error, retain all unconfirmed candidates and report the fraction matched. Score the frozen prediction, source copy and frozen training mean on the same adjudicated targets. The first release has zero prospective target observations. [Scoring script](../scripts/score-forecasts.cjs)
