"""Replay the pinned MiniCPM-o 5.5 launch and check the OmniLiveAct Markdown panel.

The launch chart is an image. Its values below were visually transcribed. This
check never treats a chart repeated in a second source as a second experiment.
"""

import argparse
import json
from pathlib import Path
from urllib.request import urlopen

PIN = "8d312b75aca6bc913717a15c08832d866511647b"
BASE = f"https://raw.githubusercontent.com/OpenBMB/MiniCPM-o/{PIN}/"
ROOT = Path(__file__).resolve().parents[1]
CHART = {
    "MiniCPM-o 5.5": [75.1, 37, 52.9, 88.3, 60, 37],
    "GPT-Live-1": [None, None, None, 80.1, 45, None],
    "Qwen3.8-Omni-Flash-Realtime": [38.4, 33.7, 29.8, 39.3, 56, 2.3],
    "Doubao-Seed-Realtime-1.0": [61.5, 11.1, 65.2, 61.3, 56, 3.7],
    "Gemini 4 Live": [48.9, 7.3, 46.9, 49.3, 59, 6.3],
}
HEADER = ["Model", "Task Pass@1 (Primary)", "Action Pass@1", "Trigger Timing Accuracy",
          "Tool Name Accuracy", "Argument Semantic Pass Rate"]


def require(condition, message):
    if not condition:
        raise ValueError(message)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cache", required=True, type=Path, help="directory outside the checkout")
    parser.add_argument("--fetch", action="store_true", help="download the two pinned Markdown files")
    args = parser.parse_args()
    folder = args.cache.resolve() / PIN
    require(not folder.is_relative_to(ROOT), "Use an external cache")

    def read_source(name):
        path = folder / Path(name).name
        if args.fetch:
            with urlopen(BASE + name, timeout=45) as response:
                raw = response.read()
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(raw)
        return path.read_text(encoding="utf-8")

    launch = read_source("README.md")
    for phrase in ("2026-12-23", "MiniCPM-o 5.5 API", "assets/minicpmo5dot5/duplex_table.png",
                   "MiniCPM-o 5.5 model weights, code, and deployment guides are coming soon"):
        require(phrase in launch, "Recheck launch evidence for " + phrase)
    text = read_source("docs/OmniLiveAct.md")
    block = text.split("### 5.2 Results", 1)[1].strip().split("\n\n", 1)[0]
    cells = [[s.strip().replace("**", "") for s in line.strip("|").split("|")]
             for line in block.splitlines()]
    require(cells[0] == HEADER and len(cells) == 6, "Reconcile changed OmniLiveAct table")
    require("semantic_vad" in text, "Recheck Qwen deployment")
    panel = {name: list(map(float, row)) for name, *row in cells[2:]}
    data = json.loads((ROOT / "atlas-data.js").read_text(encoding="utf-8")
                      .split("globalThis.DUPLEX_ATLAS = ", 1)[1].strip().removesuffix(";"))
    tables = {t["id"]: t for t in data["publishedTables"]}
    for name, expected in [("mini55-duplex", CHART), ("omniliveact", panel)]:
        t = tables[name]
        require(PIN in t["url"], f"Reconcile pinned source for {name}")
        require(len(t["rows"]) == len(expected) and {k: v for k, *v in t["rows"]} == expected,
                f"Reconcile {name} with the pinned source")
    require(len(panel) == 4 and all(len(row) == 5 and CHART[name][-1] == row[0]
                                    for name, row in panel.items()), "Task Pass@1 disagreement")
    run = next(r for r in data["runs"] if r["id"] == "omniliveact")
    require(run["metrics"] == ["olaTask", "olaAction", "olaTime", "olaTool", "olaArgs"],
            "Recheck metric order")
    require(len(run["rows"]) == len(panel) and
            {r["sourceTableName"]: r["values"] for r in run["rows"]} == panel,
            "OmniLiveAct study inputs differ from original panel")
    qwen = next(r for r in run["rows"] if r["sourceTableName"].startswith("Qwen"))
    require(qwen["inferenceConfig"]["vad"] == "semantic_vad", "Wrong Qwen VAD condition")
    print("MiniCPM-o 5.5 pinned API launch and manual chart transcription match.")
    print("OmniLiveAct 4 x 5 original measurements and 4 repeated task rates match.")


if __name__ == "__main__":
    main()
