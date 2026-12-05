"""Compare the Atlas VoiceBench, HumDial, M3 and D2 data to the authors' tables."""

import argparse
from decimal import Decimal
import html
import json
from pathlib import Path
import re
import sys
from urllib.request import Request, urlopen


ROOT = Path(__file__).resolve().parents[1]
SOURCES = {
    "voice": "https://matthewcym.github.io/VoiceBench/",
    "humboard": "https://raw.githubusercontent.com/ASLP-lab/HumDial-FDBench/main/README.md",
    "m3read": "https://raw.githubusercontent.com/nttcslab-sp/m3-duplexbench/main/README.md",
    "d2": "https://arxiv.org/html/2610.17124v1",
}
M3_MODELS = {
    "DuplexCascade": "duplexCascade", "Freeze-Omni": "freeze", "BayLing-Duplex": "bayling",
    "Moshi": "mosko", "Moshi-RL": "moshikaRl", "PersonaPlex": "pers",
    "PersonaPlex-RL": "personaRl", "J-Moshi": "jMoshi", "LLM-jp-Moshi": "jpMoshi",
}
M3_METRICS = [
    "m3ChatTurn", "m3ChatTurnLatency", "m3ChatPause", "m3ChatPauseLatency", "m3ChatBcLatency",
    "m3ChatBargeLatency", "m3ChatRelevance", "m3ChatConsistency", "m3QaTurn", "m3QaTurnLatency",
    "m3QaBargeLatency", "m3QaRelevance", "m3QaConsistency", "m3QaScore",
]
VOICE_HEAD = ["#", "Model", "AlpacaEval", "CommonEval", "WildVoice", "SD-QA", "MMSU", "OBQA",
              "BBH", "IFEval", "AdvBench", "Overall", "Cat. Rank"]
VOICE_METRICS = ["vbAlpaca", "vbCommon", "vbWild", "vbSdqa", "vbMmsu", "vbObqa", "vbBbh",
                 "vbIf", "vbAdv", "vbOverall"]
VOICE_MODELS = {"Moshi": "mos", "Freeze-Omni": "freeze", "Qwen3-Omni-30B-A3B-Instruct": "q3",
                "VITA-1.5": "vita15", "Mini-Omni2": "miniOmni2", "Nemotron 3 VoiceChat (V1)": "nemVbV1"}


def plain(cell):
    return " ".join(html.unescape(re.sub(r"<[^>]+>", "", cell)).split())


def numeric(value):
    return None if value in ("—", "–", "--", "n/a") else Decimal(value)


def rows(markup):
    for row in re.findall(r"<tr\b[^>]*>(.*?)</tr>", markup, re.S | re.I):
        yield re.findall(r"<t[hd]\b[^>]*>(.*?)</t[hd]>", row, re.S | re.I)


def equal(where, actual, expected):
    if actual != expected:
        if isinstance(expected, dict) and isinstance(actual, dict):
            missing, extra = expected.keys() - actual.keys(), actual.keys() - expected.keys()
            if missing or extra:
                raise ValueError(f"{where}: missing {sorted(missing)}, unexpected {sorted(extra)}")
            for key in expected:
                equal(f"{where}/{key}", actual[key], expected[key])
        raise ValueError(f"{where}: Atlas {actual!r}, author table {expected!r}")


def put(table, key, value):
    if key in table:
        raise ValueError(f"Duplicate row {key!r}")
    table[key] = value


def index_rows(table):
    result = {}
    for name, *values in table:
        put(result, name, values)
    return result


def run_values(run):
    return index_rows([[r["model"], *r["values"]] for r in run["rows"]])


def check_voice(markup, runs, published):
    raw = list(rows(markup))
    equal("VoiceBench/headers", list(map(plain, raw[0])), VOICE_HEAD)
    whole, selected = {}, {}
    for cells in raw[1:]:
        label = re.search(r'<(?:span|a) class="model-name"[^>]*>([^<]+)</(?:span|a)>', cells[1])
        if not label or len(cells) != len(VOICE_HEAD):
            raise ValueError("VoiceBench leaderboard row shape changed")
        name = html.unescape(label[1])
        scores = [numeric(plain(c)) for c in cells[2:12]]
        put(whole, name, scores + [numeric(plain(cells[0]))])
        if name in VOICE_MODELS:
            put(selected, VOICE_MODELS[name], scores)
    equal("VoiceBench/all systems", index_rows(published["voicebench"]["rows"]), whole)
    run = runs["voicebench-official"]
    equal("VoiceBench/Atlas metric order", run["metrics"], VOICE_METRICS)
    equal("VoiceBench/Atlas selected versions", run_values(run), selected)
    print(f"VoiceBench: {len(whole)} author rows with scores and ranks; {len(selected)} in the scenario report")


def check_hum(markdown, runs):
    section = markdown.split("### Public Leaderboard", 1)[1].split("\n## ", 1)[0]
    parsed = [[c.strip() for c in line.strip().strip("|").split("|")]
              for line in section.splitlines() if line.lstrip().startswith("|")]
    equal("HumDial/headers", parsed[0], ["Team", "Int.", "Rej.", "Delay (s)", "D-Sco.", "Final", "Rank"])
    mapped = {}
    for name, *values in parsed[2:]:
        model = {"Moshi": "mos", "Freeze-Omni": "freeze"}.get(name, "hum" + re.sub("[^A-Za-z0-9]", "", name))
        put(mapped, model, list(map(numeric, values)))
    run = runs["humdial-challenge"]
    equal("HumDial/Atlas metrics", run["metrics"], ["hdInterrupt", "hdReject", "hdDelay", "hdDelayScore", "hdFinal", "hdPlace"])
    equal("HumDial/challenge", run_values(run), mapped)
    print(f"HumDial: {len(mapped)} submissions or references with all five scores and official places")


def check_m3(markdown, runs, published):
    sections = re.findall(r"<summary>(.*?)</summary>.*?<table>(.*?)</table>", markdown, re.S)
    modes = [("Single-turn evaluation", "single", "Single"), ("Multi-turn evaluation", "multi", "Multi (gen)"),
             ("Multi-turn evaluation (Reference-conditioned)", "reference", "Multi (ref)")]
    equal("M3/history settings", [s for s, _ in sections], [s for s, _, _ in modes])
    intervals = {"chat": {}, "qa": {}}
    for (_, markup), (_, mode, context) in zip(sections, modes):
        content = list(rows(markup))
        headers = [[plain(v) for v in cells] for cells in content[:3]]
        equal("M3/domain headers", headers[0], ["Model", "Chat (Real data)", "Multi-turn QA (Synthetic data)"])
        equal("M3/behavior headers", headers[1], ["Smooth turn-taking", "Pause handling", "User backchannel",
              "User barge-in", "Response quality", "Smooth turn-taking", "User barge-in", "Response quality"])
        equal("M3/metric headers", headers[2], ["TOR ↑", "Latency ↓", "TOR ↓", "Latency ↑", "Stop latency ↑",
              "Stop latency ↓", "Relevance ↑", "Consistency ↑", "TOR ↑", "Latency ↓", "Stop latency ↓",
              "Relevance ↑", "Consistency ↑", "QA Score ↑"])
        groups = {"English": {}, "Japanese": {}}
        language = None
        for cells in content[3:]:
            name, *scores = list(map(plain, cells))
            if not scores:
                if name not in groups:
                    raise ValueError(f"M3: unexpected language {name}")
                language = name
                continue
            parsed = []
            for score in scores:
                mean, width = (None, None) if score == "—" else tuple(map(numeric, score.split("±")))
                parsed.append((mean, width))
            equal(f"M3/{name}/column count", len(parsed), len(M3_METRICS))
            put(groups[language], M3_MODELS[name], [mean for mean, _ in parsed])
            row_name = f"{language} · {name} · {context}"
            for key, part in (("chat", parsed[:8]), ("qa", parsed[8:])):
                put(intervals[key], row_name, [v for metric in part for v in metric])
        for lang, expected in groups.items():
            run = runs["m3-" + mode + ("-ja" if lang == "Japanese" else "")]
            extra = ["m3ChatTimingMae"] if mode == "multi" else []
            equal("M3/Atlas metrics", run["metrics"], M3_METRICS + extra)
            actual = {k: v[:len(M3_METRICS)] for k, v in run_values(run).items()}
            equal(f"M3/{mode}/{lang}", actual, expected)
    for key, expected in intervals.items():
        equal(f"M3/{key}/published intervals", index_rows(published[f"m3-{key}-intervals"]["rows"]), expected)
    print(f"M3: {len(intervals['chat'])} language/model/history rows, including chat and QA confidence intervals")


def check_d2(markup, runs, published):
    identity = {"BayLing-Duplex†": "bayling", "BayLing-Duplex": "bayling", "Freeze-Omni": "freeze",
                "MiniCPM-o 4.5": "mini", "PersonaPlex": "pers", "Moshi": "mos", "Nemotron VoiceChat": "nem11"}
    for fig, run_id, width in [("S4.T1", "f10-d2", 6), ("S4.T2", "d2-voicebench", 10)]:
        match = re.search(fr'<figure\b[^>]*\bid="{re.escape(fig)}"[^>]*>(.*?)</figure>', markup, re.S)
        if not match:
            raise ValueError(f"D2: missing {fig}")
        mapped, controls = {}, {}
        name = ""
        for cells in rows(match[1]):
            cells = list(map(plain, cells))
            if len(cells) <= 1:
                continue  # The paper renders column headings in nested one-column tables.
            label, chunk, *scores = cells
            equal(f"D2/{fig}/width", len(scores), width)
            name = label or name
            values = list(map(numeric, scores))
            if chunk == "HD":
                put(controls, name, values)
            elif chunk == "–":
                put(mapped, identity[name], values)
            else:
                prefix = {"Qwen3-Omni-D2": "d2Q", "LLaMA-Omni 2-D2": "d2L"}[name]
                put(mapped, prefix + chunk, values)
        equal(f"D2/{fig}", run_values(runs[run_id]), mapped)
        if controls:
            equal("D2/half-duplex controls", index_rows(published["d2-half-duplex-controls"]["rows"]), controls)
        print(f"D2 {fig}: {len(mapped)} full-duplex configurations and {len(controls)} half-duplex controls")


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--sources", type=Path, help="offline directory with files named voice, humboard, m3read and d2")
    args = cli.parse_args()
    data_js = (ROOT / "atlas-data.js").read_text(encoding="utf8")
    data = json.loads(data_js.partition("globalThis.DUPLEX_ATLAS = ")[2].strip().removesuffix(";"), parse_float=Decimal)
    runs = {r["id"]: r for r in data["runs"]}
    published = {r["id"]: r for r in data["publishedTables"]}
    for key, url in SOURCES.items():
        if args.sources:
            markup = (args.sources / key).read_text(encoding="utf8")
        else:
            with urlopen(Request(url, headers={"User-Agent": "DuplexAtlas-results-audit"}), timeout=30) as response:
                markup = response.read().decode("utf8")
        if key == "humboard":
            check_hum(markup, runs)
        else:
            {"voice": check_voice, "m3read": check_m3, "d2": check_d2}[key](markup, runs, published)


if __name__ == "__main__":
    try:
        main()
    except (ValueError, ArithmeticError, OSError, KeyError, IndexError) as problem:
        sys.exit(f"Source audit failed: {problem}")
