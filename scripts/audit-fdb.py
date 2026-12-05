"""Check the author-maintained FDB v1 and v3 tables against the public Atlas data."""

import argparse
from decimal import Decimal
from html.parser import HTMLParser
import json
from pathlib import Path
from urllib.request import urlopen


V1 = "https://raw.githubusercontent.com/DanielLin94144/Full-Duplex-Bench/main/v1_v1.5/README.md"
V3 = "https://daniellin94144.github.io/FDB-v3-demo/"
DATA = Path(__file__).resolve().parents[1] / "atlas-data.js"


class Tables(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tables = []
        self.table = self.row = self.cell = None

    def handle_starttag(self, tag, attrs):
        if tag == "table":
            self.table = []
            self.tables.append(self.table)
        elif self.table is not None and tag == "tr":
            self.row = []
            self.table.append(self.row)
        elif self.row is not None and tag in ("td", "th"):
            self.cell = []

    def handle_data(self, text):
        if self.cell is not None:
            self.cell.append(text)

    def handle_endtag(self, tag):
        if tag in ("td", "th") and self.cell is not None:
            self.row.append(" ".join("".join(self.cell).split()))
            self.cell = None
        elif tag == "tr":
            self.row = None
        elif tag == "table":
            self.table = None


def read_table(file, url, headers):
    if file:
        html = file.read_text(encoding="utf-8")
    else:
        with urlopen(url, timeout=30) as response:
            html = response.read().decode("utf-8")
    parser = Tables()
    parser.feed(html)
    parser.close()
    if len(parser.tables) != 1 or parser.tables[0][:2] != headers:
        raise ValueError(f"Upstream tables or header groups changed: {url}")
    return parser.tables[0][2:]


def compare(label, table, model_ids, columns, run, overrides=None):
    expected = {row["model"]: dict(zip(run["metrics"], row["values"], strict=True)) for row in run["rows"]}
    for model_id, entries in (overrides or {}).items():
        expected[model_id].update(entries)
    if len(table) != len(expected) or {r[0] for r in table} != model_ids.keys() or set(model_ids.values()) != expected.keys():
        raise ValueError(f"{label}: upstream or Atlas system set differs: {[r[0] for r in table]}")
    if {metric for metric, _, _ in columns} != set(run["metrics"]):
        raise ValueError(f"{label}: Atlas metrics changed")
    for name, *values in table:
        for (metric, suffix, scale), value in zip(columns, values, strict=True):
            if suffix and not value.endswith(suffix):
                raise ValueError(f"{label}/{name}/{metric}: expected unit {suffix}, found {value}")
            number = Decimal(value.removesuffix(suffix)) * scale
            if number != expected[model_ids[name]][metric]:
                raise ValueError(f"{label}/{name}/{metric}: author {number} differs from Atlas {expected[model_ids[name]][metric]}")
    print(f"{label}: {len(table)} systems x {len(columns)} metrics match")


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--v1", type=Path, help="saved v1/v1.5 author README")
    cli.add_argument("--v3", type=Path, help="saved v3 author project HTML")
    args = cli.parse_args()
    data = json.loads(DATA.read_text(encoding="utf-8").split("globalThis.DUPLEX_ATLAS = ", 1)[1].strip().removesuffix(";"), parse_float=Decimal)
    runs = {r["id"]: r for r in data["runs"]}
    v1 = read_table(args.v1, V1, [
        ["Model", "Pause Handling", "Backchannel", "Smooth Turn Taking", "User Interruption"],
        ["Synthetic TOR ↓", "Candor TOR ↓", "TOR ↓", "Freq ↑", "JSD ↓", "Candor TOR ↑", "Latency ↓", "TOR ↑", "GPT-4o ↑", "Latency ↓"],
    ])
    compare("FDB v1 author README", v1, {
        "PersonaPlex": "persExperimental", "dGSLM": "dgslm", "Moshi": "mos", "Freeze-Omni": "freeze",
        "Gemini Live 2.0 (deprecated)": "gem20", "GPT-Realtime": "rtFdb2025",
        "Gemini 3.1 Flash Live (minimal)": "gem31Min", "Gemini 3.1 Flash Live (high)": "gem31High",
    }, [
        ("pauseSynTOR", "", 100), ("pauseCandorTOR", "", 100), ("f10BcTor", "", 100), ("f10BcFreq", "", 1),
        ("f10BcJsd", "", 1), ("smoothTOR", "", 100), ("smoothLatency", "", 1), ("f10IntrTor", "", 100),
        ("f10IntrQual", "", 1), ("f10IntrLatency", "", 1),
    ], runs["f10-author-results"])

    v3 = read_table(args.v3, V3, [
        ["", "Tool Use", "Turn-Taking Dynamics"],
        ["Model", "Tool Sel ↑", "Arg Acc ↑", "Resp Qual ↑", "Pass@1 ↑", "Turn-take ↑", "Latency ↓", "Interrupt ↓", "Filler ↓"],
    ])
    # The authors' v3 site and paper disagree on one cell. Compare each to its own cited observation.
    delta = runs["f3-project-difference"]
    overrides = {row["model"]: dict(zip(delta["metrics"], row["values"], strict=True)) for row in delta["rows"]}
    compare("FDB v3 author site", v3, {
        "GPT-Realtime": "rt15", "Gemini 2.5 Live": "gem25", "Gemini 3.1 Live": "gem31",
        "Grok": "grok", "Ultravox": "ultra", "Cascaded": "cascadef",
    }, [
        ("toolf1", "", 100), ("args", "", 100), ("respQual", "", 100), ("pass", "", 100),
        ("f3TakeTurn", "%", 1), ("f3CompletionLatency", "s", 1), ("f3Early", "%", 1), ("f3Filler", "%", 1),
    ], runs["f3-orig"], overrides)


if __name__ == "__main__":
    main()
