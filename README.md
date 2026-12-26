# Duplex Atlas

English · [简体中文](./README.zh-CN.md)

Duplex Atlas compares full-duplex speech model versions using measurements from public research papers and vendor reports. The English homepage opens on the Atlas composite leaderboard. [Atlas leaderboard](https://duplex-atlas.github.io/) · [FDB leaderboard](https://duplex-atlas.github.io/?board=fdb#leaderboard) · [Raw capability matrix](https://duplex-atlas.github.io/?board=capabilities#leaderboard) · [Scenario benchmarks](https://duplex-atlas.github.io/#explore) · [中文版](https://duplex-atlas.github.io/zh/)

## Read the leaderboard

**Release 2026.12.26.1** · 66 ranked series · 138 scored configurations · [30 settings on hold](https://duplex-atlas.github.io/#verification) · 10 series awaiting comparable scores · 678 source tables · 106 research records

| Start here | What you can inspect |
| --- | --- |
| [Main ranking](https://duplex-atlas.github.io/) | Filter by access or search a short name such as `AmphionLive9B`. Select a release to expand its settings. On a phone, **Details** shows all abilities and timing. Sorting keeps the selected metric visible and preserves the overall rank. |
| [Self-reports by publisher](https://duplex-atlas.github.io/#publishers) | Filter by the reporting team. [Same-dataset comparisons](https://duplex-atlas.github.io/?check=matched#leaderboard) include evidence for credit. [Independent results preferred](https://duplex-atlas.github.io/?check=paired#leaderboard) shows when an independent measurement supplies the score instead of a provider result. |
| [Six-axis radar](https://duplex-atlas.github.io/?versus=gem31,qAudio31Plus&vsView=radar#leaderboard) · [Relative scale](https://duplex-atlas.github.io/?versus=gem31,qAudio31Plus&vsView=radar&radarScale=relative#leaderboard) | Open **Radar** on a row or select two settings and choose **Compare → Radar**. Toggle the board average and seventh axis, inspect raw points and sample counts, and select a value for sources. |
| [Get listed](https://duplex-atlas.github.io/#get-listed) · [GPT-Live-1 rank card](https://duplex-atlas.github.io/?candidate=gptlive#get-listed) | Compare with the leader, find gaps in measured performance, save a dated rank card or submit public results. |
| [Required abilities](https://duplex-atlas.github.io/?access=open&needs=interrupt,continuation,tools#leaderboard) | Open **Abilities +** (**Needs +** on phones) to require several abilities on **one setting**. The counts show how many releases would remain after adding an ability. The default requires at least one scored behavior per requested ability, with no estimates in that ability. A measured zero counts. You can also allow estimated performance or accept direct tests that earned evidence credit alone. |
| [Ability focus](https://duplex-atlas.github.io/?column=control&evidence=measured#leaderboard) · [By experiment](https://duplex-atlas.github.io/?axis=control&measure=duplexActions%2FdaAffirmativeI#leaderboard) | Sort the ranking by one ability to see which displayed settings have measured scores, include estimates, have credit alone or have no score. Open **By experiment** for results on a specific source metric. When the selection is empty, check the other metrics with measurements. |
| [Sizes and settings](https://duplex-atlas.github.io/?record=amphion-live-1-0#records) | A size search such as `9B` excludes `29B`. A full numbered release name such as [GPT-Realtime-2](https://duplex-atlas.github.io/?q=GPT-Realtime-2#leaderboard) goes to that release first. Choose **Show related matches** to widen the search. In a release’s records, inspect each setting’s calculation or compare it with the ranked setting. The rank belongs to the series. Study-specific settings stay in the archive. |
| [Share a view or download a CSV](https://duplex-atlas.github.io/?column=control&access=open#leaderboard) | **Share / CSV** keeps the search text, filters, order, score policy and checked configurations in the link. A link opens the latest release and flags revision changes. A CSV captures the displayed rows at download time, including the selected requirements, evidence, timing in seconds and the record and score behind each overall rank. Expanded children stay out of the export. Sorting by latency exports each timing group separately within the file. |
| [Check a score](https://duplex-atlas.github.io/?example=qAudio31Plus#score-example) | Pick a release and a tested configuration. Each row shows the points added by performance and by direct evidence. Select an ability to check its measurements. A dash indicates missing evidence. A measured zero stays visible. The total uses unrounded values. [GPT-Live-1](https://duplex-atlas.github.io/?example=gptlive-openmoss#score-example) also links to its separate IndicFDB record and three reference-only experiments. |
| [Compare two releases](https://duplex-atlas.github.io/?versus=gem31,mini&vsView=evidence#leaderboard) | Separate scored conditions into the same test, different reports, evidence on one side and other cases. Filter by category. For Gemini 3.1 and MiniCPM-o 4.5, two conditions have direct results from different reports. None of the scored pairs has verified matching test conditions. |
| [Check the protocol](https://duplex-atlas.github.io/?versus=gem31,rt21&vsView=joint&vsStatus=matched#leaderboard) | **Matched** shows pairs with verified conditions on the same experiment and metric. Other rows explain the conditions, differences or missing evidence. Filter to timing measurements or a single experiment. Open either value to see the source, then go back to the same comparison. |
| [Measured only](https://duplex-atlas.github.io/?basis=measured#leaderboard) · [With estimates](https://duplex-atlas.github.io/?coverage=estimated#leaderboard) | Separate observed performance, predictions, unknown tests and one-time evidence credit. |
| [Weight simulator](https://duplex-atlas.github.io/?weight=tools&factor=2&wView=switched#weight-simulator) · [Reliability](https://duplex-atlas.github.io/#reliability) | Change one weight for all series under your current evidence and repeat policies. Search a release or filter to changed ranks or settings. Select a name to see the original score, the same setting reweighted and any new representative. **Share trial** includes the trial filters and search term. The published scores stay fixed. |
| [Original tables](https://duplex-atlas.github.io/#published) · [Research archive](https://duplex-atlas.github.io/#records) | Look up public values and study conditions. Copy a stable table link or open a GitHub correction draft with the table, author source and revision. Only you submit the draft. Keep private material out of public issues. |
| [Scoring criteria](https://duplex-atlas.github.io/#protocol-audit) · [Stop time](https://duplex-atlas.github.io/?clock=stop#leaderboard) | Inspect 23 behaviors, 27 conditions and the order of 77 candidate measures. Select one of ten clocks to display recorded seconds in the last column. Blank timings stay blank. |
| [News](https://duplex-atlas.github.io/#news) · [On hold](https://duplex-atlas.github.io/?change=held#news) · [All releases](reviews/2026.12.26.1-rank-changes.csv) | Follow the rank arrows to the release notes. Open a source count to check all four ranking policies, protocol order and source withdrawals. |

Each named version has one row. Atlas selects the eligible configuration with the highest unrounded score. All performance and test credit belong to that setting. Expand 45 series with multiple records to see other sizes, settings or partial tests. Filters retain the overall series rank and can display a different matching setting. The ranked series contain 138 scored settings and 112 additional records. [Another ten series](https://duplex-atlas.github.io/?coverage=credit#leaderboard) have 14 records with evidence alone. They keep links to their measurements and have no rank.

The required-ability filter checks a single configuration before selecting the representative. [Qwen3.5-Omni Realtime Plus](https://duplex-atlas.github.io/?series=q35FlashRealtime&needs=interrupt,tools#leaderboard) now has both interruption and task performance. Requiring [initiative and task execution](https://duplex-atlas.github.io/?series=q35FlashRealtime&needs=control,tools#leaderboard) gives no match. Only Flash has scored initiative and only Plus has scored tasks. Sort by **Atlas composite** to order displayed scores or **Rank** to retain overall series ranks.

**Gemini 3.1 Flash Live Preview** leads at 48.8, followed by **GPT-Realtime-1.5** at 48.5 and **Gemini 3.8 Live** at 46.5. All four views have the same top three.

### Checking a self-report

Check each provider result separately, including settings with a mix of sources. It needs an independent original test of the same model, named dataset and metric. A different setting can provide context only. An eligible independent measurement in the same setting takes priority. An unmatched self-test can still earn the single ability credit. If no performance input qualifies, the original self-tests and provisional calculation stay [on hold](https://duplex-atlas.github.io/#verification).

The [directory](https://duplex-atlas.github.io/#publishers) covers 34 reporting teams. **9 scored self-reports** across eligible settings have 9 same-dataset matches. Independent results took priority in 40 comparisons. A further 106 self-reports appear in provisional calculations. A comparison alone does not establish reproduction. Publisher identity, size and reposts carry no weight.

For example, the [unspecified Qwen Audio 3.0 setting](https://duplex-atlas.github.io/?example=qao30#score-example) has eight self-reports. [Shen et al., Table 5](https://arxiv.org/html/2610.11299v1#S5.T5) provides independent comparisons for two of them, natural pauses and completed turns. Only those two retain performance points, using the original values. Plus and Flash remain separate. All seven FDB results for [ALICE-Live](https://duplex-atlas.github.io/?review=aliceLive-fdb#verification) remain on hold.

## December 26 update

- **Eight settings now combine reports.** Old links resolve to the consolidated records. Complementary tests can fill different behaviors. Fixed protocol order selects one route per condition. Within a protocol, apply official corrections, remove reprints and give independent original reports equal weight. The [setting review](research/setting-separations.json) documents 92 pairs kept apart.
- **Qwen Audio 3.0 moves from #13 to #24.** For the Plus tier, the full FDB results take priority over AA subsets. Qwen Audio 3.1 Plus stays at #35. Each has nine independently measured inputs, with different tasks and protocols. [Compare their evidence](https://duplex-atlas.github.io/?versus=qwen30PlusMoss,qAudio31Plus&vsView=evidence#leaderboard)
- **Full replay.** On the default board 34 series rose, 10 fell and 22 held their rank. Scores changed for 22 series. The update includes 11 additional tables with 90 rows and a separate review of 12 conditions in Shen et al. Ability weights, test credit and the weakest-core adjustment remain fixed.

[Release review](reviews/2026.12.26.1.md) · [All rank changes](reviews/2026.12.26.1-rank-changes.csv) · [Four views](reviews/2026.12.26.1-views.csv) · [Admission by setting](reviews/2026.12.26.1-rule-replay.csv) · [Staged replay](reviews/2026.12.26.1-attribution.csv)

<details>
<summary>Earlier releases and worked examples at their publication dates</summary>

## December 25 admission review

- **32 settings across 22 series are on hold.** Atlas checks each setting before choosing the highest-scoring eligible one. Fifteen series leave the ranking, including ALICE-Live, MOSS-Live and MiniCPM-o 5.5. [Inspect their evidence](https://duplex-atlas.github.io/#verification). Atlas rechecks eligibility when new public results are reviewed.
- **Three series change representatives.** Qwen Audio 3.1 moves from #4 to #35, Qwen Audio 3.0 from #7 to #13 and GPT-Live-1.1 from #49 to #62. The other 63 ranked series move up with unchanged scores.
- **Replay scope.** Each of the four scoring views covers 303 public settings with evidence. Original results, performance calculations, credit, estimates and the separate FDB scores are unchanged.

[Review and sources](reviews/2026.12.25.2.md) · [All rank changes](reviews/2026.12.25.2-rank-changes.csv) · [Four views](reviews/2026.12.25.2-views.csv) · [Replay of all configurations](reviews/2026.12.25.2-rule-replay.csv)


## December 25 scoring review

- **Same setting throughout.** A test earns its one-time credit only for the tested configuration. A measured zero can earn credit and enter the ranking. A test without a comparable score stays visible in the evidence record.
- **Two listening behaviors.** A short acknowledgment during speech and a correctly timed affirmative cue divide the existing listener-feedback weight equally. Gemini 3.1 scored 50% and 2% respectively. These results measure different things. The change costs 0.98 points, plus 0.71 from the credit rule.
- **Fixed-data replay.** We kept the public observations, seven weights, two admitted estimates and separate FDB scores. Of 91 series, 30 rose, 16 fell, 35 held their rank and 10 now await comparable results. MiniCPM-o 4.5 moved from #10 to #9 and MOSS-Live from #9 to #10. Using the latest independent reruns puts MiniCPM-o 4.5 at #14.
- **Read the evidence.** The measured percentage is the share of nominal performance weight covered by direct inputs. It excludes estimates and credit alone. The four-policy rank range measures sensitivity to the evidence and repeat rules. It is not a statistical confidence interval.

[Review and sources](reviews/2026.12.25.1.md) · [All rank changes](reviews/2026.12.25.1-rank-changes.csv) · [Four views](reviews/2026.12.25.1-views.csv) · [Replay of all configurations](reviews/2026.12.25.1-rule-replay.csv)

## December 24 evidence update

- **What gets replaced?** Fish Audio fixed a client that dropped some replies when a response ID was reused. In [the amended results](https://duplex-atlas.github.io/?sourceTable=fish-b2#published), Higgs Realtime 1.5 answers 91% of interruptions, up from the archived 86%. Both ranking views use 91%. The older result has no separate vote.
- **What gets averaged?** Six independent reports on MiniCPM-o 4.5 give a mean interruption response of 64.86%. [LiveAct](https://duplex-atlas.github.io/?sourceTable=liveact-fdb15#published) and [AnchorSpeech](https://duplex-atlas.github.io/?sourceTable=anchor-fdb15#published) report 74% and 39% on the same latest date. The [latest rerun view](https://duplex-atlas.github.io/?repeats=latest#leaderboard) uses 56.5% for this behavior. The composite is 44.0 at #10 by default and 42.2 at #16 using the latest reports.
- **What stays separate?** [NextDuplex](https://duplex-atlas.github.io/?sourceTable=next-overlap#published) measures whether playback yields within 1.5 seconds. [AnchorBench](https://duplex-atlas.github.io/?sourceTable=anchor-counting#published) checks whether a model tracks what it has said. [CK-Turn v2](https://duplex-atlas.github.io/?sourceTable=ck-turn2-public#published) changes the test calls and timing. These results are available for inspection outside the composite.

Fish Audio Realtime1-Mini moves from #67 to #8. Sophon-Realtime v2 (29B) moves from #55 to #21. LiveAct debuts at #32. MiniCPM-o 5.5 keeps 25.7 points and moves from #45 to #50. The weights, scoring rules and transfer references are unchanged.

[Review and sources](reviews/2026.12.24.2.md) · [All rank changes](reviews/2026.12.24.2-rank-changes.csv) · [Four ranking views](reviews/2026.12.24.2-views.csv) · [Source replay](scripts/audit-december-24.py)

## December 24 scoring update (2026.12.24.1)

- **Core interaction gets 60% of performance.** A strong result on one side of a two-sided decision can hide the opposite failure. For MiniCPM-o 4.5 the group STOP test reports 1.4% correct yields and 100% correct holds. Its published balanced accuracy is 50.7%. The paired score is 2.76. Its other interruption tests keep their own results. [Score breakdown](https://duplex-atlas.github.io/?example=mini#score-example)
- **Official revisions replace. Independent studies repeat.** Keep the newest verified correction per version, setup, protocol and metric. Independent reruns default to the reviewed report mean. [Latest rerun view](https://duplex-atlas.github.io/?repeats=latest#leaderboard)
- **MiniCPM-o 5.5** enters at #45 with 25.7. The [public API announcement](https://github.com/OpenBMB/MiniCPM-o/tree/8d312b75aca6bc913717a15c08832d866511647b#minicpm-o-55) and [duplex results](https://duplex-atlas.github.io/?sourceTable=mini55-duplex#published) identify a four-task FDB v1.5 mean of 88.3% and FDB v3 Pass@1 of 60%. The audio-visual clip evaluation stays with its simplex setting. [Compare the two releases](https://duplex-atlas.github.io/?versus=mini,mini55-duplex#leaderboard)

A replay on the previous 88 series moved MiniCPM-o 4.5 from #1 to #9 before adding new data. The new board passed 418 single-omission checks with no increase from hiding a result. Raw values and nominal coverage are visible separately. Old and new scores are on different rubrics.

[Review and sources](reviews/2026.12.24.1.md) · [Rule-by-rule replay](reviews/2026.12.24.1-scoring.csv) · [All rank changes](reviews/2026.12.24.1-rank-changes.csv) · [Four views](reviews/2026.12.24.1-views.csv)




## December 21 evidence update

Adding [Sage-Interaction Table 2](https://arxiv.org/html/2612.02084v1#S5.T2) moves MiniCPM-o 4.5 from #4 to #1, Gander from #12 to #8 and Realtime-Venus from #14 to #22. Plus replaces Flash as the representative for Qwen3.5-Omni Realtime, now tied at #27. Qwen3.8-Omni-Flash-Realtime rises to #48 with both zero continuation rates visible. The seven ability weights, participation budget and estimation references stay fixed.

[ALICE-Live](https://duplex-atlas.github.io/?example=aliceLive-fdb#score-example) enters at #5. It resumed cleanly in 167 of 200 clips, split evenly between side talk and background speech. The pooled 83.5% earns 7.555 points once. The two rates remain unknown. Spoken reasoning, Japanese replay and remote task execution retain separate settings. Sage-Interaction enters at #24 and Rime Prism ties at #86 with participation credit only. Inspect [Speko calls](https://duplex-atlas.github.io/?sourceTable=speko-s2s#published) and [AICC answers by deadline](https://duplex-atlas.github.io/?sourceTable=aicc-fixed#published) in the source tables.

On [μ-Bench](https://duplex-atlas.github.io/?sourceTable=moss-mu-bench#published), MOSS-Live-1.1 completed 63.5% of tool-assisted group tasks. One new task participation credit moves its score from 24.2 to 24.9 and rank from #19 to #16. Also available are [CK-EQ understanding and expression](https://duplex-atlas.github.io/?sourceTable=cekura-eq-components#published), [CK-Red compliance](https://duplex-atlas.github.io/?sourceTable=cekura-red-audit#published) and [Fish experimental runtimes](https://duplex-atlas.github.io/?sourceTable=fish-tws-timing#published).

[Listen-Write-Speak](https://duplex-atlas.github.io/?sourceTable=lws-voicebench#published) enters at #53. Its SD-QA result is 48.23% on the generated spoken field. Including the written reply would give 52.41%. [TASTE2](https://duplex-atlas.github.io/?sourceTable=taste-fdb1#published) enters at #59. Expand its row for the two public English 8B checkpoints. The [Higgs Realtime Duplex preview](https://duplex-atlas.github.io/?sourceTable=higgs-preview#published) stays in the source tables pending an identifiable service.

[C3](https://duplex-atlas.github.io/?sourceTable=c3-full#published) includes 1,079 items. The two [automatic serving tests](https://duplex-atlas.github.io/?sourceTable=c3-vllm#published) omit 34 listening items. For MiniCPM-o 4.5 the [single-910C replay](https://duplex-atlas.github.io/?sourceTable=mini-910c-stream#published) reports faster mean first packets at concurrency four but a slower tail for real-time factor. The board keeps timing separate.

[Review and exclusions](reviews/2026.12.21.1.md) · [All 88 ranks, scores and representatives](reviews/2026.12.21.1-rank-changes.csv) · [Four ranking views](reviews/2026.12.21.1-views.csv) · [Papers and project channels](reviews/sources-2026-12-21.json)

## December 20 scoring update (historical snapshot)

We replayed all 83 series under eight combinations of three changes in each of the four leaderboard views. On the default board, 31 series gain points, six change representative, 18 rise in rank, 60 fall and five keep their rank. The 6,820 published observations, performance weights and four matched FDB scores are unchanged.

| Series | Rank | Atlas score |
| --- | ---: | ---: |
| [Gemini 3.1 Flash Live Preview](https://duplex-atlas.github.io/?example=gem31#score-example) | 1 → 1 | 35.0 → 35.7 |
| [Gemini 3.8 Live](https://duplex-atlas.github.io/?example=gem38#score-example) | 25 → 2 | 18.6 → 35.4 |
| [GPT-Realtime-1.5](https://duplex-atlas.github.io/?example=rt15#score-example) | 28 → 3 | 17.7 → 33.6 |
| [Grok Voice 3.0](https://duplex-atlas.github.io/?example=grok3#score-example) | 38 → 13 | 10.5 → 27.4 |
| [GPT-Live-1](https://duplex-atlas.github.io/?example=gptlive-openmoss#score-example) | 12 → 15 | 26.2 → 26.9 |
| [GPT-Live-1.2](https://duplex-atlas.github.io/?example=gptlive12-high#score-example) | 37 → 20 | 10.6 → 23.8 |
| [Eleven Realtime v1](https://duplex-atlas.github.io/?example=elevenRtMini-aa-mini#score-example) | 52 → 23 | 6.8 → 22.9 |
| [GPT-Live-1.1](https://duplex-atlas.github.io/?example=gptlive11-release#score-example) | 40 → 26 | 9.0 → 22.4 |
| [GPT-Live-1.2 Quip](https://duplex-atlas.github.io/?example=gptlive12quip-release#score-example) | 59 → 44 | 5.3 → 15.9 |

1. **Count the minimum established by an aggregate.** [OpenAI](https://openai.com/index/introducing-gpt-live-1-2/) reports 95.5% across interruption response and backchannel continuation for GPT-Live-1.2. At the printed precision the two percentages sum to 191. Taking the smaller endpoint of the weighted total gives 10.699 points. Its separate 94% mean for side talk and background speech gives exactly 8.505 points to three decimals. An observed component, even zero, blocks the pair. No individual rate is inferred.
2. **Credit a test once across verified settings of one version.** The 5/7 participation points for an ability may come from a named sibling record in the reviewed list. Only the selected setting supplies performance, estimates, response times and shortlist eligibility. Family membership alone is insufficient.
3. **Use six additional direct measurements.** [Artificial Analysis](https://artificialanalysis.ai/methodology/speech-to-speech-benchmarking) supplies four interaction rates on subsets with undisclosed counts and scorer revisions. [CK-Task](https://benchmarks.cekura.ai/speech-to-speech/real-calls/methodology) supplies main-task completion. [CK-Turn](https://benchmarks.cekura.ai/speech-to-speech/turn-bench) supplies completed handoffs on ranked quiet-room runs. Each is the last direct option for its condition. None can train a transfer or add a second result to the same condition.

**Why GPT-Live-1.2 ranks 20th.** The [high setting](https://duplex-atlas.github.io/?example=gptlive12-high#score-example) earns 19.487 performance points from six measured inputs plus 4.286 in participation credit, including 0.714 for another setting’s video evidence. The [release report](https://duplex-atlas.github.io/?example=gptlive12-release#score-example) scores 23.489 separately. [Medium CK-Task](https://duplex-atlas.github.io/?example=gptlive12-ck-task#score-example) scores 5.821. The 90.5% task result stays with medium. The 95.5% mean stays with the release report. The board uses the highest eligible total.

[Release review](reviews/2026.12.20.1.md) · [All 83 changes](reviews/2026.12.20.1-rank-changes.csv) · [Four views, eight combinations and two withdrawals](reviews/2026.12.20.1-rule-replay.csv) · [Previous review](reviews/2026.12.19.2.md) · [Source channels](reviews/sources-december.json)

### December 18 correction

**Atlas had reversed the two pause rates in [Bridge-Duplex Table 10](https://arxiv.org/pdf/2612.23558v1#page=24).** The pause columns list synthetic clips first and Candor recordings second. F-Actor moves from joint #42 to #44. Gemini Live 1 moves from #44 to #43 with its score unchanged. The top ten keep their ranks. Both ranked estimates and all three-part FDB scores stay the same. [Correction audit](reviews/2026.12.18.1.md) · [Inspect the table](https://duplex-atlas.github.io/?sourceTable=bridge-duplex-fdb1#published)

### December 17 additions

**Five additions at their December 18 ranks.** MOSS-Live-1.1 ranks #14, Higgs Realtime 1.5 #20, Gemini Live Duplex 1 #39, Gemini Live 1 #43 and LingX-Live-1 #47. [Fish Audio](https://arxiv.org/html/2612.21921v1#S5.T4) tested fast Gemini 4 Live separately from its high-reasoning setting. The fast configuration now represents the series, moving it from #44 to #23. [Bridge-Duplex](https://arxiv.org/html/2612.23558v1#A3.T10) supplies the repeated pause and interruption tests behind PersonaPlex’s move from #8 to #5.

**Which task score counts?** The visible Agentic performance column on [Artificial Analysis](https://artificialanalysis.ai/speech-to-speech/) matches the legacy field on all 29 populated rows. Atlas now uses the explicit `tauVoiceV2.score` for the 31 configurations that report it. Of these, 30 match speech configurations. Salesforce’s [turn-based release](https://huggingface.co/salesforce-sovereign-intelligence/SOV-Omni-1-Mini) stays in the archive. The [side-by-side table](https://duplex-atlas.github.io/?sourceTable=aa-speech#published) preserves both fields. The December 17 correction changed six existing scores. Seven ability weights and the treatment of missing results are unchanged.

### December 12 scoring update (ranks at that release)

**Spoken QA and service completion.** Of 72 ranked series, 40 now have a dialogue performance input, up from 14. Task execution separates original τ-Voice from 2.0. Direct evidence alone accounts for 117 ability cells, down from 147. The new evidence and weights change 46 scores and 57 ranks. Twenty-two of those 57 moved with an unchanged score. [Release audit and limitations](reviews/2026.12.12.5.md) · [Every rank change](reviews/2026.12.12.5-rank-changes.csv)

**MiniCPM-o 4.5 moves from #5 to #2.** Its [51/100 on spoken facts](https://arxiv.org/html/2612.13684v1#S5.T4) and [36% on spoken reasoning](https://arxiv.org/html/2606.09186v1#S4.T1) yield `5 + 0.95 × (51 + 36)/6 = 18.775` for dialogue. Its [10.1% over 278 original service tasks](https://arxiv.org/html/2612.13684v1#S5.T5) yields 6.199 for task execution. Neither is a predicted FDB result.

**MOSS-Live moves from #7 to #6.** Its 83 for spoken delivery and [88.4% for reasoning](https://github.com/OpenMOSS/MOSS-Live/blob/de618ada5845bb3b2018d4c74ce47d3445cda4b7/README.md#big-bench-audio) yield 45.28 for dialogue. OpenMOSS gives 57.93% for τ-Voice without identifying the version. Task execution keeps a single evidence credit. When three QA reports without explicit split counts are removed, MiniCPM ranks third and MOSS-Live ninth. [How to read the scores](https://duplex-atlas.github.io/#native-evidence)

**GPT-Live-1 is #12 at 26.2.** [IndicFDB Table 2](https://arxiv.org/html/2609.31967v1#S5.T2) reports ten languages. [Reference 13](https://arxiv.org/html/2609.31967v1#bib.bib12) and the [authors’ mapping](https://github.com/3bk47sbkf7b/indicfdb/blob/ec60a3977546785397a9fcf320ec4ff988fe0285/scripts/summarize_evaluations.py#L23-L54) identify `gpt-live-1`. Atlas now assigns the 90 readings to [one API record](https://duplex-atlas.github.io/?example=gptlive-indic#score-example). The backend, effort and session settings are unknown. Its four tested abilities earn **4 × 5/7 = 2.86 points** once across the languages. Its reply rate alone cannot establish whether the model answered a new request correctly. OpenMOSS still supplies the representative record. [IndicFDB verification](reviews/2026.12.12.4.md)

</details>

### Ability radar and latency

**Radar** compares six voice abilities and optionally includes multimodal and affect as the seventh. Every axis uses the 0–100 ability points from the table, including the evidence component. The dashed line is the arithmetic mean of series with a performance input on that axis. Each series contributes one overall representative before filtering, using the selected evidence and repeat policies. Measured zeros count. Gaps and credit-only values stay open. Hollow markers include estimates. The table shows the number of contributing series per axis.

**A test can support a comparison within its own report.** Open the [MiniCPM-o 4.5 and MOSS-Live radar](https://duplex-atlas.github.io/?versus=mini,mossLive&vsView=radar#leaderboard), select a dialogue or task score, then expand a test ranking. The pair exposes 18 metrics across nine panels, including the original questions and task results. These views preserve the original units and metric directions. A descriptive frequency has no rank.

Places count tested configurations in that panel. Ties share the same place and the next place counts all better results. The 278-task AmphionLive panel excludes the 100-task subset. The English HalluFDB content table retains all ten systems, including names that cannot be linked to a release. OpenMOSS does not fully specify the API settings of comparison systems, so those places apply only to its report. A rank within a report adds no points. The calculation shows which raw measurements count. Each tested ability earns 5/7 composite points once.

**Relative scale** uses `50 + 20 × (points − mean) / population standard deviation`, inspired by [LLM Bench](https://llmbench.app/methodology.html). Atlas requires at least four series and positive spread. Otherwise the table keeps the original points and the axis is left open. Only the drawing clips values to 0–100. Neither view changes the seven-ability rank. **Latency** is a separate reference in seconds at the right edge of the main table. Raw seconds contribute zero points.

### V1 evidence and V2 plans

Select the source label next to a model. The panel separates measured performance, measurements used for estimates and other evidence of testing. Expand a reporting team to see the metrics and original tables. The [V1 evidence policy](https://duplex-atlas.github.io/#evidence-policy) lists open discrepancies, both sources and the current scoring decision. The CSV includes source types, review IDs and reproduced metrics.

Provider and third-party tests use the same scoring formula. Each provider input needs its own external match, even on settings with other independent results. The public [OpenMOSS table](https://github.com/OpenMOSS/MOSS-Live/blob/de618ada5845bb3b2018d4c74ce47d3445cda4b7/README.md#fdb-v1) illustrates both roles in [one experiment](https://duplex-atlas.github.io/?run=moss-fdb1#explore). A submission records who supplied a result. We mark overlapping teams and unconfirmed operators separately. A second publication alone cannot earn the independent reproduction badge. A verified rerun covers a particular metric and adds zero points.

[V2 is a proposal](ROADMAP.md) to evaluate public model versions on private, held-out tasks. It has no scores. V1 continues to use public evidence only.

### Submitting a model or a benchmark

[Get listed](https://duplex-atlas.github.io/#get-listed) explains how public measurements qualify. Anyone can use the [public review form](https://github.com/duplex-atlas/duplex-atlas.github.io/issues/new?template=public-evidence.yml). Disclose who ran the test, the release or API identifier, protocol, settings, failures and original table. Declare affiliations and mark unreported conditions. Both open weights and hosted APIs qualify. Special setups and unresolved identities remain in [Records](https://duplex-atlas.github.io/#records). Contributions, sponsorship and submission volume have no effect on rank.

Choose a series to compare its representative with the leader and inspect behaviors without a directly measured performance score. Follow each example to the public protocol. Rank cards use the default full leaderboard and preserve ties, record identity, evidence status, date and revision. Share the verification link with the PNG. A new report may move a score in either direction.

### Can a single report decide first place?

Open [Source check](https://duplex-atlas.github.io/#source-check) or inspect [Qwen Audio 3.1 Realtime](https://duplex-atlas.github.io/?candidate=qaudio#source-check), [GPT-Realtime-2.1](https://duplex-atlas.github.io/?candidate=rt21#source-check) or [GPT-Live-1](https://duplex-atlas.github.io/?candidate=gptlive#source-check). Each scenario withholds one source for one release across all of its configurations and recorded copies. Atlas reselects the best eligible record while peers keep their published scores. Simulated ranks have no effect on the leaderboard.

The [source withdrawal audit](https://duplex-atlas.github.io/#source-check) checks 477 release–source pairs across 66 series. Of the representatives, 35 have a single direct performance source. Withdrawing one source and reselecting an eligible setting can remove 18 series from the ranking or raise 10 scores.

A submission starts a review. Identify the actual evaluator, its relationship to the developer, release, failures, timeouts, trial selection and reproducible public evidence. An unsupported claim cannot supply ability credit or a transfer anchor. [Review procedure](research/protocol.md#review-provenance-and-high-impact-claims) · [Replay script](scripts/audit-source-dependence.cjs) · [Machine-readable results](atlas-source-audit.js)

### Earlier release on December 12

Release 2026.12.12.3 added 53 source tables and 51 runs. Human-1, KAME, AURA, L3Voice-4B, Hydra 1.1, Fullplex 1 and Amazon Nova 2.5 Sonic joined the board. Expand Qwen3.5-Omni Realtime to see Flash and Plus separately. Among returning series, 53 changed rank and 16 changed score. With [AdaptDuplex Table 18](https://arxiv.org/html/2609.29217v3#A5.T18), MiniCPM-o 4.5 ranked fifth in that release using the latest reports and third with equal report weights. DuplexOmni rose to 28th. [Previous audit](reviews/2026.12.12.3.md) · [Earlier releases](reviews/)

### How reliable is the estimate?

**December 26.** The same seven references supported 36 of 39 configurations across ten follow-up studies. Mean absolute error averaged across studies and lineages was **9.662 percentage points**, versus 10.531 for copying the input and 23.442 for the training target mean. Four of five new cases in Shen et al. were in range. The predicted Qwen natural-pause takeover rate was 14.6% against 27.8% observed. The observed value wins. In mixed and measured-only views respectively, BayLing-Duplex ranks #51 and #55 while Lychee-FD remains at #47. [Replication study](research/replication-study.md)

## What the Atlas score covers

Seven abilities contribute to the score across 23 behaviors, including three in the multimodal and affect column. The leaderboard displays latency separately in seconds under the tested hardware, inference precision and clock. [Behavior map and scoring rules](https://duplex-atlas.github.io/#atlas-method)

| Area | Behaviors or measurements |
| --- | --- |
| Interruption handling | Answer the new request and distinguish genuine interruptions from backchannels in group speech. |
| False interruption resistance | Continue through listener acknowledgment, side talk and background speech. |
| Turn-taking | Meet the reply window, hold through a natural pause, take a completed turn, wait through an inserted pause before answering, and distinguish group turn endings from holds. |
| Dialogue quality | Answer from earlier conversation, speak the requested tool result and answer spoken questions. Facts (SD-QA) and reasoning (Big Bench Audio) each get half of spoken QA. |
| Task execution | Strict tool calls, multi-tool first attempts, changed requests and service completion. Original τ-Voice and modern service completion (τ-Voice 2.0, then CK-Task) split the last behavior equally. |
| Interaction initiative and control | Follow a silence instruction, take initiative when needed and give listener feedback. Within feedback, short acknowledgment and function-specific affirmation have equal shares. |
| Interaction latency | Display a single selected metric in seconds at a time. The default uses FDB turn response. Latency carries no points. |
| Multimodal & affect | Visual understanding, emotion perception and emotion generation. Open a cell for the tasks, measurements and sources. |

The **Multimodal & affect** column sorts by ability score. Its three performance behaviors carry equal weight. Atlas scores audiovisual question answering with Daily-Omni A+V or, when that result is missing, WorldSense A+V. StreamingBench ER provides an audiovisual emotion recognition accuracy. For emotional voice conversion on ESD, Atlas averages all three judges’ target-emotion match rates on the same speech once. Other version-matched evaluations can establish direct-test credit for the ability. The native MELD score has an unspecified aggregation rule. It remains visible in the evidence detail. [Scoring inputs](https://duplex-atlas.github.io/#extension-method) · [Evidence registry](./atlas-extensions.js)

The main score combines **95 performance points and 5 direct-test points**. Each ability earns 5/7 once for a qualifying test on that exact configuration. Measured zeros qualify. Links to other settings earn no points. At least one eligible performance input is required for a rank. Each ability column shows 0.95 times its own performance plus 5 for a qualifying test. For a cross-ability mean each column displays its separate lower bound. The score ledger allocates the joint minimum once.

Let I, R, T, D, K, C and E be the seven 0–100 performance values in table order, skipping latency. Let A be the number of directly supported abilities on the selected configuration. The composite is

`0.95 × [0.16 × (I + R + T) + 0.12 × min(I,R,T) + 0.15 × D + 0.10 × K + 0.10 × C + 0.05 × E] + 5 × A / 7`

Each core ability starts with 20%. Pooling four percentage points from each ties 12% to the weakest. The weights express a real-time voice use case. The board does not normalize against the current lineup or a paper’s baseline.

Within one ability, behaviors have equal nominal shares. Conditions divide a behavior, and documented subsets count at their measured fractions (36/100, 200/553, 500/1,000, 100/1,000 or 100/278). Use the first eligible direct result, including zero, before a validated prediction. At each quality level from 0 to 100, the share clearing the level is c. Integrate `2c/(1+c)` over the levels. Missing results contribute nothing and stay unknown. At full strength, a single test covering a third earns half the ability’s performance. [All 23 behaviors and source priority](.agents/skills/duplex-atlas-scoring/references/scoring-rules.md)

**Which FDB version counts?** [The authors distinguish](https://github.com/DanielLin94144/Full-Duplex-Bench#overview) v1.0 turns, v1.5 overlap and v3 tools. Retain these complementary tasks. Verified updates of one official result replace that cell. A missing value in an incremental update leaves the earlier observation intact. Copies count once. Independent tests with the same protocol get equal report weights. Freeze-Omni’s interruption response rates of 72%, 27% and 83% average **60.67%**. Its continuation rates after acknowledgments of 80%, 63% and 77% average **73.33%**. The latest rerun alone gives 83% and 77%. [AnchorSpeech Table 2](https://arxiv.org/html/2609.05592v2#S5.T2) · [Original FDB](https://arxiv.org/html/2507.23159v1#S4.T2) · [Lychee repeat](https://arxiv.org/pdf/2607.06540v5#page=8)

GPT-Live-1 can delegate reasoning to different backends. Its [ranked configurations](https://duplex-atlas.github.io/?q=GPT-Live-1#leaderboard) are distinct from [study-specific records](https://duplex-atlas.github.io/?record=gptlive#records). These include [InteractionBench with GPT-5.5](https://arxiv.org/html/2611.02430v1#S5.T3), FDB v3 with Terra at low effort, Joi with GPT-5.6-Terra and Sierra with GPT-6 Astra at medium effort.

For a generation comparison, compare the same calls. With GPT-6 Sol at low effort, GPT-Live-1 and 1.1 completed 81.9% and 83.8% of Cekura’s tasks. CellCog measured 134/160 and 91/160 direct questions handed off in its early-start test. Moving the first question to ten seconds gave 48/60 for both. Both studies report the original test conditions. [Cekura](https://benchmarks.cekura.ai/speech-to-speech/real-calls) · [Compare the two versions in CellCog](https://duplex-atlas.github.io/?run=cellcog-live-11&metric=cellDirect&a=gptlive&b=gptlive11&pair=cellcog-live-11#compare)

[Qwen Audio 3.0 Plus](https://duplex-atlas.github.io/?example=qwen30PlusMoss#score-example) continued after acknowledgments, side talk and background speech in 36.73%, 1% and 0% of trials. Its resistance performance is **0.5 × 36.73 + 0.3 × 1 + 0.2 × 0 = 18.665** before credit. The displayed ability score is 22.7. For Gemini 4 Live High the independent τ-Voice 2.0 result of 79.0% contributes **0.95 × 0.10 × 79 × 2/9 ≈ 1.668** points. [OpenMOSS Table 2](https://github.com/OpenMOSS/MOSS-Live/blob/de618ada5845bb3b2018d4c74ce47d3445cda4b7/README.md#fdb-v15) · [OpenAI evaluation](https://openai.com/index/introducing-gpt-live-1-2/)

Sierra’s six-language Tau Voice v2 release reports 79.9% for GPT Live 1 at medium reasoning. This observation appears under its own configuration. Sierra’s 68.5% for Gemini 3.8 Live names the extended-thinking version. Google’s 65.1% comparison leaves the thinking setting unspecified. Atlas displays their settings separately. [Sierra report](https://sierra.ai/blog/tau-i18n) · [Indexed Sierra result](https://duplex-atlas.github.io/?run=tau-i18n&metric=tau#explore)

## Scores estimated across datasets

A total marked **≈** includes one or more estimates. Each row lists its measured and estimated inputs. Open the score to see the weight, source and formula for each. A measured target takes priority. The measurement used to infer that target is counted only once. Moving to **Measured only** recalculates the ranking with the same fixed weights. [Method and validation](https://duplex-atlas.github.io/#transfer-method)

- **Lychee-FD’s 19.7% is diagnostic.** Diffuplex cites the provider’s 10% synthetic pause result. Its nearest-neighbor median shift is 9.7 percentage points. The source has no independent match, so this prediction contributes zero.
- **BayLing-Duplex on Candor.** Its measured 72.2% success on synthetic pauses gives 27.8% takeover. The predicted natural-pause takeover rate is **37.5%**. Removing predictions moves BayLing from #51 to #55 and leaves Lychee-FD at #47 in both views. [D2 Table 1](https://arxiv.org/html/2610.17124v1#S4.T1)
- **Grok Voice 3.0 and Gemini 3.8 Live on FDB v3 single-step tasks.** Both scored 96.67% on Joi single-tool cases. The shared model, GPT-Realtime-1.5, scored 100% on Joi and 75% on FDB single-step, giving **about 72%** for each. With only one reference, both predictions remain exploratory and add zero ranking points. [Inspect the two exploratory estimates](https://duplex-atlas.github.io/?axis=tools&measure=transferFdbEasyFromJoiSingle#leaderboard)

Register each supported pair in `transferSpecs` with its datasets, metrics, raw source tables, model versions and limitations. The site computes predictions from observations and suppresses one when a target measurement becomes available. [Cross-dataset calculation](./atlas-transfer.js)

## Calculated tool results

Five Joi-Bench systems have a reconstructed 140-case pass rate. For GPT-Live-1, 60 single-tool and 71 multi-tool passes give **131/140 = 93.57%**. FDB Tables 2 and 4 also identify the counts in each difficulty group. Reweighting the original FDB results to the 60:80 split used in Joi gives GPT-Realtime-1.5 **61.61%** on FDB tasks at that mix. Each calculated result shows its formula, source groups and interpretation. [Calculated results](https://duplex-atlas.github.io/?axis=tools&measure=joiPassPooled#leaderboard) · [Method and transfer check](https://duplex-atlas.github.io/#estimation-method)

OpenAI reports **87%** for GPT-Live-1 with Terra at low reasoning effort. Its InteractionBench result used GPT-5.5, so the two configurations do not form a composite. GPT-Realtime-2 has separate 56% and 58% measurements in Qwen’s and OpenAI’s reports. The open-weight NemotronLabs VoiceChat-11B scored 33% in NVIDIA’s evaluation. [OpenAI evaluation](https://openai.com/index/introducing-gpt-live-1-in-the-api/#gpt-live-card-6) · [Qwen Table 11](https://arxiv.org/html/2609.25176v1#S6.T11) · [NVIDIA Table 4](https://arxiv.org/html/2609.21967v2#S5.T4)

## Compare the test conditions

BayLing-Duplex stopped within two seconds on **100%** of the interruptions in its authors’ InstructS2S-Eval experiment. The quality of its answer to the interrupting question was **3.27/5**. On the English HumDial-FDBench test, the released model yielded on **76.0%** of genuine interruptions and mistakenly stopped on **79.5%** of listener backchannels. Each report retains its test population and scoring rule. [BayLing on the leaderboard](https://duplex-atlas.github.io/?q=BayLing#leaderboard) · [Authors’ Table 2](https://arxiv.org/html/2606.14528v1#S4.T2) · [Independent HumDial results](https://arxiv.org/html/2610.35581v4#S5.T2)

Select two systems and compare a single report or choose an individual source and measure for each system. Each judgment names the behavior, population, statistic and setup that support or limit the comparison. The evidence includes the relevant original tables. [Same H100, same task](https://duplex-atlas.github.io/?a=mini&b=vuns&pair=multi-latency&run=multi-latency&metric=mptStopP50#compare) · [Cross-report stop timings](https://duplex-atlas.github.io/?a=freeze&b=rt2&pairMode=reports&runA=f15-orig&metricA=stop&runB=f15-qwen&metricB=stop#compare) · [Comparison conditions](https://duplex-atlas.github.io/#comparison-method)

Pair a capability score with latency from the deployment that produced it. In MultiPartyTurnBench, MiniCPM-o 4.5 yielded within the 1.5-second window on **1.4%** of genuine interruptions and its median time to finish the current utterance was **8.6 seconds**. Both were measured on the same single-H100 deployment. Its inference precision is undisclosed. [Inspect the pair](https://duplex-atlas.github.io/?a=mini&b=mini&pairMode=reports&runA=multi&metricA=yield&runB=multi-latency&metricB=mptStopP50#compare) · [Capability results](https://arxiv.org/html/2610.20172v1#S6.T4) · [Timing and protocol](https://arxiv.org/html/2610.20172v1#A7.SS2)

The hardware calculator starts with the selected capability result. A cross-device estimate requires a documented match on the tested checkpoint, inference precision, quantization, runtime and workload, plus calibration for the timing quantity of interest. In the independent streaming benchmark, llama.cpp-omni FP16 measured real-time factors of 0.27 on RTX 4090 and 0.46 on DGX Spark. Processing 10 seconds of media at those rates would take about 2.7 and 4.6 seconds. The H100 interruption experiment provides no calibration linking these rates to stopping time. [Hardware calculator](https://duplex-atlas.github.io/#hardware-calibration) · [Hardware measurements · Table 12](https://arxiv.org/html/2604.27393v1#S7.T12)

Two vLLM-Omni deployments of MiniCPM-o 4.5 answered the same 1,197 Daily-Omni questions on two H200 GPUs at concurrency 10. Both scored 64.83%, while the mean time to first audio packet was 16.17 seconds with two stages and 3.24 seconds with three. The report leaves inference precision and quantization unspecified. [Deployment results](https://duplex-atlas.github.io/#daily-omni) · [Original measurements](https://github.com/vllm-project/vllm-omni/pull/5228#issuecomment-5067234382) · [Benchmark configuration](https://github.com/vllm-project/vllm-omni/blob/ad3a162eb8a843c734b48f8462ecb63abbf4df9b/recipes/OpenBMB/MiniCPM-o-4_5.md#performance-comparison)

## FDB three-part score

**FDB stands for Full-Duplex-Bench.** The benchmark measures how speech models handle overlapping voices in v1.5 and spoken tool tasks in v3. Duplex Atlas defines the three-part composite and its weights using those two evaluations. [FDB v1.5](https://arxiv.org/html/2507.23159v4#S3.T2) · [FDB v3](https://arxiv.org/html/2604.04847v1#S4.T2) · [Formula and worked example](https://duplex-atlas.github.io/#fdb-method)

The library contains 149 named model profiles and 26 research or human baselines. Four model versions have complete matched FDB three-part scores.

The FDB score is the equal-weight mean of genuine interruption response, appropriate continuation, and strict tool-task Pass@1. Appropriate continuation is itself the mean of the backchannel, side-talk and background-speech continuation rates. All five input percentages must come from the same model version in the matched FDB v1.5 and FDB v3 report series. For example, Qwen-Audio-3.1-Realtime scores `(84.5 + (96.94 + 96 + 87) / 3 + 54) / 3 = 77.3` after rounding. [Overlap results](https://arxiv.org/html/2609.25176v1#S6.T10) · [Tool results](https://arxiv.org/html/2609.25176v1#S6.T11)

Cross-report ranks are provisional because test setups can differ. Switch to within-report ranking for a matched comparison. Ties at the displayed one-decimal precision share a rank. The seven-area matrix also includes models with partial coverage. Open a measurement to inspect its definition, conditions and source. An empty cell means the site has no indexed value for that behavior. A measured zero is retained. [Scoring methodology](https://duplex-atlas.github.io/#methodology)

## Explore and compare results

Try [HalluFDB Gemini stop](https://duplex-atlas.github.io/?findReport=HalluFDB%20Gemini%20stop#explore) in **Search experiments**. All terms must match a single report, metric and model with a recorded value. Choose a result to see its peers, or use the arrow keys and Enter. **Filter this table** limits only the open report. When you return to the ranking, your filters, sort order and comparison selections are preserved. Standalone table links and GitHub correction drafts omit your search text.

1. **Open Scenarios and choose a conversation scenario.** Try interrupting the model, then switch to saying “mm-hmm” while it speaks. The first question measures time to stop in seconds. The second measures how often the model keeps talking through a listener’s acknowledgment. [Interruption results](https://duplex-atlas.github.io/?run=f15-orig&metric=stop#explore) · [Backchannel results](https://duplex-atlas.github.io/?run=f15-orig&metric=bc#explore)
2. **Read one report at a time.** Select a metric heading to bring that column forward. The table explains when numeric sorting is available and when results retain their source order. Descriptive timing distributions show their original signed values. “Not listed” marks a missing figure. Measured zeros appear as 0. On a phone, expand **Report, sorting and filters** to change these options.
3. **Check two model rows to compare them.** Open the comparison to see their values side by side for that report. Check the model snapshots, timing method and settings alongside the source, especially when the models were tested under different conditions. [Compare GPT-4o Realtime and Nova Sonic v1 in FDB v1.5](https://duplex-atlas.github.io/?run=f15-orig&metric=stop&a=gpt4o&b=sonic&pair=f15-orig#compare)

## Turn prediction and voice gateway replay

TurnBench v2 has 23 handoff results and 22 interruption results. MaAI-v3 large leads both held-out tasks, with 0.9173 AUC for handoff versus hold after 0.2 s of mutual silence and 0.9072 AUC for interruption versus backchannel after 0.2 s of overlap. These offsets specify when to read a prediction. Playback stop latency requires its own test. Detectors stay on the component board. [Handoff results](https://duplex-atlas.github.io/?sourceTable=turnbench-v2-eot#published) · [Interruption results](https://duplex-atlas.github.io/?sourceTable=turnbench-v2-int#published) · [Scoring audit](https://arxiv.org/html/2612.05869v1)

Qwen Audio Agent 2.2.0 documents a shared task gateway for Qwen Audio 3.1 Live and GPT-Live 1. A replay can establish when the old answer stopped playing, how the delegated task ended, and which result the speaker played. Each observation needs its own evidence. [Replay guide and adapter sources](https://duplex-atlas.github.io/#gateway-method)

## Model library

The model library lists inputs, outputs, training data, training methods, weight availability and licensing, with links to the original documentation. [Browse model profiles](https://duplex-atlas.github.io/#library)

## Visits, support and updates

[Support](https://duplex-atlas.github.io/#support) links to public source submissions and corrections. The [Hits](https://hits.sh/) badge counts eligible document loads across both editions, including reloads. The total cannot identify unique readers. The live page makes a request to Hits without a referrer unless the visitor has opted out or enabled Do Not Track or Global Privacy Control. Local previews skip counting.

Donations are closed. After activating [GitHub Sponsors](https://docs.github.com/en/sponsors/receiving-sponsorships-through-github-sponsors/setting-up-github-sponsors-for-your-personal-account) or another verified public profile, set `atlasSupport.donationUrl` in [atlas-community.js](atlas-community.js) to that public HTTPS profile. Keep payment credentials off the site. Deploy and verify both languages. Set it back to `null` to close the link.

## Data and maintenance

Version `2026.12.26.1` indexes 7,527 numeric observations in 300 runs across 105 scenario families. The 678 source tables overlap the run data. Monday and Thursday reviews check revisions, official sites, submission feeds, model cards and repository changes. The [operating protocol](research/protocol.md) covers discovery, admission decisions, external checks, frozen forecasts, release preparation and online verification. [Source registries](reviews/) · [New study channels](reviews/sources-2026-12-24-reports.json) · [Transfer decisions](research/candidate-decisions.json) · [Screening log](research/releases/2026.12.26.1-screen.json)

Use Node.js 24 for a read-only check. The browser test requires Chrome or Edge. The first command also works without the browser flag.

```sh
node scripts/audit-provenance.cjs --json
node scripts/audit-reported-means.cjs
node scripts/audit-protocols.cjs --json
node scripts/audit-december-25.cjs
node scripts/test-head-to-head.cjs
node scripts/check-release.cjs --browser
node scripts/test-pages.cjs https://duplex-atlas.github.io/
```

Start the weekly review with the [discovery script](scripts/discover-public.py) and the 846 registered channels. Run `node scripts/replicate-transfer.cjs` to apply the frozen comparison rule to newly indexed pairs. Keep all downloaded material outside the checkout.

Use `node scripts/review-intake.cjs` when adding a model. For a new benchmark, inspect `node scripts/scan-overlaps.cjs --json` and review the sources and scope before scoring. The [estimation skill](.agents/skills/duplex-atlas-estimates/SKILL.md) covers compatible predictions and later measurements. The [scoring skill](.agents/skills/duplex-atlas-scoring/SKILL.md) covers direct tests, eligibility, fixed weights and the separate FDB score. Both site editions use the same [data](atlas-data.js), [ranking logic](atlas-ranking.js) and source URLs. Update [Chinese text](atlas-zh.js) with each English change.

The static site can be previewed from [index.html](index.html). Fonts are served locally. [Source Serif 4 license](fonts/source-serif-4-OFL.txt) · [Source Sans 3 license](fonts/source-sans-3-OFL.txt)
