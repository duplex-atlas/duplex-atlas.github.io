"""Replay the public primary tables for the December 26 evidence update.

Use --cache DIR --fetch once, then --cache DIR offline. Keep the cache outside
the project. Requires Python 3.10+ and lxml. No audio files are downloaded.
"""
import argparse
import json
import re
import time
from pathlib import Path
from urllib.request import Request, urlopen
from lxml import html

ROOT = Path(__file__).resolve().parents[1]
PAPERS = {"shen": "2610.11299v1", "xing": "2612.14389v2", "nsv": "2609.33899v1",
          "libri": "2611.06496v1", "hall": "2612.08536v1"}
MODELS = {
    "gpt-realtime-2.1": ("rt21", "gpt-realtime-2.1"),
    "gemini-3.8-live": ("gem38", "gemini-3.8-live"),
    "gpt-live": ("gptlive", "gpt-live-1"),
    "qwen-audio-3.0": ("qwen30PlusMoss", "qwen-audio-3.0-realtime-plus"),
    "grok-voice-think-fast-2.0": ("grokThink2", "grok-voice-think-fast-2.0")
}
VOICES = {"rt21": "cedar", "gem38": "Puck", "gptlive": "cedar",
          "qwen30PlusMoss": "longanqian", "grokThink2": "ara"}
CONFIG = "ChenzwNina/nsv-construction/f5ae07067659e654e66612ce8b66c1e7e73858d0/model_testing/config.py"


def text(node):
    return " ".join(node.text_content().split())


def cells(tree, anchor):
    return [[text(c) for c in row.xpath("./th|./td")]
            for row in tree.get_element_by_id(anchor).xpath(".//tr")]


def get_sources(cache, download=False):
    cache = cache.resolve()
    if cache.is_relative_to(ROOT):
        raise ValueError("Use an external source cache")
    cache.mkdir(parents=True, exist_ok=True)
    urls = {k: "https://arxiv.org/html/" + s for k, s in PAPERS.items()}
    urls["config"] = "https://raw.githubusercontent.com/" + CONFIG
    if download:
        for k, url in urls.items():
            if k != "shen":
                time.sleep(3.1)
            req = Request(url, headers={"User-Agent": "DuplexAtlas-source-review/1.0"})
            with urlopen(req, timeout=50) as response:
                data = response.read(16_000_001)
            assert 100 < len(data) <= 16_000_000
            (cache / k).write_bytes(data)
    config = (cache / "config").read_text(encoding="utf8")
    return {key: html.fromstring((cache / key).read_text(encoding="utf8")) for key in PAPERS}, config


def parsed(p):
    out = {}
    for num, name in [(15, "xing-easyturn"), (16, "xing-dialects")]:
        table = cells(p["xing"], f"S7.T{num}")
        assert "complete" in str(table[1]) if num == 15 else "media" in str(table[1])
        out[name] = [[a.replace(" (Yan et al., 2026)", ""),
                      *[None if x in ("-", "–", "—") else float(x) for x in v]]
                     for a, *v in table[2:]]
    assert "smart_turn_v2" in out["xing-dialects"][2][0]
    for n, name in enumerate(["nsv-emotion", "nsv-sounds", "nsv-labels", "nsv-writers"], 1):
        raw = cells(p["nsv"], f"S5.T{n}")
        out[name] = [r[:-1] if not r[-1] else r for r in raw[1:]]
    assert [r[0] for r in out["nsv-emotion"]] == list(MODELS)
    for i, row in enumerate(out["nsv-emotion"]):
        for j, value in enumerate(row[1:]):
            count, size, pct = map(int, re.findall(r"\d+", value))
            assert size == (22 if j == 3 else 44) and abs(100*count/size-pct) <= .5
        parts = [tuple(map(int, x[4+i].split("/"))) for x in out["nsv-sounds"]]
        assert tuple(map(sum, zip(*parts))) == tuple(map(int, row[1].split(" ")[0].split("/")))
    s = text(p["libri"].get_element_by_id("S4.SS1")).lower()
    assert all("qwen-audio-3.0-realtime-"+v in s for v in ["plus", "flash"])
    for n, name in enumerate(["lexical-detect", "lexical-count", "semantic-detect", "semantic-count", "sampling"], 2):
        rows = []
        for row in cells(p["libri"], f"S4.T{n}")[1:]:
            if len(row) == (4 if n == 6 else 5):
                row.insert(0, rows[-1][0])
            if n == 6:
                rows.append([*row[:2], *map(float, row[2:])])
                continue
            model = re.sub(r"\((\d+) ms\)", lambda m: f"({int(m[1])/1000:g} s)", row[0])
            values = [float(x) for pair in row[2:] for x in pair.split("/")]
            assert len(values) == 8 and all(0 <= v <= 1 for v in values[:6]) and min(values[6:]) >= 0
            rows.append([model, None if row[1] == "–" else row[1], *values])
        out["libri-"+name] = rows
    return out


def check(d, p, config):
    refs = {t["id"]: t for t in d["publishedTables"]}
    runs = {r["id"]: r for r in d["runs"]}
    panels = parsed(p)
    for name, rows in panels.items():
        table = refs[name]
        assert rows == table["rows"], name
        assert all(len(row) == len(table["columns"]) for row in rows), name
        assert PAPERS[name.split("-")[0]] in table["url"]
    assert "Alibaba Token Foundry" in text(p["hall"].xpath("//article")[0])[:1500]
    assert "Qwen-Audio-3.1-Realtime-Plus" in text(p["hall"].get_element_by_id("S4.SS1"))
    nsv = runs["nsv-shift"]
    assert nsv["metrics"] == ["nsvPolarity", "nsvEmotion"] and len(nsv["rows"]) == len(MODELS)
    for item in nsv["rows"]:
        name = item["sourceTableName"]
        mid, endpoint = MODELS[name]
        assert item["model"] == mid and item["inferenceConfig"]["endpoint"] == endpoint
        assert f'"model_id": "{endpoint}"' in config
        assert VOICES[mid] in config and VOICES[mid] in item["setup"]
        row = next(r for r in panels["nsv-emotion"] if r[0] == name)
        assert item["values"] == [int(re.search(r"\((\d+)%", c)[1]) for c in row[2:4]]
    assert "Qwen-Realtime denotes Qwen-Audio-3.0-Realtime" in text(p["shen"])
    rows = cells(p["shen"], "S5.T5")
    assert "Candor" in str(rows[:3]) and "Turn" in str(rows[:3])
    source = [r for r in rows if len(r) == 8 and r[1] in ("✗", "✓")]
    local = refs["shen-timing-systems"]["rows"]
    assert len(source) == len(local) == 12
    indexed = {}
    for run in runs.values():
        if run.get("publishedTable") != "shen-timing-systems":
            continue
        assert run["metrics"] == ["pauseSynTOR", "pauseCandorTOR", "smoothTOR", "f10IntrTor", "vbObqa", "vbMmsu"]
        for a in run["rows"]:
            assert a["setup"] not in indexed
            indexed[a["setup"]] = a
            tool_id = run["id"].replace("-timing", "")
            cfg = next(x for x in d["boardConfigurations"] if x["modelId"] == a["model"] and run["id"] in x["runIds"])
            assert tool_id in cfg["runIds"]
            assert any(b["model"] == a["model"] and b["setup"] == a["setup"] for b in runs[tool_id]["rows"])
    assert len(indexed) == 12
    for src, dest in zip(source, local):
        assert src[1] == dest[1] and list(map(float, src[2:])) == dest[2:]
        assert src[0].rstrip("∗†") == dest[0].split(" · ")[0]
        if src[0].endswith(("∗", "†")):
            assert dest[0].endswith("VoiceChat-11B" if src[0].endswith("∗") else "Qwen-Audio-3.0-Realtime")
        assert indexed[dest[0]]["values"] == [*[round(v*100, 6) for v in dest[4:]], *dest[2:4]]
    print(f"Matched {len(panels)} new tables, {sum(map(len, panels.values()))} rows, "
          "five NSV settings and all 12 Shen system conditions.")


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("--cache", required=True, type=Path)
    cli.add_argument("--fetch", action="store_true")
    args = cli.parse_args()
    raw = (ROOT / "atlas-data.js").read_text(encoding="utf8")
    check(json.loads(raw[raw.index("{"):].rstrip().removesuffix(";")), *get_sources(args.cache, args.fetch))
