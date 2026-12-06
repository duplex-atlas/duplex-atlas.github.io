---
name: duplex-atlas-scoring
description: Maintain, recompute or audit Duplex Atlas fixed-weight performance points, direct evidence for each ability, global ranks, and the separate FDB three-part score. Use for leaderboard updates or questions about 能力评分、权重、分数与排名.
---

# Duplex Atlas scoring

Work from the Duplex Atlas checkout containing `atlas-ranking.js`. The linked source files and commands refer to that repository.

Use the [scoring rules](references/scoring-rules.md) to identify the exact behavior, admissible inputs, direction and weight before changing a score. The reference includes the seven-ability, 22-behavior map, rules for repeated runs, eligibility and ties, the FDB formula, and a Qwen calculation with source tables.

1. Trace a new input to a public primary source. Match the tested model version and configuration, speaker role, eliciting event, success criterion, denominator, units and scorer. Record the source and run in [atlas-data.js](../../../atlas-data.js). Keep independently measured runs separate. Preserve the source figure in the raw table, including measured zero.
2. For the homepage, check `buildAtlasRanking(data, estimates).atlasBoard(basis, repeatPolicy)` on both bases (mixed, measured) and both repeat policies (latest, mean). Verify each affected input against its dated reports and each configuration row against its own source runs. Compare the old and new global rankings, including models shifted by new entrants. Check that the separate matched FDB composite is stable when only Atlas repeat selection or deployment grouping changes. The scoring map is `boardScenarios` in [atlas-ranking.js](../../../atlas-ranking.js). For ability credit, match a public result to an accepted ability and test in the ranking implementation. A source can directly test an ability even when its endpoint has no performance slot. Record the paper’s result for the exact model version and link the qualifying source. Route a proposed prediction through the [missing-result skill](../duplex-atlas-estimates/SKILL.md) before admitting it to the mixed board.
3. Preserve the fixed 90 performance points and 10 direct-coverage points during a data refresh. Each ability has a fixed 90/7-point performance budget. A qualifying direct test earns its ability the full 10/7-point credit, even for zero success. Further tests of the same ability can supply performance evidence and never repeat the credit. A transfer can earn performance points for its exact scope. Its original measured endpoint can independently support an ability. For multimodal and affective capabilities, verify input modality, output task, model version and scorer. Derive the voice-conversion result only from a complete three-judge panel on the same outputs. A missing behavior or distinct subcondition keeps its weight. One eligible native result can cover a behavior in full. For registered alternative protocols, use the declared priority, retain the raw alternatives and show the dependence on protocol choice. Review all model versions before adding a behavior or revising a weight. Compare the previous and new totals on identical inputs and distinguish new measurements from rubric changes. When adopting a new behavior or test, document its distinction from existing inputs and examine the change in effective weights for both well-covered and sparsely tested models. Update the behavior map, this reference, both languages of the methodology, and both READMEs when the rules change. For an ordinary data refresh, reuse the existing map and let the board recompute.
4. From the repository root, run the [score audit](scripts/audit-scores.cjs) on both bases. Add a model ID to inspect its inputs, fixed shares, points, room remaining from unknown tests and separate FDB calculation.

```sh
node .agents/skills/duplex-atlas-scoring/scripts/audit-scores.cjs
node .agents/skills/duplex-atlas-scoring/scripts/audit-scores.cjs qaudio
```

For a changed rank, report the model version, board and basis, direct and estimated performance points, directly evidenced abilities, their credit, unknown performance-test weight, and the source inputs that explain the change. Keep displayed scores rounded to one decimal and retain full precision for calculations.
