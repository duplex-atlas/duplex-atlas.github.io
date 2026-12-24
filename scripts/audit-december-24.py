"""Rebuild December 24 public tables from their original sources.

Run with --cache DIR --fetch, then repeat without --fetch for offline review.
Requires Beautiful Soup. No source-provided program is executed.
"""
import argparse
import hashlib
import json
import math
import re
import runpy
import time
from pathlib import Path
from urllib.request import Request, urlopen

from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1]
FISH = "https://raw.githubusercontent.com/fishaudio/fish-realtime/"
CK = "https://raw.githubusercontent.com/cekura-ai/cekura-bench/43f9764c557f53f2dd0edd45571d3e89ba3e417a/"
EQ_AGENTS = ("gemini-live-1", "gemini-live-duplex-1", "gpt-live-1.2", "muse-realtime-voice-1.0", "nova-2.5-sonic")
PAPERS = (
    "2612.32383v1", "2612.27098v2", "2612.39541v1", "2612.32416v2", "2612.31981v1",
    "2612.35768v1", "2612.37717v1", "2612.36528v1", "2612.36128v1", "2609.05592v2",
    "2612.26760v2", "2612.26902v2", "2612.33213v1", "2612.36607v1",
)
EOT = "https://raw.githubusercontent.com/livekit/eot-bench/a6b310a2410524cedfd84b7e1fa39757ba822865/"
LANGUAGES = "ar de en es fr hi id it ja ko nl pt tr zh".split()
D2 = ("https://raw.githubusercontent.com/penguinfish1688/6.4610-group-project/"
      "c0a85dc6abad76b2923a6784d3dac850765b2fce/docs/")
LIVEACT = "https://huggingface.co/ICTNLP/LiveAct/raw/003281c607aba9d0ab50695325235224affd4f21/"
SOURCES = {
    "LiveAct.md": ("https://raw.githubusercontent.com/ictnlp/LiveAct/"
                   "00539beac8329c0109e71085fb5af40574967bf9106a3f05d418a08e60946771/README.md"),
    "adapter.json": LIVEACT + "lora_adapter/adapter_config.json",
    "la-hf.md": LIVEACT + "README.md",
    "d2-test-results-summary.md": D2 + "test-results-summary.md",
    "d2-hf.md": ("https://huggingface.co/penguinfish1688/D2-Omni-mix-v2-step3000/"
                 "raw/db57dabeab82893540dd7fda24051be58de9715a/README.md"),
    "d2-mixv2-backchannel-scores.txt": D2 + "figures/data/fdb/mixv2-backchannel-scores.txt",
    **{"d2-" + k + suffix: D2 + "figures/data/fdb/" + k + suffix
       for k in ("based2", "step9000", "mixv2") for suffix in ("-scores.json", "-scores-per-clip.jsonl")},
    **{name: "https://arxiv.org/html/" + name for name in PAPERS},
    "fish-first": FISH + "a894a85635646e7395b57068f51c8a19f613d552/evals/duplex_interaction/RESULTS.md",
    "fish-fixed": FISH + "1fc6fb57a3d67ac55423e769ca99df3e19705880/evals/duplex_interaction/RESULTS.md",
    "ck-turn.json": CK + "ck-turn/results/2026-12-22/results.json",
    "ck-turn.md": CK + "ck-turn/results/2026-12-22/README.md",
    "ck-eq-base.json": CK + "ck-eq/results/2026-12-10/results.json",
    "ck-eq-report.json": CK + "ck-eq/results/2026-12-24/results.json",
    "ck-eq-published": CK + "ck-eq/results/2026-12-24/README.md",
    "ck-red-report.json": CK + "ck-red/results/voice-2026-11-27/results.json",
    "ck-red-published": CK + "ck-red/results/voice-2026-11-27/README.md",
    "ck-task.json": CK + "ck-task/config/human-bench.json",
    **{k + ".json": CK + "ck-eq/agent-configurations/" + k + ".json" for k in EQ_AGENTS},
    "anchor-v1": "https://arxiv.org/html/2609.05592v1",
    "AnchorBench.md": "https://raw.githubusercontent.com/xiaotongliu2001/AnchorBench/f12d16fd5e83969922c75206d366472d9e382afd/README.md",
    "eot-public": EOT + "README.md",
    **{f"eot-{k}.md": EOT + f"output/livekit__eot-bench-data__validation__min_silence_100ms/{k}/comparison/report.md"
       for k in LANGUAGES},
    "eot-language_comparison.md": EOT + "output/livekit__eot-bench-data__validation__min_silence_100ms/language_comparison/report.md",
    "duplexturn.md": "https://raw.githubusercontent.com/rittim/DuplexTurn/9ff713ae163a5e67c7e91ebb20fd3e1c6875c8e4/MODEL_CARD.md",
    "sky-docs": "https://raw.githubusercontent.com/Skywalker-yqz/SkydiveDuo/ee133ae16fff157a0892ad4cf00c188271f1fb42/README.md",
}


def fetch(cache):
    cache.mkdir(parents=True, exist_ok=True)
    for name, url in SOURCES.items():
        for trial in range(3):
            try:
                req = Request(url, headers={"User-Agent": "DuplexAtlas-source-review/1.0 (+https://duplex-atlas.github.io/)"})
                with urlopen(req, timeout=45) as stream:
                    raw = stream.read(18_000_001)
                if not 100 < len(raw) <= 18_000_000:
                    raise ValueError(name + ": review source size")
                (cache / name).write_bytes(raw)
                break
            except OSError:
                if trial == 2:
                    raise
                time.sleep(2 + 2 * trial)


def number(cell):
    text = cell.replace("−", "-").replace(" ", "").replace(",", "").removesuffix("%").removesuffix("s")
    return None if text in ("", "-", "–", "—", "N/A", "n/a") else float(text)


def figures(cache, ident):
    path, = [f for f in PAPERS if "." + str(ident) + "v" in f]
    tree = BeautifulSoup((cache / path).read_text("utf8"), "html.parser")
    for mathml in tree.select("math"):
        label = mathml.select_one("semantics > :not(annotation)")
        mathml.replace_with("".join(label.stripped_strings) if label else mathml.get("alttext", ""))
    for note in tree.select(".ltx_note, .ltx_tag_note"):
        note.decompose()
    return {table["id"]: [[re.sub(r"\s+", " ", " ".join(c.stripped_strings)).strip()
                           for c in tr.select("th,td,span.ltx_td")] for tr in table.select("tr,span.ltx_tr")]
            for table in tree.select("figure.ltx_table")}


def markdown(body):
    return [[s.strip() for s in line.split("|")[1:-1]]
            for line in body.splitlines() if line.startswith("| ")]


def fish(cache):
    def parse(text):
        result = {}
        for group in ("A", "B"):
            for n in range(1, 4):
                block = text.split(f"### Table {group}{n}.", 1)[1].split("###", 1)[0]
                rows = []
                for raw in markdown(block)[1:]:
                    if not raw[1]:
                        continue
                    name = raw[0].replace("*", "").replace("ᴼ", "").replace("ᶜ", "")
                    values = list(map(number, raw[1:-1]))
                    if n == 3:
                        values[-1] /= 1000
                    else:
                        for i in ([0, 1, 2, 5, 7] if n == 1 else range(8)):
                            values[i] = round(values[i] * 100, 6)
                    rows.append([name, *values])
                assert len(rows) == (4 if group == "B" else 2 if n == 3 else 11)
                result["fish-" + group.lower() + str(n)] = rows
        return result

    latest = (cache / "fish-fixed").read_text("utf8")
    earlier = parse((cache / "fish-first").read_text("utf8"))
    current = parse(latest)
    assert "184 FDB sessions (of 1,723)" in latest and "99 of 100 judged" in latest
    changed = [(k, a[0]) for k in current for a, b in zip(current[k], earlier[k], strict=True) if a != b]
    assert changed == [("fish-b1", "Higgs Realtime 1.5"), ("fish-b2", "Higgs Realtime 1.5")]
    return current


def reports(cache):
    # Both releases use the same rater and moment hierarchy and aggregate CK-Red schema.
    replay = runpy.run_path(str(ROOT / "scripts/audit-december-21.py"))
    rows = replay["ck_eq"](cache, "2026-12-24")["cekura-eq-components"]
    original = json.loads((cache / "ck-eq-base.json").read_text("utf8"))
    expanded = json.loads((cache / "ck-eq-report.json").read_text("utf8"))
    assert len(original["summary"]) == 7 and len(expanded["summary"]) == 12
    for key, old in original["summary"].items():
        assert expanded["summary"][key] == old, key
    old_ids = {m["id"]: m for m in original["moments"]}
    assert {m["id"]: m for m in expanded["moments"] if m["id"] in old_ids} == old_ids
    old_names = {v["agent"] for v in original["summary"].values()}
    new_rows = [r for r in rows if r[0] not in old_names]
    assert len(new_rows) == 5 and sum(r[9] for r in new_rows) == 200
    agents = []
    for key in EQ_AGENTS:
        r = json.loads((cache / (key + ".json")).read_text("utf8"))
        agents.append([r["agent"], r["model"], r.get("backend_model"), r["reasoning"], r["voice"],
                       r["turn_detection"], r["audio"]])
    assert {r[0] for r in agents} == {r[0] for r in new_rows}
    red = replay["ck_red"](cache, "2026-12-21")
    return {"cekura-eq-additions": new_rows, "cekura-eq-settings": agents, "cekura-red-audit": red["cekura-red-audit"],
            "cekura-red-timing-updated": red["cekura-red-timing"]}


def ck_turn(cache):
    d = json.loads((cache / "ck-turn.json").read_text("utf8"))
    assert (d["version"], d["ranFrom"], d["ranTo"]) == ("v2.0", "2026-12-20", "2026-12-22")
    assert (d["scoring"]["halfCreditS"], d["scoring"]["creditWidthS"]) == (1.5, 0.2)
    models = {row["id"]: row for row in d["models"]}
    assert len(models) == len(d["models"]) == 10
    summary = [row for row in markdown((cache / "ck-turn.md").read_text("utf8"))
               if len(row) == 12 and row[0].isdigit()]
    assert len(summary) == 20
    result = {"ck-turn2-settings": []}
    for r in models.values():
        opts = r["settings"]
        assert set(opts) <= {"turn_detection", "silence_duration_ms", "threshold", "prefix_padding_ms"}
        result["ck-turn2-settings"].append([r["name"], r["maker"], r["api"], r["modelId"], opts["turn_detection"],
                                             *[opts[k]/1000 if k in opts else None for k in
                                               ("silence_duration_ms", "prefix_padding_ms")], opts.get("threshold"),
                                             r["note"]])

    def triple(rec):
        return [rec[k] for k in ("value", "lo", "hi")]

    def pct(v):
        return round(100 * v, 6)

    for idx, split in enumerate(("private", "public")):
        info = d["splits"][split]
        assert [info[k] for k in ["calls", "scoredCalls", "excerpts", "turnEnds", "pauses", "mmHmms", "cutIns"]] == (
            [68, 64, 188, 181, 46, 130, 141] if not idx else [22, 20, 49, 48, 14, 49, 46])
        head = "ck-turn2-" + split
        main, groups, stops, paired = [], [], [], []
        rows = sorted(((r["name"], r[split]) for r in models.values()), key=lambda z: z[1]["rank"])
        for i, (name, obs) in enumerate([*rows, ("Real agents", info["realAgents"])]):
            turn, pause = obs["turnEndCredit"], obs["pausesWaited"]
            assert turn["n"] == obs["turnEndsReplied"]["n"] <= info["turnEnds"]
            assert pause["n"] <= info["pauses"]
            assert abs(50 * (turn["value"] + pause["value"]) - obs["score"]["value"]) <= .055001
            n = turn["n"] + pause["n"]
            coverage = obs.get("coverage", {"whenToSpeak": 1})["whenToSpeak"]
            assert abs(n / (info["turnEnds"] + info["pauses"]) - coverage) < .001
            main.append([name, obs.get("rank"), *triple(obs["score"]), turn["n"], turn["value"],
                         pct(obs["turnEndsReplied"]["value"]), pause["n"], pct(pause["value"]), pct(coverage),
                         obs["replyS"]["p50"], obs["replyS"]["p90"], *triple(obs["talkOverPerMin"])])
            for k, subset in obs["byMoment"].items():
                groups.append([name, k, subset["n"], *triple(subset.get("credit") or subset["waited"]),
                               pct(subset["replied"]) if "replied" in subset else None])
            assert sum(v["n"] for v in obs["byMoment"].values()) == n
            if i == len(models):
                continue
            src = summary[idx*10+i]
            assert int(src[0]) == obs["rank"] and src[1] == name
            assert list(map(float, re.findall(r"[\d.]+", src[3]))) == triple(obs["score"])
            row = [name]
            for j, (kind, metric) in enumerate([("mmHmms", "mmHmmsKeptTalking"), ("cutIns", "cutInsStopped")]):
                v = obs[metric]
                assert v["n"] <= v["planned"] == info[kind]
                share = obs["coverage"][kind]
                assert abs(share - v["n"] / v["planned"]) < .001
                assert ("*" in src[9+j]) == (share < .8)
                assert int(re.search(r"of (\d+)", src[9+j])[1]) == v["n"]
                row.extend([pct(v["value"]), v["n"], v["planned"], pct(share)])
            stops.append([*row, obs["stopS"]["p50"], obs["stopS"]["p90"]])
        for pair in d["pairedDifferences"][split]:
            left, right = (models[pair[k]] for k in ("a", "b"))
            delta = left[split]["score"]["value"] - right[split]["score"]["value"]
            assert abs(delta - pair["diff"]) < .10001
            paired.append([left["name"], right["name"], pair["diff"], pair["lo"], pair["hi"]])
        assert len({frozenset(row[:2]) for row in paired}) == len(paired) == 45
        result.update({head: main, head + "-cut": stops, head + "-moments": groups, head + "-paired": paired})
    return result


def liveact(cache):
    figs = figures(cache, 32383)
    result = {}
    for tag, key, width, count in [("S4.T1", "fdb3", 8, 13), ("S4.T2", "fdb15", 6, 9), ("S4.T3", "fdb1", 9, 8)]:
        rows = []
        for cells in figs[tag][1:]:
            if len(cells) == 1:
                continue
            assert len(cells) == width
            label = re.sub(r"\s*\( [^(]+et al\., \d+ \)", "", cells[0])
            nums = list(map(number, cells[1:]))
            if key == "fdb1":
                for i in [0, 1, 2, 3, 5]:
                    if nums[i] is not None:
                        nums[i] = round(100 * nums[i], 6)
            if key == "fdb15":
                nums = [round(100 * val, 6) for val in nums]
            rows.append([label, *nums])
        assert len(rows) == count, key
        result["liveact-" + key] = rows
    published = markdown((cache / "LiveAct.md").read_text("utf8"))
    git = [r for r in published if len(r) == 8 and re.fullmatch(r"\d+\.\d+", r[1].strip("*"))]
    for paper, row in zip(result["liveact-fdb3"], git, strict=True):
        assert re.sub(r"\s+[†‡§¶]$", "", paper[0]) == row[0].strip("*")
        assert paper[1:] == [number(v.strip("*")) for v in row[1:]]
    adapter = json.loads((cache / "adapter.json").read_text("utf8"))
    assert (adapter["base_model_name_or_path"], adapter["r"], adapter["lora_alpha"]) == ("openbmb/MiniCPM-o-4_5", 64, 128)
    card = (cache / "la-hf.md").read_text("utf8")
    assert "alpha = 0.85" in card and "adapter_model.safetensors" in card and "audio_projection_layer.pt" in card
    result["liveact-voicebench"] = [[s, number(n), number(left), number(right)] for s, n, left, right in figs["A3.T7"][1:]]
    voice = result["liveact-voicebench"]
    assert sum(row[1] for row in voice[:-1]) == voice[-1][1] == 7346
    for col in (2, 3):
        assert abs(sum(r[col] for r in voice[:-1])/9 - voice[-1][col]) < .01
    result["liveact-tool-sweep"] = [[r[0].replace("800 ms", "0.8 s"), number(r[1])] for r in figs["A4.T8"][1:]]
    clocks = []
    for metric, median, p90 in figs["A5.T9"][1:]:
        divisor = 1000 if metric.endswith("(ms)") else 1
        clocks.append([metric.replace("(ms)", "(s)"), number(median)/divisor, number(p90)/divisor])
    result["liveact-clock"] = clocks
    return result


def milliseconds(value):
    v = number(value.removesuffix("ms").strip())
    return v/1000 if v is not None else None


def d2(cache):
    figs = figures(cache, 31981)
    result = {}
    result["d2omni-paper-turn"] = [[r[0], *map(number, r[1:7]), milliseconds(r[7]), number(r[8]),
                                    milliseconds(r[9]), number(r[10])] for r in figs["S5.T2"][2:]]
    overlaps = []
    for i, row in enumerate(figs["S5.T3"][2:]):
        if not i % 4:
            condition = row[0]
        else:
            overlaps.append([row[0], condition, *map(number, row[1:5]), *map(milliseconds, row[5:])])
    result["d2omni-paper-overlap"] = overlaps
    report = (cache / "d2-test-results-summary.md").read_text("utf8")
    summary = markdown(report)
    assert "3,000" in (cache / "d2-hf.md").read_text("utf8") and "2,947" in report
    avqa = [[r[0], *(number(q.strip("*")) for q in r[1:])] for r in summary[1:6]]
    assert [r[-1] for r in avqa] == [number(r[-1]) for r in figs["S5.T1"][1:]]
    result["d2omni-avqa"] = avqa
    result["d2omni-matching"] = [[r[0], *(number(q.split(" (")[0].strip("*")) for q in r[1:])] for r in summary[10:13]]
    speed = markdown(report.split("## Latency")[1])[1:4]
    result["d2omni-steps"] = [[name, milliseconds(gap), milliseconds(tick), number(rtf)] for name, gap, tick, rtf in speed]
    assert len(speed) == 3
    detail = markdown(report.split("## Full-Duplex-Bench v1")[1])
    bc = (cache / "d2-mixv2-backchannel-scores.txt").read_text("utf8").split("[Result]")[-1]
    assert "Number of samples: 55" in bc
    frequency, divergence, takeover = [float(re.search(label + r" - Mean: ([.\d]+)", bc)[1])
                                       for label in ("Frequency", "JSD", "TOR")]
    results, intervals = [], []
    for j, prefix in enumerate(("based2", "step9000", "mixv2"), 1):
        name = detail[0][j]
        doc = json.loads((cache / f"d2-{prefix}-scores.json").read_text("utf8"))
        trials = [json.loads(line) for line in (cache / f"d2-{prefix}-scores-per-clip.jsonl").read_text("utf8").splitlines()]
        assert len({(c["task"], c["id"]) for c in trials}) == len(trials) == (332 if j == 1 else 337)
        interruption, pause = (doc[k] for k in ("synthetic_user_interruption", "synthetic_pause_handling"))
        for key, row in doc.items():
            subset = [clip for clip in trials if clip["task"] == key]
            assert len(subset) == row["samples"]
            assert math.isclose(sum(c["takes_turn"] for c in subset) / len(subset), row["turn_over_rate"])
            assert sum(c["audible_without_words"] for c in subset) == row["audible_without_words"]
        durations = [c["latency"] for c in trials if c["task"] == "synthetic_user_interruption" and c["takes_turn"]]
        assert len(durations) == interruption["latency_samples"] and math.isclose(
            sum(durations) / len(durations), interruption["latency_seconds"])
        for idx, data, key in [(1, interruption, "turn_over_rate"), (2, interruption, "latency"),
                               (4, pause, "turn_over_rate")]:
            scale = 1000 if idx == 2 else 100
            val = data[key if idx != 2 else "latency_seconds"]
            ci = data[key + "_interval_95"]
            expected = list(map(float, re.findall(r"\d+(?:\.\d+)?", detail[idx][j])))
            assert len(expected) == 3 and all(abs(x*scale-y) <= (.50001 if idx == 2 else .05001)
                                              for x, y in zip([val, *ci], expected))
        results.append([name, pause["samples"], pause["turn_over_rate"]*100, interruption["samples"],
                        interruption["turn_over_rate"]*100, len(durations), interruption["latency_seconds"],
                        interruption["latency_with_interval_seconds"], takeover*100 if j == 3 else None,
                        frequency if j == 3 else number(detail[5][j].rstrip("†")),
                        divergence if j == 3 else number(detail[6][j].rstrip("†"))])
        intervals.append([name, *(v*100 for obs in [pause, interruption] for v in obs["turn_over_rate_interval_95"]),
                          *interruption["latency_interval_95"]])
    result["d2omni-replay"] = results
    result["d2omni-intervals"] = intervals
    return result


def values(cells, *, scale=(), seconds=()):
    nums = list(map(number, cells))
    for i, value in enumerate(nums):
        if value is None:
            continue
        if i in scale:
            nums[i] = round(value * 100, 6)
        if i in seconds:
            nums[i] = round(value / 1000, 8)
    return nums


def anchor(cache):
    fig = figures(cache, "05592")
    result = {}
    for no, key, n, skip, scale in [
        (1, "speech", 4, 1, []), (2, "fdb15", 7, 2, [0, 3]), (3, "channels", 10, 3, [3, 6])
    ]:
        batch = [r[-n:] for r in fig[f"S5.T{no}"][skip:]]
        result["anchor-" + key] = [[r[0], *values(r[1:], scale=scale)] for r in batch]
    assert len(result["anchor-speech"]) == len(result["anchor-fdb15"]) == 8
    assert [r[0] for r in result["anchor-speech"]] == [r[0] for r in result["anchor-fdb15"]]
    assert result["anchor-channels"][1][1:] == result["anchor-speech"][-1][1:] + result["anchor-fdb15"][-1][1:]
    # Five v2 comparison rows already existed in September. Revising a paper
    # does not make those experiments newer than independent December runs.
    before = BeautifulSoup((cache / "anchor-v1").read_text("utf8"), "html.parser")
    rows = [[c.get_text(strip=True) for c in tr.select("td,th")][-7:]
            for tr in before.select("figure.ltx_table")[1].select("tr")[2:]]
    prior = [[r[0], *values(r[1:], scale=[0, 3])] for r in rows]
    assert prior[:5] == result["anchor-fdb15"][:5]
    assert prior[5][1:] == result["anchor-channels"][0][4:]
    result["anchor-fdb15-v1"] = prior
    tree = BeautifulSoup((cache / "AnchorBench.md").read_text("utf8"), "html.parser")
    for tag, key in zip([b for b in tree.select("table") if not b.select_one("table")],
                        ["counting", "walkthrough"], strict=True):
        assert key in tag.find_previous("h3").get_text().lower()
        panel = [[c.get_text(strip=True) for c in r.select("th,td")] for r in tag.select("tr")][1:]
        assert len(panel) == 7
        result["anchor-" + key] = [[r[0], *values(r[1:])] for r in panel]
    return result


def joi(cache):
    fig = figures(cache, 35768)
    rows = []
    for fields in fig["S7.T8"][1:]:
        model = re.sub(r" \[ \d+ \]$", "", fields[0])
        vals = values([s.rstrip("*†‡ ") for s in fields[1:]], seconds=[8, 9])
        rows.append([model, *vals])
    assert len(rows) == 7 and sum(r.count(None) for r in rows) == 6
    return {"joi-one-fdb": rows}


def revised(cache):
    parsers = runpy.run_path(str(ROOT / "scripts/audit-december-reports.py"))
    result = parsers["skydive"](parsers["figures"]((cache / "2612.27098v2").read_bytes()))
    figs = parsers["figures"]((cache / "2612.26760v2").read_bytes())
    counts = [[r[0], *values(r[1:])] for r in figs["A4.T9"][11:]]
    assert len(counts) == 6
    for _, base, nu, fu, su, nc, fc, sc in counts:
        for n, fail, success in [(nu, fu, su), (nc, fc, sc)]:
            assert 0 <= fail <= n <= base and abs(success - 100 * (1 - fail / n)) < .005
    figs["A4.T9"] = figs["A4.T9"][:9]
    gui = parsers["duplexgui"](figs)
    gui["duplexgui-v2-base"] = counts
    gui["duplexgui-v2-pooled"] = gui.pop("duplexgui-22")
    result.update(gui)
    rua = figures(cache, 26902)
    result["streamrua-v2-override"] = [[*r[:2], *values(r[2:], seconds=[2])] for r in rua["S4.T5"][9:]]
    result["streamrua-v2-movement"] = [[*r[:3], *values(r[3:], seconds=[0])] for r in rua["S4.T6"][2:7]]
    result["streamrua-v2-streaming"] = [[*r[:2], *values(r[2:6], seconds=range(4)), *r[6:]] for r in rua["A1.T8"][1:]]
    return result


def next_duplex(cache):
    fig = figures(cache, 39541)
    result = {}
    p1, p2, p3, p4, p5, p6 = [fig[f"A3.T{i}"] for i in range(1, 7)]
    for name, rows, start, width, size in [
            ("vad", p1[2:], 0, 6, 11), ("asr", p1[2:5], 6, 4, 3), ("subset", p1[6:], 6, 4, 8),
            ("feedback", p2[17:], 0, 8, 3), ("audio", p3[2:5], 0, 3, 3), ("text", p3[2:5], 3, 3, 3),
            ("forms", p4[2:], 0, 5, 7)]:
        result["next-" + name] = [[r[start], *values(r[start+1:start+width])] for r in rows if r[start]]
        assert len(result["next-" + name]) == size
    for key, left, count in [("next-end", 0, 13), ("next-yield", 7, 8)]:
        rows = [r[left:left+7] for r in p2[2:15] if r[left]]
        result[key] = [[r[0].replace("640 ms", "0.64 s"), r[1], *values(r[2:6]),
                        None if r[6] == "NR" else number(r[6])/1000] for r in rows]
        assert len(rows) == count
    result["next-component-tools"] = [[*r[:4], number(r[4]), r[5], *values(r[6:])] for r in p3[7:]]
    result["next-disposition"] = [[r[5], r[6], number(r[7])] for r in p4[2:] if r[5]]
    result["next-systems"] = [[r[0], *values(r[1:], seconds=[3, 7])] for r in fig["S5.T4"][3:] if len(r) == 18]
    result["next-overlap"] = [[r[0], *values(r[1:3]), *values(r[3].split("/")),
                               *values(r[4:], seconds=[0, 4])] for r in p5[2:9]]
    result["next-grounding"] = [[r[0], *values(r[1:-1]), number(r[-1].removesuffix("ms"))/1000] for r in p5[11:]]
    result["next-sandbox"] = [[r[0], *values(r[1:5]), r[5],
                               *values(r[6].removesuffix("ms").split("/"), seconds=[0, 1]), r[7]] for r in p6[2:9]]
    result["next-stress"] = p6[11:]
    assert len(result["next-systems"]) == len(result["next-overlap"]) == len(result["next-sandbox"]) == 7
    assert len(result["next-grounding"]) == 10
    for r in result["next-systems"]:
        turn, tool, sandbox = [next(x for x in result["next-" + k] if x[0] == r[0])
                               for k in ("overlap", "grounding", "sandbox")]
        assert r[1:3] == turn[1:3] and r[5:8] == turn[6:9]
        assert abs(r[5] - (r[6] + 100 - r[7])/2) < .01 and (r[6] == 0) == (r[8] is None)
        assert r[9:11] == tool[1:3] and abs(r[11] - tool[-1]) <= .0051
        assert r[13:16] == sandbox[2:5] and abs(r[-1] - sandbox[-2]) <= .0051
        assert r[12] == number(sandbox[-1].split()[0])
    return result


def bandera(cache):
    fig = figures(cache, 37717)
    result = {}
    for key, name, skip in [
        ("S3.T1", "av", 3), ("S4.T2", "omni", 2), ("S4.T3", "remind", 1), ("S4.T4", "remind-control", 1),
        ("S4.T5", "visual", 1), ("S5.T7", "bba", 1), ("S5.T8", "eot", 2)
    ]:
        rows = []
        for r in fig[key][skip:]:
            seconds = {"visual": [4], "eot": [2, 3]}.get(name, [])
            vals = values([v.removesuffix("ms") for v in r[1:]], seconds=seconds)
            rows.append([r[0], *vals])
        result["bandera-" + name] = rows
    rows = []
    for label, system, median, p80 in fig["S5.T6"][1:]:
        if label:
            evaluation = label
        rows.append([evaluation, system, number(median), number(p80)])
    result["bandera-stop"] = rows
    assert result["bandera-av"][5][0] == "GPT-Realtime-2.1 ∗"
    return result


def under_labels(rows):
    label = None
    for r in rows:
        if len(r) == 1:
            label = r[0]
        else:
            assert label, r
            yield label, r


def computer_use(cache):
    raw = figures(cache, 32416)
    fig = {int(k.split(".T")[-1]): [[v.replace("\\cpsansfont ", "").replace("\u200b", "") for v in r] for r in rows]
           for k, rows in raw.items()}
    result = {}
    passes, counts = [], []
    for r in fig[3][1:]:
        if r[0].endswith("/ items"):
            group = r[0].removesuffix(" / items")
            counts.append([group, *values(r[1:])])
            assert sum(counts[-1][2:]) == counts[-1][1]
        else:
            passes.append([group, re.sub(r" \[ \d+ \]$", "", r[0]), *values(r[1:])])
    assert len(counts) == 3 and len(passes) == 23
    result["cua-human"] = passes
    result["cua-items"] = counts
    rows = []
    for label, r in under_labels([["Web / English / Human recordings"], *fig[4][2:], *fig[10][2:]]):
        rows.append([label, r[0], *values(r[1:7]), *r[7:]])
    assert len(rows) == 35
    result["cua-dimensions"] = rows
    result["cua-delivered"] = fig[9][2:]
    result["cua-adjust"] = [[*r[:7], number(r[7])] for r in fig[11][2:]]
    for _, *pairs, rate in result["cua-adjust"]:
        fracs = [list(map(int, p.split("/"))) for p in pairs]
        assert sum(n for _, n in fracs) == 135 and abs(sum(x/n for x, n in fracs) * 100 / 6 - rate) < .051
    result["cua-order"] = [[r[0], *values(r[1:])] for r in fig[12][1:]]
    for _, n, *outcomes in result["cua-order"]:
        assert n == sum(outcomes)
    for i, name in [(13, "web"), (14, "mac")]:
        result["cua-" + name] = [[r[0], *values(r[1:])] for r in fig[i][2:]]
        assert len(result["cua-" + name]) == 14
    rows = []
    for label, r in under_labels(fig[15][1:]):
        delay, count = re.fullmatch(r"([\d.]+) \((\d+)\)", r[-1]).groups()
        rows.append([label, r[0], *values(r[1:5]), number(delay), int(count)])
    result["cua-action"] = rows
    result["cua-keep"] = [[lab, r[0], *values(r[1:3]), *r[3:]] for lab, r in under_labels(fig[16][1:])]
    for i, name in [(17, "ci"), (18, "delta")]:
        result["cua-" + name] = [[lab, *r] for lab, r in under_labels(fig[i][1:])]
    return result


def cueduet(cache):
    fig = figures(cache, 36528)
    result = {}
    rows = []
    for label, r in under_labels(fig["S4.T1"][2:]):
        # Only VES differs for the two additional teacher voices. Do not
        # fabricate another text/safety evaluation from merged cells.
        cells = values(r[1:]) if len(r) == 10 else [None]*4 + [number(r[1])] + [None]*4
        assert len(r) in (2, 10)
        rows.append([label, r[0], *cells])
    result["cue-main"] = rows
    result["cue-text"] = [[r[0], *values(r[1:])] for r in fig["S4.T2"][2:9] if len(r) == 4]
    result["cue-voice"] = [[r[0], *values(r[1:])] for r in fig["S4.T2"][11:]]
    result["cue-human"] = [[r[0], *values(r[1:])] for r in fig["S5.T3"][1:]]
    assert all(sum(r[1:]) == 100 for r in result["cue-human"])
    result["cue-teacher"] = [[lab, r[0], *values(r[1:])] for lab, r in under_labels(fig["A4.T7"][1:])]
    result["cue-voicebench"] = [[r[0], *values([s.rstrip(" †") for s in r[1:]])] for r in fig["A4.T8"][1:]]
    result["cue-pairs"] = [[lab if "teacher" not in r[0] else "Teacher", r[0], *values(r[1:])]
                           for lab, r in under_labels(fig["A4.T9"][2:])]
    assert len(rows) == 15 and len(result["cue-pairs"]) == 11
    return result


def movens(cache):
    f = figures(cache, 33213)
    result = {}

    def display(label):
        return re.sub(r" \[ [\d ,]+ \]| \(\d+M\)| \(Ours\)", "", label)

    for task, rows, counts in [("speech", f["S4.T2"][10:], f["A3.T11"][9:]),
                               ("motion", f["S4.T2"][3:9], f["A3.T11"][2:8])]:
        key = "movens-" + task
        result[key] = [[display(row[0]), *values(row[1:])] for row in rows]
        result[key + "-n"] = [[display(row[0]), *values(row[1:4]), row[4], *values(row[5:])] for row in counts]
    result["movens-joint"] = [[display(row[0]), *values(row[1:])] for row in f["S5.T5"][4:]]
    result["movens-answers"] = [[display(r[0]), *values(r[1:]), *c[1:3], *values(c[3:])]
                                for r, c in zip(f["S5.T4"][1:], f["A3.T12"][1:], strict=True)]
    for key, table in [("move", "A3.T13"), ("answer", "A3.T14")]:
        result["movens-joint-" + key] = [[display(r[0]), *[v if v != "—" else None for v in r[1:]]]
                                         for r in f[table][1:]]
    result["movens-agreement"] = [[display(r[0]), *values(r[1:])] for r in f["A3.T16"][1:]]
    result["movens-sessions"] = [[r[0], *[number(c) if "/" not in c else c for c in r[1:]]] for r in f["A3.T17"][2:]]
    result["movens-ci"] = [[r[0], number(r[1]), number(r[2]), r[3], r[4], number(r[5]), r[6], number(r[7]), r[8]]
                           for r in f["A3.T18"][1:]]
    result["movens-routing"] = [[display(label) if "Movens-Live" not in r[0] else "Movens-Live",
                                 display(r[0]), *values(r[1:])] for label, r in under_labels(f["A4.T21"][3:])]
    for suffix, key in [("speech", "A5.T22"), ("answers", "A5.T23")]:
        row = f[key][-1]
        result["movens-roma-" + suffix] = [[display(row[0]), *values(row[1:])]]
    return result


def seconds_label(text):
    return re.sub(r"([\d.]+) ms", lambda m: f"{float(m[1])/1000:.8f}".rstrip("0").rstrip(".") + " s", text)


def duplexturn(cache):
    md = (cache / "duplexturn.md").read_text("utf8")
    parts = re.findall(r"(?:^\|[^\n]*\n?){2,}", md, re.M)
    assert len(parts) == 6

    def block(i):
        return [[v.replace(chr(96), "").replace("*", "").strip() for v in r.split("|")[1:-1]]
                for r in parts[i].splitlines()[2:]]

    def pct(r, n):
        nums = [float(s) for s in re.findall(r"([\d.]+)%", r)]
        assert len(nums) == n or r == "n/a" or "(author)" in r, r
        return nums or [None]*n

    def seconds(s):
        val = number(s.removesuffix("ms"))
        return None if val is None else round(val / 1000, 8)

    eot = []
    for name, all_wait, other_wait, v11, v10, en, cuts in block(2):
        english = seconds(en.split(" ms")[0]) if " ms" in en else None
        eot.append([seconds_label(name), seconds(all_wait), seconds(other_wait), *pct(v11, 2), *pct(v10, 2),
                    english, *pct(en, 2), *pct(cuts, 3)])
    assert len(eot) == 14
    echo = []
    turns = []
    for name, fa, dt, auc, vap, bc, rates in block(3):
        echo.append([seconds_label(name), *[v if not v.startswith("n/a") else None for v in (fa, dt, auc, vap, bc)]])
        if " · " in rates:
            verdict = pct(rates.split(" (author")[0], 6)
            turns.append([seconds_label(name), *verdict])
    assert len(turns) == 3
    quality = [[r[0], *values(r[1:])] for r in block(4)]
    cpu = []
    for line in md.split("### CPU ONNX Latency")[1].split("\n"):
        if "threads =" not in line:
            continue
        numbers = re.findall(r"[\d.]+", line.split("threads =")[1].split(" dual-graph")[0])
        assert len(numbers) == 4
        cpu.append([line[4:line.index(" (")].replace(chr(96), ""), *values(numbers, seconds=range(4))])
    assert len(cpu) == 2
    gpu = []
    for name, mono, stereo in block(5):
        if name.startswith("Ref"):
            for win, raw in zip((2, 4, 6, 8), re.findall(r"[\d.]+", mono.split(": ")[1]), strict=True):
                gpu.append([name, "EoU", win, seconds(raw), None])
            gpu.append([name, "Stereo", 6, seconds(stereo.split(": ")[1].split(" ms")[0]), None])
            continue
        for window, median, p95 in re.findall(r"(\d+)s(?: EoU| streaming tick)?: ([\d.]+) ms \(([\d.]+)\)", mono):
            gpu.append([name, "EoU", int(window), seconds(median), seconds(p95)])
        median, p95 = re.search(r": ([\d.]+) ms \(([\d.]+)", stereo).groups()
        gpu.append([name, "Stereo", 6, seconds(median), seconds(p95)])
    legacy, = [s for s in md.splitlines() if s.startswith("**Exact Official Ground-Truth Grid")]
    times = values(re.findall(r"([\d,.]+) ms", legacy), seconds=range(4))
    assert len(times) == 4
    comparison = [[eot[i][0], eot[i][1], eot[i][7], times[2*j], times[2*j+1]] for j, i in enumerate((0, 7))]
    return {"duplexturn-v2-labels": comparison, "duplexturn-v2-grid": eot, "duplexturn-v2-echo": echo, "duplexturn-v2-turn": turns,
            "duplexturn-v2-auc": quality, "duplexturn-v2-nano": cpu, "duplexturn-v2-gpu": gpu}


def serving(cache):
    neo = figures(cache, 36607)
    result = {}
    rows = []
    for r in neo["S4.T4"]:
        if len(r) != 7:
            continue
        speed, tool = r[3].removesuffix("ms").replace("≈", "").split("/")
        rows.append([r[0], number(r[1]), r[2], *values([speed, tool, r[4].removesuffix("ms")], seconds=range(3)),
                     number(r[5]), None if r[6] == "–" else r[6]])
    assert len(rows) == 8
    result["neo-tool"] = rows
    rows = []
    for r in neo["S4.T3"]:
        if len(r) != 6:
            continue
        times = values(r[4].removesuffix("ms").split("/"), seconds=[0, 1])
        outcome = seconds_label(r[5])
        rows.append([r[0], r[1], number(r[2]), seconds_label(r[3]), *times, outcome])
    assert len(rows) == 7
    result["neo-mac"] = rows
    joi_fig = figures(cache, 35768)
    result["joi-one-schedule"] = [[r[0], number(r[1]), *values(r[2].split("/"), seconds=range(3)),
                                   *values(r[3].split("/"))] for r in joi_fig["S7.T10"][1:]]
    wait, done = joi_fig["S7.T11"][1:]
    result["joi-one-wait"] = [[label, *values(w.split("/") + [d], seconds=range(3))]
                              for label, w, d in zip(joi_fig["S7.T11"][0][1:], wait[1:], done[1:], strict=True)]
    return result


def verify_cross_publication(cache, panels):
    # Compare every shared author-reported risk and reply value. The paper
    # abbreviates one setting and omits the one-attack confidence interval.
    paper = figures(cache, 36128)["S4.T3"][2:]
    risk = panels["cekura-red-audit"]["rows"]
    timing = panels["cekura-red-timing-updated"]["rows"]
    for rank, (r, indexed, times) in enumerate(zip(paper, risk, timing, strict=True), 1):
        assert int(r[0]) == rank and r[1].replace("Ext. Thinking", "Extended Thinking") == indexed[0] == times[0]
        assert [int(s) for s in re.findall(r"\d+", r[3])] == indexed[2:5]
        for s, start in [(r[5], 5), (r[6], 10)]:
            pair = [int(v) for v in re.findall(r"\d+", s)]
            assert (pair + [0])[:2] == indexed[start:start+2]
        assert [number(r[4]), number(r[7]), int(r[8].split("/")[0]), number(r[9])] == [
            indexed[7], indexed[16], indexed[17], times[1]]
    behavior = panels["avduplex-behavior"]["rows"]
    aggregate = panels["avduplex-aggregate"]["rows"]
    citations = [r for r in panels["bandera-av"]["rows"][:12] if "∗" not in r[0]]
    assert len(citations) == 11
    for r in citations:
        i, = [i for i, other in enumerate(behavior) if other[1:] == r[1:-1]]
        assert r[-1] == aggregate[i][-1]


def livekit(cache):
    def groups(name):
        md = (cache / name).read_text("utf8")
        return [[[v.strip().replace("*", "") for v in r.split("|")[1:-1]] for r in block.splitlines()]
                for block in re.findall(r"(?:^\|[^\n]*\n?){2,}", md, re.M)]

    def parse(row):
        return values([s.removesuffix("ms") for s in row], seconds=(2, 3))

    expanded = {}
    combined = groups("eot-language_comparison.md")
    assert len(combined) == 4
    for index, block in enumerate(combined):
        for label, *items in block[2:]:
            for model, raw in zip(block[0][1:], items, strict=True):
                expanded.setdefault((label, model), []).append(raw)
    assert len(expanded) == 14 * 17
    result = {}
    for lang in LANGUAGES:
        parts = groups("eot-" + lang + ".md")
        wait = {r[0]: r[1:] for r in parts[1][2:]}
        rows = []
        for model, *cut in parts[0][2:]:
            row = parse(cut + wait.pop(model))
            assert row == parse(expanded.pop((lang, model))), (lang, model)
            rows.append([model, *row])
        assert not wait
        result["eot-official-" + lang] = rows
        if lang == "en":
            by_model = {r[0]: r[1:] for r in rows}
            for name, *fields in groups("eot-public")[0][2:]:
                assert parse(fields) == by_model.pop(name), name
            assert list(by_model) == ["ISSEN-EOT (streaming)"]
            blocks = []
            for cohort, table in zip(["Accented", "General", "Short turns"], parts[3:], strict=True):
                blocks.extend([[cohort, r[0], *parse(r[1:])] for r in table[2:]])
            assert len(blocks) == 3 * 17
            result["eot-official-subsets"] = blocks
    assert all(parse(vals) == [None]*4 for vals in expanded.values())
    return result


def collect(cache):
    return {**fish(cache), **reports(cache), **ck_turn(cache), **liveact(cache), **d2(cache),
            **anchor(cache), **joi(cache), **revised(cache), **next_duplex(cache),
            **bandera(cache), **computer_use(cache), **cueduet(cache),
            **movens(cache), **duplexturn(cache), **serving(cache), **livekit(cache)}


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--cache", type=Path, required=True)
    cli.add_argument("--fetch", action="store_true")
    args = cli.parse_args()
    if args.fetch:
        fetch(args.cache)
    text = (ROOT / "atlas-data.js").read_text("utf8")
    site = json.loads(text.split("globalThis.DUPLEX_ATLAS = ", 1)[1].strip().removesuffix(";"))
    panels = {r["id"]: r for r in site["publishedTables"]}
    replay = collect(args.cache)
    verify_cross_publication(args.cache, panels)
    for key, rows in replay.items():
        panel = panels[key]
        assert len(rows) == len(panel["rows"]), key
        for i, (expected, indexed) in enumerate(zip(rows, panel["rows"], strict=True), 1):
            assert expected == indexed and len(expected) == len(panel["columns"]), (key, i, expected, indexed)
    print(f"OK: {len(replay)} panels, {sum(map(len, replay.values()))} rows from {len(SOURCES)} public sources.")
    for name in SOURCES:
        print(hashlib.sha256((args.cache / name).read_bytes()).hexdigest(), name)


if __name__ == "__main__":
    main()
