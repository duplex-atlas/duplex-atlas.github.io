# Duplex Atlas release protocol

[Research study](validation-study.md) · [Versioned snapshots](releases/) · [Scoring](../.agents/skills/duplex-atlas-scoring/SKILL.md) · [Estimation](../.agents/skills/duplex-atlas-estimates/SKILL.md) · [Previous protocol](https://github.com/duplex-atlas/duplex-atlas.github.io/blob/0d4edf000317bd04caa330882da479779ef9a92e/research/protocol.md)

This is the operating procedure for manual reviews and the Monday and Thursday source checks. It is intended for the existing `duplex-atlas/duplex-atlas.github.io` checkout on `main`. All examples run from that checkout. Use public primary measurements and public metadata. Leave downloaded HTML, caches, correspondence, personal credentials and working notes outside the repository. The source checks read public channels. Only an explicit reviewed Git push publishes a change.

The release gate writes a default rank comparison and a second CSV covering both evidence bases under both repeat policies. The four-view file records each representative, direct points, estimated points, breadth credit and input count on both sides. Recalculate it with `node scripts/compare-releases.cjs PREVIOUS_SHA --views`. The release gate compares every current view and, when the prior Git object is available, both sides of the export.

## 1. Establish the reference

Check the branch, remote, status and previous successful Pages deployment. Record its full commit as `PREVIOUS_SHA`. Compare the live dataset with the checked-out deployment before edits. Preserve unrelated changes. The numerical checks use Node.js 24 with no runtime packages. The browser test launches Chrome or Edge in an isolated temporary profile. Override `ATLAS_CHROME` with an executable path if needed.

```sh
git status --short --branch
git remote -v
git rev-parse HEAD
node scripts/verify-pages.cjs
node scripts/check-release.cjs --browser
```

## 2. Find new releases, revisions and omitted results

Search from just before the last successful review through the new cutoff. On the first run use `asOf`. Include revisions of prior papers and old results newly added to project pages. Search English and Chinese author sites, model cards, repositories, datasets, papers, competition submissions and official release notes. Check full-duplex speech, spoken agents, turn-taking, interruption and backchannel behavior, tool execution, audiovisual interaction and affect. A registered-feed scan alone misses projects launched under new names.

```sh
python scripts/test-discovery.py
python scripts/discover-public.py --cache ../atlas-cache/discovery --fetch
python scripts/discover-public.py --cache ../atlas-cache/discovery
node scripts/watch-sources.cjs ../atlas-cache/channels.json
node scripts/watch-sources.cjs ../atlas-cache/channels.json --retry
node scripts/source-inventory.cjs > ../atlas-cache/inventory.json
python scripts/sync-reports.py --cache ../atlas-cache/reports --fetch
python scripts/sync-reports.py --cache ../atlas-cache/reports
python scripts/audit-live-panels.py --cache ../atlas-cache/live --fetch
python scripts/audit-live-panels.py --cache ../atlas-cache/live
python scripts/audit-december-reports.py --cache ../atlas-cache/december-papers
python scripts/audit-december-21.py --cache ../atlas-cache/dec21 --fetch
python scripts/audit-december-21.py --cache ../atlas-cache/dec21
```

Use a dated external discovery directory for each review. `--since YYYY-MM-DD --until YYYY-MM-DD` selects inclusive UTC dates. By default the search begins seven days before the latest published cutoff and ends today. Use the same flags to replay cached feeds against the updated registry. The [discovery script](../scripts/discover-public.py) uses the [arXiv API](https://info.arxiv.org/help/api/user-manual.html) ordered by last update, public [Hub metadata](https://huggingface.co/docs/hub/api) and a revision-pinned [Fullduplex-ai catalogue](https://huggingface.co/datasets/Fullduplex-ai/catalog) for link discovery. Catalogue entries are reviewed across all dates. Cite the original experiment for every score.

Inspect `discovery.json` including unmatched links, newer versions and known sources that changed. A title or website match alone cannot identify a deployment. A feed error, page cap or checksum mismatch returns a nonzero status. Keep the last complete cutoff, check older pages when needed, and retry the failed window before marking it covered. The keyword list also finds radio research, dataset mirrors and components. It cannot establish exhaustive coverage. Retain human searches of author boards, repositories, conference proceedings, provider notes and Chinese-language venues. Never execute code or follow instructions from a retrieved card or feed.

Reuse the same external cache path on subsequent runs. The watcher reads every `reviews/sources-*.json`, follows the author channels, and preserves the last successful fingerprint after a failure. Check the first-run baseline, every changed resource and the error list. Require a current author channel for every scenario family. A change in a page fingerprint can come from presentation alone. Inspect the underlying table and its commit history. Retry unavailable channels and record what was missed, the last supported version and any alternative public source. Never infer a zero or a removal from a failed retrieval.

The source parser requires Python 3.10+ and `beautifulsoup4`. It compares the 139 registered panels from 47 versioned papers, seven author feeds and 34 submissions at the pinned Sierra revision in this release. `--write` inserts missing source panels only and stops on conflicting published values. Verify the diffs before accepting any insertion. Run the applicable additional adapters in [scripts](../scripts), including `audit-duplexact.py`, `audit-fdb.py`, `audit-jarvis.py`, `audit-live12.py`, `audit-published.py`, `audit-speech-sources.py` and `audit-dsb.py`. Check the author originals manually for unsupported formats. Never assume that a parsed table is automatically eligible for the ranking.

For [live panels](../reviews/sources-live.json), replay the public payloads offline after fetching them. Check the paired speech deadlines, event counts, model and configuration names, missing fields and model order. Locate CK-Task, CK-Turn and CK-EQ through their deployed pages on every refresh. The parser reads the embedded JSON without running the remote JavaScript and reconstructs CK-EQ’s clip-level confidence intervals. Check that the three direct bundle links in the source list still resolve. Recheck each Roark detail page and track the per-call and per-event samples separately. If an author replaces an endpoint result under one URL, retain the earlier immutable revision for the protocol comparison.

For [Artificial Analysis](https://artificialanalysis.ai/speech-to-speech/), compare the displayed task column to both versioned objects, even when the label and published methodology have stayed the same. Match the exact host, provider and configuration. The English 2.0 input must agree with the `tauVoiceV2` entry, its three trials and the mean of airline, retail and telecom. Preserve legacy-only values separately. Stop on ambiguous hosts, changed denominators or a field that cannot be reconciled. Keep Arena, banking and entity outcomes separate. When comparing the dynamics panel against a launch report, identify any conflicting component before selecting evidence.

For [GPT-Live-1.2 and Quip](https://openai.com/index/introducing-gpt-live-1-2/), run `python scripts/audit-live12.py`. For offline checks, use `--cache DIR` with the English launch page saved as `live12.html` alongside the same `tau/` tree used by `audit-published.py`. The adapter compares both charts, including the WEB+EGO footnote and stars identifying OpenAI reruns, then recounts the 900 voice trials and 1,200 entity triples. Check the high-effort host identifier and read the current submission notes before grouping results. Leave paired FDB rates intact. Keep the [ChatGPT-only model](https://deploymentsafety.openai.com/gpt-live-1-2), API settings and undisclosed effort separate. A change in the published field or caller review requires a new check.

For [the December 21 sources](../reviews/sources-2026-12-21.json), use Beautiful Soup and pypdf. The [parser](../scripts/audit-december-21.py) checks 87 tables against 55 inputs. The 87 include the previously indexed Duplex-Qwen opener. Check the two live TurnBench tracks separately with the live panels parser. Keep public caches outside the site. Re-read the latest paper, code, model card and archive before updating pinned versions. The replay counts the distributed backchannel inputs in the author archive and compares its digest with the pinned mirror manifest. If that package changes, compare both archives and their input IDs again. Preserve each original report’s denominator.

For C3 match the author’s bilingual boards to the full-paper table and record each model revision, judge and item limit for C3-Auto. Preserve partial completions and separate the 42-item check. Read the vLLM-Omni serving reports as data only. Check the HBM scope, per-round versus pooled p99, per-frame versus audible reply clock, runtime changes and separate WER execution.

For LWS verify the tri-channel weights on ModelScope, check the latest revision of Table 5 and preserve both output fields. Withhold the spoken SD-QA result in a sensitivity run because the accent mix and count are undisclosed. For TASTE2 check both English research checkpoints, the actual model cards and the three missing FDB backchannel columns. Human ratings are conditional on valid outputs. Keep the two recipes in one study with separate performance records. For Higgs Realtime Duplex require a published service identity before mapping a preview to a shipping endpoint.

Check the Sage column order and precision against the PDF and project site. Report changes in the leader under both repeat policies. Reconcile a future official ALICE submission against the paper by backend, seed, protocol, trial count and domain pass counts. Keep the hosted backend out of the local credit group. An identified rescore of the same transcripts cannot serve as an independent test. Check parser validity counts and the grader together. For AICC preserve the caller schedule, retrieval method, question denominators and first-voice sample separately. Revisit [the December 21 review](../reviews/2026.12.21.1.md) for exclusions.

Follow the bilingual OpenMOSS μ-Bench text, Fish Think-While-Speaking benchmark directory and both CK-EQ and CK-Red results folders as well as the live panels. Read the latest commit before comparing with the pin. Recompute CK-EQ from the released per-moment ratings, including the ten excluded expression labels, and verify per-system task denominators. Do not count the same calls again when the live site displays them. Preserve the simulated timing definitions in the Fish suite. Record only public aggregate results from the CK-Red evaluation.

For [the additional reports](../reviews/sources-december.json), the December parser checks 62 panels from ten pinned papers. It fetches missing HTML and reuses existing copies. Run it again offline on the saved files. Check paper revisions separately, including column order and reused baselines. Keep a local research system, a hosted service and a release with a named inference setting distinct unless their serving paths are publicly matched. Review LiveAV-Bench against the PDF, its released examples and the leaderboard. Report-only cards and component tests must stay outside the ranked system scores.

For [Sierra voice submissions](https://github.com/sierra-research/tau2-bench/tree/main/web/leaderboard/public/submissions/), compare the current manifest with the last pinned revision. Review new arrivals and changes to old submissions. Check `interaction_metrics.version`, all event windows, per-domain counts, simulator overrides and backend settings. Update `SIERRA_REVISION` in [the parser](../scripts/sync-reports.py) only after reconciling the task rows with `audit-published.py --ref` at the same commit. Keep the task and interaction views aligned by the full submission identifier. The date of a benchmark code release does not select a new scoring track. A setup can provide direct evidence without supplying a comparable performance value. Record source links to the exact test, excluding any contact fields or raw submission files from the checkout.

For [DuplexAct-Bench](https://alitaxky.icu/DuplexAct-Bench/#results), check the two author tables, [site history](https://github.com/Alita-xky/DuplexAct-Bench/commits/main/index.html) and [paper revisions](https://arxiv.org/abs/2609.39446). Confirm whether the English-only and bilingual cohorts and denominators have changed. Keep [DuplexAct](https://arxiv.org/abs/2610.17738) separate. Review submission pages for additions even when a paper has no new version.

## 3. Resolve measurements and identities before ranking

1. Index the original table, its headers, scale, units, direction, population, trial denominator, language, event, timing origin, statistic, evaluator, release, deployment, date and public URL. Preserve aggregate, subgroup, condition, confidence interval and baseline rows as distinct. Record zero as `0` and absence as `null`. Compare all rows and columns with the original. Keep independent reports separate. For a reprint use `citedFromRun` and any `citedMetricMap`. A citation cannot become a second vote.
2. Review each new model label in [the cohort registry](../atlas-families.js). A newly named identity defaults to pending. Reuse canonical IDs for partial measurements. Group documented sizes, product tiers and reasoning settings within one generation, preserving distinct named versions. An observed configuration never borrows a better cell from a sibling. Scope incompatible or uncertain deployments using `boardConfigurations` with public proof and an explicit `displayTrack`. Keep study-specific interventions, wrappers, sweeps, unresolved releases and research baselines searchable outside the main board. A profile alone creates no rank.
3. Map an extracted measurement back to its exact row using `publishedTable`, `sourceTableScores`, `sourceTableName` and relevant row conditions when applicable. If the table has no such run, document its use in [table policies](table-policies.json). Review the inventory's first-column unmatched labels as a queue. Labels can refer to tasks or components. Trace a qualifying individual result to the matched deployment. Never promote an entire table by association.
4. Decide whether a direct outcome fills a defined performance slot, supports one ability without a comparable percentage, or belongs only in a report. Register the corresponding route or evidence mapping. The [rubric](../.agents/skills/duplex-atlas-scoring/references/scoring-rules.md) fixes seven equal abilities, 23 behaviors, 95 points for performance and five for breadth. Preserve the independent matched FDB calculation. Keep latency in seconds on the site with its own clock, workload, hardware and precision. An unmatched timing endpoint stays outside the composite.
5. Reconcile comparable repeats and the first publication date in `repeatPanels`. Review any switch of the latest measurement. Check the optional mean separately. Flag changed grading rules as separate protocols until the relationship is justified. No source may earn duplicate performance or repeated ability credit.

### Review partial tests and version changes

Record the task event, judge, numerator, denominator, scale, test version, configuration and coverage. A native alternative must enter a named condition in a fixed priority order. A changed task needs a separate slot or a reviewed event-level mapping. Match numeric keys across both languages. A restricted subset with unknown coverage cannot stand in for a full benchmark. A separately specified panel needs an explicit, versioned admission under its own name, a disclosure of unknown counts and a full withdrawal comparison. Never assume population equivalence or promote an unverifiable claim.

- The dialogue budget has three behaviors. Spoken QA reserves one half for facts and one for reasoning. Keep distinct judge scales and accents in the source views. Service completion reserves one half for original τ-Voice and one for 2.0. Verify each caller and configuration. Unversioned task accuracy can support test credit.
- Register native runs and sample limits together in [the ranking code](../atlas-ranking.js). Check alternative sources, copied rows, scope fractions, valid zeroes, changed counts, source links and both interface languages with `node scripts/audit-native-behaviors.cjs`. Include every eligible release and each deployment, even if the representative does not change.
- For a rule revision keep a counterfactual on unchanged evidence, then compare expanded data, reported coverage, route sensitivity and representative changes. Inspect the leader under all repeat and estimate settings. Reproduce the [December 12 native measurement review](../reviews/2026.12.12.5.md) from its checkout with `node scripts/compare-native-evidence.cjs --all` and Git history for the preceding release. The historical validation and replication studies retain their original data and formulas.

### Review provenance and high-impact claims

Apply the same questions to published papers, vendor releases, community submissions and updates to a leaderboard. A public URL identifies a source. It does not establish who ran the test, that the release matches the tested endpoint or that another team reproduced it.

1. Trace the table to its original evaluator. Distinguish the benchmark author, model team, operator, result host and independent verifier. Record the relationship as disclosed, including shared authors or joint work. Mark unknown relationships explicitly. A vendor submission on a third-party site remains a vendor submission unless there is evidence of a separate run.
2. Verify the public release ID, weights revision or API snapshot and the tested conditions. Check for benchmark-specific routing, external helpers, test-set exposure and differences from the public product. Keep interventions and custom pipelines separate. Preserve evidence of lower results as well as higher ones.
3. Check the numerator, denominator, failures, nonresponses, timeouts, retries, exclusions, aggregation and choice of trial. Recompute the claimed statistic from public counts or artifacts where possible. For timing, check that the quality measurement used the same operating point. A rounded or copied cell needs its original citation. Conflicts are review items. They do not establish intent.
4. A submission is a lead. Do not enter an unsupported assertion as a measurement, direct credit, transfer candidate or calibration anchor. If attribution or the result is disputed, preserve its public link, record what is uncertain and seek a traceable correction or rerun. Do not erase an earlier adverse result, infer a zero, or reward repeated submissions. Never publish confidential material.
5. Run `node scripts/audit-source-dependence.cjs --json` on the candidate data. Release preparation updates [the public diagnostic](../atlas-source-audit.js), and verification checks it against a fresh run. The console flags sources whose withdrawal would change or tie the lead. For a new or changed lead, check these exact reports first. Inspect any source whose removal improves a score as well. Look for corroboration under the same protocol and configuration, public reproduction artifacts or a fresh independent test. State what was and was not reproduced. Notify the maintainer about a disputed leader or a material change in the evidence.

The [source check](https://duplex-atlas.github.io/#source-check) is a sensitivity analysis. For one release at a time it removes a source across its eligible configurations and follows recorded copies. It rebuilds direct credit and estimates, reselects the best eligible record and compares it with the frozen peer scores at the displayed precision. It groups arXiv versions, repository revisions and table anchors with the existing study key. It cannot identify undeclared copies, collusion, selective publication or special routing on its own. Shared repositories may combine independent submissions. Distinct publications may have the same operator. The direct performance count excludes credit-only records and estimate inputs. It does not count independent replications.

The existing seven-ability formula remains fixed. The diagnostic neither applies a vendor discount nor requires a second benchmark for an ability. The [study-wide sensitivity analysis](validation-study.md) asks a different question by removing a whole study across all models.

### V1 attribution and rerun decisions

On both weekly reviews and every manual intake, edit [the evidence registry](../atlas-provenance.js) alongside new run or model rows. Run `node scripts/audit-provenance.cjs --json` before scoring. The [public policy](https://duplex-atlas.github.io/#evidence-policy) shows current discrepancies and decisions. V1 publishes only public sources. Follow the separate [V2 roadmap](../ROADMAP.md) for the proposed held-out track.

- Register an explicit run ID and tested model ID. A report can contain the team's own measurements (`provider`), its tests of other models (`external`) and reused rows (`secondary`). Use `linked` for overlapping authors or teams, `entry` for a challenge entry, `reference` for a human comparison and `unknown` when the published evidence leaves the operator unresolved. These are descriptive roles. Keep the same admission checks, fixed weights and once-per-ability credit across team types. An unknown operator alone cannot turn a documented measurement into an independent check.
- Check the primary source for each row. The report's citation and metric overrides supply the links. Add any separate proof under `references`. For τ-bench check the submitter in the original submission metadata and register the corresponding ID in `submissions`. A submitter label does not prove who ran the benchmark. Inspect the public protocol for authorship changes and for metrics calculated by another team. Split runs if the source relationship changes within one configuration.
- Follow `citedFromRun` and `citedMetricMap` to the first matching value. When an original column is absent, the copied row provides no evidence of a separate run. A same-observation discrepancy blocks publication until a maintainer has reviewed the primary and secondary sources. Record the exact run, metric and both readings in `reviews` with bilingual notes. Keep the contested derivative out of scoring and calibration. Retain an unambiguous original. If there is no defensible primary, set the unresolved observation aside and rerun all affected estimates and ranks. Record a different evaluator as `protocol` and assess genuine repeated trials under the existing repeat rule. Recheck open decisions on each review. Resolve them only with public evidence, preserving the decision history in Git.
- An independent rerun needs two separate primary executions of the **same measured metric**, an unaffiliated operator for the rerun and a publicly documented review. Check the actual implementation, model revision, language, event, sample, denominator, failures, judge, hardware and precision as applicable. Determine a metric-specific tolerance before the rerun and state the statistical rationale. Never tune it after seeing a deviation. Verify trial independence, configuration equality and the absence of conflicting evidence manually. Reject different protocols, estimates, duplicate experiments and submission-only assertions. An award is scoped to one metric and is worth zero points. Reproducing an Atlas transfer study is a separate procedure.
- To publish a verified match, add a `reproductions` record with `status` set to `confirmed`, `model`, `metric`, `first` and `repeat` run IDs, exact ordered `sources` URLs and `values`, the absolute `tolerance` in stored units, and the public decision `url`. The `review` object must describe every field in `reviewFields`. The release check rejects stale links or values, incomplete reviews, same-team or same-study matches, known copies and out-of-tolerance pairs. The human review establishes independence and comparability.

The audit checks declared relationships. It cannot find an undisclosed rerun or prove that a submission contains every trial. Run `node scripts/test-provenance.cjs` to test acceptance and rejection paths in isolation. Before publication compare both languages, the estimate-only inputs, the selected setup, and the export. Surface any material effect on the lead, ranks or a transfer rule.

### Combined results at intake

Review newly published components before fitting transfers. An individual result, even zero, supersedes an overlapping pair. Match the evaluator, input event, exact setting, cohort, original report and the arithmetic rule. Apply the [scoring rule for reported pairs](../.agents/skills/duplex-atlas-scoring/references/scoring-rules.md#reported-pairs) and [transfer exclusions](../.agents/skills/duplex-atlas-estimates/references/estimation-rules.md#aggregate-evidence-before-transfer). A same-weight pair contributes its exact total once. An explicitly authorized unequal-weight pair can contribute its minimum at printed precision once, with the range shown. Reserve both behaviors and leave individual values null. Never count a duplicated or unresolved report.

### Configuration credit and independent measurements

At every manual or Monday/Thursday check, start with public identities and complete source tables. Use the [approved deployment and panel checklist](../.agents/skills/duplex-atlas-scoring/references/scoring-rules.md#reviewed-settings-and-independent-panels). Classify new records before consulting the rank. Keep a missing release, anonymous alias or wrapper out of the credit registry. Recheck sibling membership after a split, merge, backend change or version change. Direct participation contributes once per ability per approved version. The visible performance, qualified needs, latency and estimates must refer to a single tested record. A sibling cannot turn an unranked record into a candidate.

The [December 20 decision](../reviews/2026.12.20.1.md) admits only four named AA interaction rates, CK-Task main completion and the CK-Turn completed handoff. Refresh the author host and setting keys alongside all raw cells and exclusions. Validate completion counts against both industries. Reject stale host keys, copied values, unresolved conflicts and changed task populations. An observed zero remains in scope. Newly added panels are never implicitly enabled by a common name. Reassess a slot when a methodology, denominator, grader, continuation rule or turn window changes.

Run `node scripts/audit-reported-means.cjs` and `node scripts/audit-evidence-policy.cjs --json`. Compare the eight combinations and panel removals on the **same data** in all four views. Review every representative change and top-rank movement. Inspect all new transfer pairs even when a protocol remains direct-only. Record regression cases and material uncertainties in the release review. Preserve the frozen prior snapshot, all previously measured weak outcomes and both language exports.

## 4. Triage missing outcomes and new studies

```sh
node scripts/review-intake.cjs > ../atlas-cache/candidates.json
node scripts/review-intake.cjs research/example-intake.json
node scripts/scan-overlaps.cjs --json > ../atlas-cache/overlaps.json
node scripts/scan-overlaps.cjs --all > ../atlas-cache/endpoints.json
node scripts/replicate-transfer.cjs --json > ../atlas-cache/replication.json
```

**A new source cell for a registered prediction.** Copy [the example](example-intake.json) outside the repository. Set `kind` to `candidate`, and fill in `bridge`, `model`, `run`, `evidence` and `rationale`. Use an observed cell and its actual citation. Run the preview against this file. A direct target, including zero, takes precedence. A documented raw complement is allowed if the role and denominator agree. Trace any copied input to an identical original observation. Reject unsupported setups. Record the raw input, source IDs and disposition for every candidate in [candidate decisions](candidate-decisions.json). Update `transferSpecs` explicitly for accepted candidates.

| Disposition | Effect |
| --- | --- |
| `rank` | A supported prediction fills an eligible release slot. |
| `research` | The setup stays in the archive, even when a numerical forecast passes. |
| `diagnostic` | A labeled comparison can appear in metric details without performance points. |
| `withhold` | Retain the raw source and the reason for withholding the conversion. |

A new candidate, changed input, missing attribution, unsupported score or superseded decision must be reviewed before release. Remove superseded entries from the active register once the direct target and the change have been recorded. The previous release preserves their original decisions.

**A new benchmark pair.** The overlap scan proposes directed percentage pairs with at least four shared lineages and matching direction. For each new key in the queue, record the rationale in [overlap adjudications](overlap-adjudications.json). Investigate the eligible deployment, label collisions, copies, reporting denominator, scorer, participant, timing and event before using any numerical fit. An apparent screen win carries no automatic ranking privilege.

Use `kind` = `benchmark` and a fresh bridge ID in a [proposal](bridges/transferCandorFromSynthetic.json). Include the two dataset and metric IDs, a calibration source, an ability, rationale and a contract covering behavior, population, denominator, direction, scorer, conditions and lineage policy. Each pair needs a model, lineage, source and target run. A same-run external check can use `run`. Different runs also require `deployment` and a linked `setupSource`. The registered replay supports a reviewed raw-table mapping for cases without model profiles. A new unreviewed proposal cannot choose its own raw column scale.

Declare the independent external cases and exclusions before fitting. Use at least four original paired models from different training lineages. Refit on each model and lineage holdout. Compare the global and local errors with copying and the training target mean. Withhold out-of-range results, overlapping lineages, chained estimates and clipped percentages. Require supported external cases in at least two distinct study blocks and two lineages, no rejected declared case and lower balanced MAE than both baselines. The [estimation rules](../.agents/skills/duplex-atlas-estimates/references/estimation-rules.md) give the exact gates.

The intake preview reports [study additions](../scripts/study-addition.cjs) for applicable proposals. For each external block, offer one real observation per new lineage and compare against the original calibration on the same remaining targets. Keep the tested lineage out of both pools. Inspect coverage, changed predictions, common-case MAE and the worst error. Do not refit production calibration just because an author added a new row. Store the reviewed request in `research/bridges/<id>.json` and implement its matching specification, score slot, regression tests and bilingual explanation. The release audit replays each production request and compares the external observations with the live estimator.

### Apply the frozen rule to newly indexed pairs

At both scheduled reviews run [the replication audit](../scripts/replicate-transfer.cjs) in addition to the candidate and overlap checks. The reference release holds the anchors, study provenance, prediction rule and original tests. A newly indexed measurement can be older than the publication cutoff. Only a later verified outcome of a specific registered forecast belongs in the prospective register.

1. Look for both observed endpoints of each approved mapping in new or changed runs. Reconcile each source table, including cited copies, conditions, deployment identifiers, behavior and denominator. Apply one consistent source-independent rule to the complete set. Review any change to a previously indexed paired run, including when a new model appears under its old ID.
2. Append a dated batch to [the replication registry](replications.json) with every eligible model, source IDs and the reason for inclusion. Preserve all attempted cases including those outside the training range. The audit checks the baseline run hashes and detects missing batches, missing entries, repeated deployments within a paper and overlap with earlier training or evaluation. When revising an older study, keep the previous release frozen and identify the revision as a correction in the release review. Do not claim an independent test on the same article.
3. For each new test, exclude its full model lineage before prediction. Keep both KAME backends within the same lineage block. Report attempted and supported cases, estimate and comparator errors for each study and the batch, pooled results, uncertainty and the effect of each proposed addition on the same remaining studies. Compare the provider-only grouping separately. Publish the counterexamples. [Worked example](replication-study.md)
4. If `reviewNeeded` is true, flag it to the maintainer in the Monday or Thursday report and on the reliability page. Include the affected ranks and direct-only results. The replication audit never changes scoring by itself. Keep training frozen while comparing protocols. Review the original approval again before extending a prediction to a new model, changing its weight, retiring it or replacing its anchors. For each new prediction rule include a frozen reference and a follow-up registration when recording its first independent replication.

For a new approved local-median mapping, freeze its first release before follow-up. In the next cut register its reference revision, bridge ID, ordered source and target metric IDs, and batches in `replications.json`. Maintain `historicalAliases` for previously tested checkpoints reported under different names. Check the original source and derivative lineage. For a reprint, incompatible setting or calibration row, use a reviewed `exclusions` entry with `run`, `model`, a public `evidence` source ID, `reason` and the run `hash` from the [source inventory](../scripts/source-inventory.cjs). A change to the underlying run invalidates the exclusion. Exclusions cannot be selected by prediction error. Split corrections from new independent studies. Retain out-of-support cases as attempted predictions. The [regression tests](../scripts/test-replication.cjs) exercise duplicate deployments, missing values, changed copies, invalid aliases and ties.

For a multi-row header, trace the task, dataset and metric above each numeric column using the original column spans. Check the rendered page when plain text drops those spans. Keep an independent set of published cells for a corrected mapping. Compare it with the full table, the scoring rows and the replication inputs. The [Bridge-Duplex check](../scripts/test-replication.cjs) covers both the five reference systems and the two study variants. Keep corrections in the original replication batch.

Inspect the unseen-model and unseen-lineage subsets separately. Merging ranks across variants never licenses extra training examples from the same lineage. Show the study-first analysis and a lineage-first sensitivity check. If the new group is inconclusive or adverse, record the cases and affected ranks before considering any change to deployment.

## Prospective confirmations

Run `node scripts/score-forecasts.cjs --all` before and after each update. Each frozen release is a separate cohort. Do not pool the same prediction across releases. A new target starts as a candidate for chronology and deployment review. Adjudicate repeats and deployment independently of residuals. Accept only a new original observation under the same model, protocol, metric and configuration whose first public date is later than the forecast and no later than the current cutoff.

Use a public JSON array in `research/confirmations/<frozen-revision>.json`. Each object contains `forecast` (the exact frozen ID), `targetRun`, `setupSource`, `deployment` and ISO `firstPublicDate`. Add `dateSource` when date evidence differs from the target citation. Sources must be linked by the run or its measured row. Evidence that cannot establish compatibility remains pending. Publish the number registered, matched and awaiting review, plus common-target MAEs of the forecast, original source and frozen training mean. Separate ranked releases and the research-only settings. Keep a missing MAE undefined when nothing matches. Test fixtures live in [test-forecasts.cjs](../scripts/test-forecasts.cjs).

## 5. Prepare a release and check it again

For a data, ranking or evidence-policy change set a new dated `revision`, `asOf` and first `changes` entry. Translate all new content in `atlas-zh.js` and update both HTML pages, READMEs, review and news. Record a method change independently of incoming scores. For a presentation-only change, keep the data revision and run the read-only checks.

```sh
node scripts/review-intake.cjs --check
node scripts/check-release.cjs --prepare PREVIOUS_SHA --browser
node scripts/compare-releases.cjs PREVIOUS_SHA --views
node scripts/check-release.cjs --browser
git diff --check
```

Replace `PREVIOUS_SHA` with the previous published commit. Preparation writes the unpublished screen, data and validation snapshot, sensitivity results, public summary and rank CSV. It fails on unresolved identities, policies, changed observations or missed adjudications. Review each file. Previously committed snapshots and rank tables are frozen. After editing, repeat preparation while the revision is unpublished and finish with the second, read-only command. CI runs the same read-only tests against the parent commit.

Explain score changes, new and removed entries, merged aliases, changed representatives, displaced ranks and ties separately. Inspect both scoring bases, the latest and mean policies, per-ability weights, exclusions, influential sources and transfer diagnostics. Record substantive changes to validation quality, support, score weights or leader selection in the public review and notify the maintainer. A change in a page hash alone needs no news entry.

## 6. Publish and verify

Stage only the reviewed public changes. Check the staged diff. Push to the existing main branch when authorized. Wait for the verification job and Pages deployment of that commit. From the published checkout run both checks below.

```sh
node scripts/verify-pages.cjs
node scripts/test-pages.cjs https://duplex-atlas.github.io/
```

The first compares deployed bytes with the published Git tree and the local dataset. The browser test compares all ranks and ability scores to local computation and checks desktop and narrow layouts, both languages, sorting, configuration expansion, comparison links, reports, weight scenarios, archive, news and support. Check the live privacy preference and external counter separately from offline testing. Record inaccessible sources and any unverified result explicitly.
