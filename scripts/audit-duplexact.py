"""Compare both DuplexAct-Bench result tables with Atlas. Pass a saved HTML file to work offline."""

import argparse
from decimal import Decimal, InvalidOperation
from html.parser import HTMLParser
import json
from pathlib import Path
import sys
from urllib.request import urlopen


SOURCE = "https://alitaxky.icu/DuplexAct-Bench/"
DATA = Path(__file__).resolve().parents[1] / "atlas-data.js"
MODELS = {
    "Freeze-Omni": "freeze", "MiniCPM-o 4.5": "mini", "Moshi": "mos",
    "PersonaPlex": "pers", "VITA-1.5": "vita15", "Raon-SpeechChat": "raonChat",
    "DuplexCascade": "duplexCascade", "Nemotron 3 VoiceChat": "nem3Api",
    "Qwen3.5-Omni": "q35", "Grok Voice": "grok", "GPT Realtime 2.1": "rt21",
    "Gemini 2.5 Native Audio": "gem25",
}

# Each pair binds an author's second-row column heading to an Atlas metric.
BCR = {
    "Agent Interruption": [("P", "actAgentP"), ("I", "actAgentI"), ("N", "actAgentN")],
    "User Interruption": [("N", "userN")],
    "Interruption Resistance": [("P", "actResistP"), ("IInt.", "actResistInterpI"),
                                ("ISing.", "actResistSingI"), ("N", "resistN")],
    "Active Silence": [("P", "silentP"), ("I", "silentI")],
    "Proactive Initiation": [("P", "actInitP"), ("N", "initN")],
    "Agent Backchannel": [("P", "actBcP"), ("I", "actBcI"), ("N", "actBcN")],
}
CONTENT = {
    "Agent Interruption": [("C ↑", "actAgentContent"), ("L (s) ↓", "actAgentLatency")],
    "User Interruption": [("C ↑", "actUserContent"), ("L (s) ↓", "actUserLatency")],
    "Interruption Resistance": [("C ↑", "actResistContent"), ("L (s) ↓", "actResistLatency")],
    "Proactive Initiation": [("C ↑", "actInitContent"), ("L (s) ↓", "actInitLatency")],
    "Agent Backchannel": [("C ↑", "actBcContent"), ("BAS ↑", "actBcBas")],
}
TABLES = {
    "Behavioral Correctness Rate": ("act", BCR),
    "Content and timing results": ("act-content-timing", CONTENT),
}


class ResultTables(HTMLParser):
    """Collect text and spans from cells inside section#results."""

    def __init__(self):
        super().__init__()
        self.depth = 0
        self.tables = {}
        self.table = self.row = self.cell = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "section" and (self.depth or attrs.get("id") == "results"):
            self.depth += 1
        elif self.depth and tag == "table":
            name = attrs.get("aria-label", "(unlabelled table)")
            if name in self.tables:
                raise ValueError(f"Duplicate result table: {name}")
            self.table = self.tables[name] = []
        elif self.table is not None and tag == "tr":
            self.row = []
            self.table.append((self.row, "group" in attrs.get("class", "").split()))
        elif self.row is not None and tag in ("td", "th"):
            self.cell = []
            self.row.append((self.cell, int(attrs.get("rowspan", 1)), int(attrs.get("colspan", 1))))

    def handle_data(self, text):
        if self.cell is not None:
            self.cell.append(text)

    def handle_endtag(self, tag):
        if tag in ("th", "td"):
            self.cell = None
        elif tag == "tr":
            self.row = None
        elif tag == "table":
            self.table = None
        elif tag == "section" and self.depth:
            self.depth -= 1


def check_names(where, actual, expected):
    if len(actual) != len(set(actual)):
        raise ValueError(f"{where}: duplicate names in {list(actual)}")
    missing, extra = set(expected) - set(actual), set(actual) - set(expected)
    if missing or extra:
        raise ValueError(f"{where}: missing {sorted(missing)}, unexpected {sorted(extra)}")


def source_rows(table, name, groups, labels):
    rows = [([(" ".join("".join(text).split()), rs, cs) for text, rs, cs in cells], group)
            for cells, group in table]
    columns = [column for pairs in groups.values() for column in pairs]
    headers = [(label, 2, 1) for label in labels] + [(g, 1, len(v)) for g, v in groups.items()]
    subheaders = [(label, 1, 1) for label, _ in columns]
    if len(rows) < 2 or rows[0][0] != headers or rows[1][0] != subheaders:
        raise ValueError(f"{name}: upstream headers or spans changed. Found {rows[:2]}")
    width = len(labels) + len(columns)
    result = {}
    for row, group in rows[2:]:
        if group and len(row) == 1 and row[0][1:] == (1, width):
            continue
        if len(row) != width or any((rs, cs) != (1, 1) for _, rs, cs in row):
            raise ValueError(f"{name}: unexpected result row width or span: {row}")
        model, *cells = [text for text, _, _ in row]
        if model not in MODELS:
            raise ValueError(f"{name}: unregistered upstream system {model!r}")
        if model in result:
            raise ValueError(f"{name}: duplicate source row for {model}")
        languages = cells.pop(0).split("/") if "Lang." in labels else None
        try:
            values = [None if v == "—" else Decimal(v) for v in cells]
        except InvalidOperation as error:
            raise ValueError(f"{name}/{model}: unrecognized numeric cell in {cells}") from error
        result[model] = (languages, values)
    check_names(f"{name} upstream models", result, MODELS)
    return result, [metric for _, metric in columns]


def audit(html, data):
    parser = ResultTables()
    parser.feed(html)
    parser.close()
    check_names("result tables", parser.tables, TABLES)
    languages = {}
    for name, (run_id, groups) in TABLES.items():
        labels = ["System", "Lang."] if run_id == "act" else ["System"]
        source, metric_ids = source_rows(parser.tables[name], name, groups, labels)
        matches = [run for run in data["runs"] if run["id"] == run_id]
        if len(matches) != 1 or matches[0]["family"] != "act":
            raise ValueError(f"Expected exactly one DuplexAct-Bench run {run_id!r}")
        run = matches[0]
        check_names(f"{run_id} Atlas metrics", run["metrics"], metric_ids)
        check_names(f"{run_id} Atlas models", [r["model"] for r in run["rows"]], MODELS.values())
        indexed = {r["model"]: r for r in run["rows"]}
        missing = 0
        for model, (langs, values) in source.items():
            row = indexed[MODELS[model]]
            if langs is not None:
                languages[model] = sorted(langs)
            if sorted(row.get("languages", [])) != languages[model]:
                raise ValueError(f"{run_id}/{model}: expected languages {languages[model]}, got {row.get('languages')}")
            if len(row["values"]) != len(metric_ids):
                raise ValueError(f"{run_id}/{model}: expected {len(metric_ids)} cells, got {len(row['values'])}")
            atlas = dict(zip(run["metrics"], row["values"]))
            for metric, value in zip(metric_ids, values):
                actual = atlas[metric]
                if isinstance(actual, bool) or actual != value:
                    raise ValueError(f"{run_id}/{model}/{metric}: upstream {value}, Atlas {actual}")
            missing += values.count(None)
        print(f"{run_id}: {len(source)} systems × {len(metric_ids)} metrics, {missing} missing cells")


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("html", nargs="?", type=Path, help="saved official project HTML (default: fetch the author site)")
    args = cli.parse_args()
    if args.html:
        html = args.html.read_text(encoding="utf-8")
    else:
        with urlopen(SOURCE, timeout=30) as response:
            html = response.read().decode("utf-8")
    _, sep, payload = DATA.read_text(encoding="utf-8").partition("globalThis.DUPLEX_ATLAS = ")
    if not sep:
        raise ValueError("Could not locate the Atlas data assignment")
    audit(html, json.loads(payload.strip().removesuffix(";"), parse_float=Decimal))


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, KeyError) as error:
        sys.exit(f"DuplexAct-Bench audit failed: {error}")
