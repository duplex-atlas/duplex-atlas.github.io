---
name: duplex-atlas-scoring
description: Maintain, recompute or audit Duplex Atlas fixed-weight performance points, direct coverage credit, global ranks, and the separate FDB three-part score. Use for leaderboard updates or questions about 能力评分、权重、分数与排名.
---

# Duplex Atlas scoring

Work from the Duplex Atlas checkout containing `atlas-ranking.js`. The linked source files and commands refer to that repository.

Use the [scoring rules](references/scoring-rules.md) to identify the exact behavior, admissible inputs, direction and weight before changing a score. The reference includes the full behavior map, rules for repeated runs, eligibility and ties, the FDB formula, and a Qwen calculation with source tables.

1. Trace a new input to a public primary source. Match the tested model version and configuration, speaker role, eliciting event, success criterion, denominator, units and scorer. Record the source and run in [atlas-data.js](../../../atlas-data.js). Keep independently measured runs separate. Preserve the source figure in the raw table, including measured zero.
2. For the homepage, use `buildAtlasRanking(data, estimates).atlasBoard("mixed")` and `atlasBoard("measured")`. The scoring map is `boardScenarios` in [atlas-ranking.js](../../../atlas-ranking.js). A result in the broader evidence matrix can be valuable without fulfilling a scored behavior. Route a proposed prediction through the [missing-result skill](../duplex-atlas-estimates/SKILL.md) before admitting it to the mixed board.
3. Preserve the fixed 90 performance points and 10 direct-coverage points during a data refresh. A measured zero earns its test’s coverage credit. An estimate earns performance points for its exact scope. An unknown test keeps its share of the denominator. When adopting a new behavior or test, document its distinction from existing inputs and examine the change in effective weights for both well-covered and sparsely tested models. Update the behavior map, this reference, both languages of the methodology, and both READMEs when the rules change. For an ordinary data refresh, reuse the existing map and let the board recompute.
4. From the repository root, run the [score audit](scripts/audit-scores.cjs) on both bases. Add a model ID to inspect its inputs, fixed shares, points, room remaining from unknown tests and separate FDB calculation.

```sh
node .agents/skills/duplex-atlas-scoring/scripts/audit-scores.cjs
node .agents/skills/duplex-atlas-scoring/scripts/audit-scores.cjs qaudio
```

For a changed rank, report the model version, board and basis, direct and estimated performance points, earned coverage credit, unknown weight, and the source inputs that explain the change. Keep displayed scores rounded to one decimal and retain full precision for calculations.
