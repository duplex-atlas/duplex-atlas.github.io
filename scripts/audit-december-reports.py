"""Check ten original reports against the December 17 speech and component panels.

Use --cache DIR to replay pinned arXiv HTML files. No executable content from
the sources is evaluated. Table labels, row order and missing cells are part
of the contract. Any upstream structural change needs a manual review.
"""
import argparse
from decimal import Decimal
import json
from pathlib import Path
import re
from urllib.request import Request, urlopen

from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1]
PAPERS = {"fishatd": "2612.21921v1", "bridge": "2612.23558v1", "crm": "2612.23753v1",
          "ihbench": "2606.19595v2", "mini": "2612.21664v1", "phone": "2612.21977v1",
          "turn": "2612.23750v1", "gui": "2612.26760v1", "streamrua": "2612.26902v1",
          "sky": "2612.27098v1"}


def fetch(key, cache):
    code = PAPERS[key]
    filename = cache / (code + ".html") if cache else None
    if filename and filename.is_file():
        return filename.read_bytes()
    req = Request("https://arxiv.org/html/" + code, headers={"User-Agent": "Duplex-Atlas/public-table-audit"})
    with urlopen(req, timeout=60) as res:
        body = res.read()
    if filename:
        cache.mkdir(parents=True, exist_ok=True)
        filename.write_bytes(body)
    return body


def figures(body):
    doc = BeautifulSoup(body, "html.parser", from_encoding="utf8")
    for element in doc.select("annotation, .ltx_note"):
        element.decompose()
    return {fig["id"]: [[" ".join(cell.get_text(" ", strip=True).split())
                         for cell in row.select("th,td,span.ltx_td")]
                        for row in fig.select("tr,span.ltx_tr")]
            for fig in doc.select("figure.ltx_table")}


def number(value, scale=1):
    v = value.replace(",", "").removesuffix(" §").removesuffix("%")
    if v in {"–", "—", "-"}:
        return None
    return float(Decimal(v) * scale)


def name(label):
    return re.sub(r" \((?:via | )[^()]+, 2026[a-b]? \)$", "", label)


def fish(fig):
    panels = {}
    for key, tid, rates in (("S5.T4", "fish-atd-fdb15", range(8)),
                            ("S5.T5", "fish-atd-fdb1", [0, 1, 2, 5, 7])):
        rows = fig[key][2:]
        assert len(rows) == 9 and all(len(r) == (9 if key == "S5.T4" else 10) for r in rows)
        assert name(rows[0][0]) == "Fish Audio ATD cascade"
        assert [name(r[0]) for r in rows[-4:]] == [
            "GPT-Realtime 2.1", "Higgs Realtime 1.5", "MOSS-Live-1.1", "Gemini 4 Live"]
        # Four cited comparisons stay in the archive. Only the authors' five
        # original systems are linked to scenario rows.
        panels[tid] = [[name(label), *[number(v, 100 if i in rates else 1) for i, v in enumerate(values)]]
                       for label, *values in rows]
    assert [v for r in fig["S5.T4"][2:] for v in r if "§" in v] == ["0.01 §", "0.85 §"]
    for key, tid, start in (("S4.T1", "fish-atd-serving", 1), ("S5.T2", "fish-atd-events", 2),
                            ("S5.T3", "fish-atd-languages", 2), ("S5.T6", "fish-atd-quiet", 2),
                            ("S5.T7", "fish-atd-lines", 2), ("S5.T8", "fish-atd-noise", 2)):
        panels[tid] = [[name(label), *map(number, values)] for label, *values in fig[key][start:]]
    return panels


def bridge(fig):
    # The first Candor spans both smooth-turn columns. Under Pause Handling
    # the next two single columns are Synthetic, then Candor (Table 10).
    assert fig["A3.T10"][:2] == [
        ["Model", "Smooth Turn Taking", "Pause Handling", "User Interruption", "Backchannel"],
        ["Candor", "Synthetic", "Candor", "Synthetic", "ICC"]]
    assert fig["A3.T10"][2][2:4] == ["TOR ↓", "TOR ↓"]
    f10 = fig["A3.T10"][3:]
    f15 = fig["A3.T11"]
    assert len(f10) == 7 and len(f15) == 25
    assert f10[-1][0] == f15[0][-2] and f10[-2][0] == f15[0][-1]
    assert {r[0] for r in f10} == set(f15[0][2:])
    assert [r[-8].split()[0] for r in f15[1:]] == ["Respond", "Resume", "Uncertain", "Unknown", "Stop", "Response"] * 4
    # Appendix 10 columns and Appendix 11 rows use different orders.
    turns = [[label, *[number(values[i], 100 if i in (0, 2, 3, 4, 7) else 1)
                       for i in [2, 3, 7, 8, 9, 0, 1, 4, 6, 5]]] for label, *values in f10]
    overlaps = [[label, *[number(r[-7 + col], 100 if i % 6 < 4 else 1)
                         for i, r in enumerate(f15[1:])]] for col, label in enumerate(f15[0][2:])]
    by_model = {row[0]: row[1:5] for row in overlaps}
    judges = []
    for row in fig["A2.T9"][2:]:
        if len(row) == 6:
            judge = row[0]
        model = row[-5].replace(" †", "").replace(" ‡", "")
        assert model in by_model
        judges.append([model, judge, *map(number, row[-4:])])
    semantics = [r for r in fig["S5.T1"][3:] if len(r) == 10]
    assert len(semantics) == len(turns)
    primary = [[r[0], *r[2:]] for r in judges if r[1] == "Qwen3-14B"]
    assert len(primary) == 7
    for i, row in enumerate(semantics):
        label = f15[0][2:][i]
        assert [label, *map(number, row[2:6])] in primary
        assert number(row[7], 100) == by_model[label][0]
    return {"bridge-duplex-fdb1": turns, "bridge-duplex-fdb15": overlaps,
            "bridge-duplex-dialogue": primary, "bridge-duplex-judges": judges}


def crm(fig):
    qualify = lambda key, n: [r for r in fig[key][1:] if len(r) == n]
    task, clocks = qualify("S5.T3", 7), qualify("S5.T4", 6)
    assert len(task) == len(clocks) == 11
    assert [r[0] for r in task] == [r[0] for r in clocks]
    rows = [[label, *map(number, values), *map(number, time[1:])]
            for (label, *values), time in zip(task, clocks)]
    return {"crm-voice-results": rows, "crm-voice-settings": qualify("S4.T2", 4),
            "crm-voice-judges": qualify("A1.T5", 4)}


def cell(value):
    if value in {"–", "—", "-", ""}:
        return None
    if re.fullmatch(r"[-+]?(?:\d{1,3}(?:,\d{3})+|\d*)\.?\d+%?", value):
        return number(value)
    return value


def plain(rows):
    return [[cell(x) for x in row] for row in rows]


def labeled(rows, width):
    # arXiv HTML uses rowspans for task names, models and intervention types.
    result = []
    label = None
    for row in rows:
        if len(row) == width:
            label = row[0]
        elif len(row) == width - 1 and label is not None:
            row = [label, *row]
        assert len(row) == width, row
        result.append(row)
    return plain(result)


def ihbench(fig):
    summary, types = fig["S5.T1"][1:], fig["A6.T3"][1:]
    assert len(summary) == len(types) == 27
    assert all(len(r) == 3 for r in summary) and all(len(r) == 7 for r in types)
    return {"ihbench-summary": summary, "ihbench-recovery": types,
            "ihbench-audio": fig["A7.T4"][1:], "ihbench-raters": plain(fig["A3.T2"][2:]),
            "ihbench-mix": plain(fig["A1.T1"][1:])}


def fish_mini(fig):
    comparison = [[r[0], *map(number, r[1:4]), *map(number, r[4].split(" / ")),
                   number(r[5]), number(r[6]), number(r[7].replace(" †", ""))]
                  for r in fig["S4.T3"][1:]]
    spoken = []
    for row in fig["S4.T4"][1:]:
        if len(row) == 1:
            continue
        label = re.sub(r" \( Kimi Team et al., 2025 \)$", "", row[0])
        spoken.append([label, *[cell(v.removesuffix(" ∗").removesuffix(" s")) for v in row[1:5]]])
    return {"fish-mini-aa": comparison, "fish-mini-audio": spoken,
            "fish-mini-challenge": plain([r[:3] for r in fig["S4.T5"][1:]]),
            "fish-mini-judges": plain(fig["A3.T8"][1:3]),
            "fish-mini-rubrics": [[k, number(v)] for k, v in zip(*fig["A3.T8"][3:5])]}


def phone(fig):
    rows = fig["S8.T9"]
    assert [r[0] for r in rows[3:]] == ["SPEAK-unit p95", "Units above 1 s",
                                        "First-waveform median", "First-waveform p95"]
    assert rows[4][1] == "None observed"
    clocks = [number(rows[i][1].removesuffix(" ms"), Decimal("0.001")) for i in [3, 5, 6]]
    return {"mini-phone-e2e": [["MiniCPM-o 4.5", rows[1][1], rows[2][1], *clocks, 0]],
            "mini-phone-modules": [[r[0], r[1], number(r[2], Decimal("0.001")), r[3].split("/")[1]]
                                   for r in fig["S8.T10"][1:]],
            "mini-phone-vision": plain(fig["S8.T11"][1:])}


def realtimeturn(fig):
    predictors = fig["S4.T1"][2:]
    assert len(predictors) == 4
    for i in (1, 3):
        assert not predictors[i][0]
        predictors[i][0] = predictors[i-1][0]
    return {"realtimeturn-prediction": plain(predictors), "realtimeturn-policy": plain(fig["S4.T2"][1:]),
            "realtimeturn-listeners": plain(fig["S4.T3"][1:]), "realtimeturn-dev": plain(fig["A1.T5"][1:]),
            "realtimeturn-cpu": [[r[0], number(r[1]), *[number(x, Decimal("0.001")) for x in r[2:6]],
                                  number(r[6])] for r in fig["S4.T4"][1:]]}


def duplexgui(fig):
    result = {}
    for index in range(1, 23):
        key = ("S4" if index < 4 else "S5" if index < 6 else "A1" if index == 6
               else "A4" if index < 21 else "A5") + ".T" + str(index)
        rows = fig[key][{1: 3, 2: 2, 3: 2, 5: 2, 7: 2, 10: 2, 14: 2, 16: 2}.get(index, 1):]
        if index == 1:
            converted = plain([[re.sub(r" \[ \d+ \]$", "", r[0]), *r[1:]] for r in rows if len(r) == 12])
            assert len(converted) == 8
        elif index == 6:
            converted = plain([r for r in rows if len(r) == 5])
        elif index in (7, 8, 10):
            blocks = []
            for row in rows:
                if len(row) == 1:
                    platform = row[0]
                    assert platform in {"Web", "Mobile", "Desktop"}
                else:
                    blocks.append([row[0], platform, *row[1:]])
            converted = plain(blocks)
        elif index in (9, 12, 14, 15):
            converted = labeled(rows, {9: 5, 12: 6, 14: 11, 15: 5}[index])
        else:
            converted = plain(rows)
        result["duplexgui-" + str(index)] = converted
    return result


def streamrua(fig):
    first_motion = []
    for row in labeled(fig["S4.T3"][1:], 8):
        action, ack = None, None
        if row[-1] is not None:
            action, ack = re.fullmatch(r"([\d.]+) \[([\d.]+)\]", row[-1]).groups()
            action, ack = number(action), number(ack, Decimal("0.001"))
        first_motion.append([*row[:3], row[3] / 1000, *row[4:-1], action, ack])
    return {"streamrua-override": first_motion,
            "streamrua-streaming": [[*r[:2], *[number(v, Decimal("0.001")) for v in r[2:6]], *r[6:]]
                                    for r in fig["S4.T2"][1:]]}


def skydive(fig):
    serving = fig["S4.T3"][-3:]
    timing = []
    for row in serving:
        times = [None, None] if row[3] == "–" else [
            number(v, Decimal("0.001")) for v in row[3].removesuffix(" ms").split(" / ")]
        timing.append([row[0], row[1], row[2], *times, *map(cell, row[4:])])
    tools = fig["S8.T11"][8:14]
    assert tools[-1][0] == "Whole-Task Pass Rate"
    return {"skydive-service": timing, "skydive-fdb3": plain(tools),
            "skydive-emotion": plain(fig["S8.T10"][23:30]),
            "skydive-asr": plain(fig["S8.T10"][2:15]), "skydive-tts": plain(fig["S8.T11"][-5:])}


PARSERS = {"fishatd": fish, "bridge": bridge, "crm": crm, "mini": fish_mini, "phone": phone,
           "turn": realtimeturn, "gui": duplexgui, "ihbench": ihbench, "streamrua": streamrua, "sky": skydive}


def parse(key, body):
    if key == "bridge":
        table = BeautifulSoup(body, "html.parser", from_encoding="utf8").find(id="A3.T10")
        assert table is not None
        for tr, expected in zip(table.select("tr,span.ltx_tr")[:2], ([1, 2, 2, 3, 3], [2, 1, 1, 3, 3]), strict=True):
            spans = []
            for cell in tr.select("th,td,span.ltx_td"):
                span = next((c.removeprefix("ltx_colspan_") for c in cell.get("class", []) if c.startswith("ltx_colspan_")), "1")
                spans.append(int(cell.get("colspan", span)))
            assert spans == expected, "Reconcile Bridge-Duplex Table 10 column spans before parsing"
    return PARSERS[key](figures(body))


def check(tables, runs, panels):
    for tid, expected in panels.items():
        table = tables[tid]
        assert table["rows"] == expected, f"{tid} changed. Check labels, denominators, units and cells."
        by_label = {r[0]: r for r in expected}
        headers = [c[0] for c in table["columns"]]
        for run in runs:
            if run.get("publishedTable") != tid:
                continue
            assert len(by_label) == len(expected)
            cols = [headers.index(run["sourceTableScores"][k]) for k in run["metrics"]]
            labels = [row["sourceTableName"] for row in run["rows"]]
            assert len(labels) == len(set(labels))
            if tid.startswith("fish-atd-fdb"):
                assert labels == [expected[0][0], *[r[0] for r in expected[-4:]]]
            for row in run["rows"]:
                original = by_label[row["sourceTableName"]]
                assert row["values"] == [original[i] for i in cols], (run["id"], row["model"])


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--cache", type=Path, help="Cache pinned arXiv HTML under <id>v<version>.html")
    args = ap.parse_args()
    if args.cache and args.cache.resolve().is_relative_to(ROOT):
        raise ValueError("Put the cache outside the public repository")
    data = (ROOT / "atlas-data.js").read_text(encoding="utf8")
    atlas = json.loads(data.split("globalThis.DUPLEX_ATLAS = ", 1)[1].strip().removesuffix(";"))
    tables = {t["id"]: t for t in atlas["publishedTables"]}
    for key, code in PAPERS.items():
        panels = parse(key, fetch(key, args.cache))
        check(tables, atlas["runs"], panels)
        print(code, len(panels), "tables,", sum(map(len, panels.values())), "rows verified")


if __name__ == "__main__":
    main()
