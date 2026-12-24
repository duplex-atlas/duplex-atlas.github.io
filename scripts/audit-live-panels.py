"""Compare the public call, QA, Arena, and component panels with their author data.

Use a fresh external directory with --cache DIR --fetch, then replay with --cache DIR.
The parser never imports study code or edits the Atlas dataset.
"""
import argparse
import json
import re
import time
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.parse import urlsplit

from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1]
MISSING = ("", "-", "–", "—", "N/A")
QWEN = "https://alitaxky.icu/DuplexAct-Bench/qwen-audio-live/"
SONIQO = "https://huggingface.co/spaces/aufklarer/full-duplex-leaderboard/raw/"
BOARD = "https://benchmarks.roark.ai"
URLS = {
    "av-board": "https://seerray-lab.github.io/AV-DuplexBench/",
    "ling0": "https://lingx.cn/assets/live-blog/fdb-dialogue-profile.svg",
    "ling1": "https://lingx.cn/assets/live-blog/tau-overall.svg",
    "ling2": "https://lingx.cn/assets/live-blog/tau-v2-domains.svg",
    "ling3": "https://lingx.cn/assets/live-blog/bba-comparison.svg",
    "voice-probe": "https://raw.githubusercontent.com/AmphionTeam/AmphionLive/main/harness/hosts/desktop/Tests/README.md",
    "poly-ke": "https://huggingface.co/RetentionLabs/PolyPlex-16B-Duplex-KE/raw/main/README.md",
    "duplex-qwen": "https://huggingface.co/aradhye/duplex-qwen3-4b/raw/main/README.md",
    "plato": "https://huggingface.co/smoothovalrock/Qwen4-35B-A3B-Plato-v3-Duplex/raw/main/README.md",
    "trelis-barge": "https://huggingface.co/Trelis/barge-in-detector/raw/main/README.md",
    "trelis-text-1": "https://huggingface.co/Trelis/Duplex-text-1/raw/main/README.md",
    "trelis-text-2": "https://huggingface.co/Trelis/Duplex-text-2/raw/main/README.md",
    "trelis-text-nano": "https://huggingface.co/Trelis/duplex-text-nano-en/raw/main/README.md",
    "hume-sts": "https://www.hume.ai/benchmark?tab=sts",
    "turn-page": "https://turnbench.sesame.com/",
    "turn-test": "https://raw.githubusercontent.com/SesameAILabs/turnbench/main/results/leaderboard-v2-test.json",
    "ind-turn-v2": "https://huggingface.co/datasets/altslate/indic-call-turn-taking-env/raw/main/README.md",
    "ind-bench": "https://huggingface.co/datasets/altslate/indic-call-turn-bench/raw/main/README.md",
    "ind-det": "https://huggingface.co/altslate/indic-call-turn-detector-small/raw/main/README.md",
    "actQ": QWEN, "actQ.json": QWEN + "examples.json",
    "actPaper": "https://arxiv.org/html/2609.39446v1",
    "familiar": "https://familiar.io/blog/introducing-familiar-1",
    "aa-arena": "https://artificialanalysis.ai/speech-to-speech/arena",
    "speko": "https://speko.com/benchmarks/data.json",
    "ck-page": "https://benchmarks.cekura.ai/speech-to-speech/real-calls",
    "ck-eq": "https://benchmarks.cekura.ai/speech-to-speech/eq",
    "ck-turn": "https://benchmarks.cekura.ai/speech-to-speech/turn-bench",
    "cekura": "https://benchmarks.cekura.ai/speech-to-speech/sts-index",
    "roarkindex": BOARD + "/",
    "roark-method": BOARD + "/benchmarks/methodology",
    "earsboard": "https://polyai-ldn.github.io/EARS-bench/",
    "ears": "https://raw.githubusercontent.com/PolyAI-LDN/EARS-bench/main/README.md",
    "issen": SONIQO + "main/results/turn-taking/issen-eot-coreml-silero-dev.json",
    "issen4": SONIQO + "8c7465ffb4d9152a296f21e9eaed56e1e3290047/results/turn-taking/issen-eot-coreml-silero-dev.json",
}


def read_page(url, path):
    if urlsplit(url).scheme != "https":
        raise ValueError("Require a public HTTPS source")
    path.parent.mkdir(exist_ok=True, parents=True)
    for attempt in range(3):
        try:
            request = Request(url, headers={"User-Agent": "DuplexAtlas public report review"})
            with urlopen(request, timeout=35) as stream:
                data = stream.read(16_000_001)
            if not 0 < len(data) <= 16_000_000:
                raise ValueError("Unexpected source size " + url)
            path.write_bytes(data)
            return
        except OSError:
            if attempt == 2:
                raise
            time.sleep(attempt + 1)


def page(path):
    return BeautifulSoup(path.read_text("utf-8"), "html.parser")


def text(node):
    return " ".join(" ".join(node.stripped_strings).split())


def cells(table):
    return [[text(c) for c in row.find_all(["td", "th"])] for row in table.find_all("tr")]


def number(value):
    if value in MISSING:
        return None
    return float(value.replace(",", "").strip("%"))


def first(value):
    if value in MISSING:
        return None
    match = re.match(r"^\$?(\d+(?:\.\d+)?)", value)
    if not match:
        raise ValueError("Unreadable number " + value)
    return float(match[1])


def speko(path):
    board, = [b for b in json.loads(path.read_text("utf-8"))["boards"] if b["id"] == "s2s"]
    assert "v3.9" in board["meta"] and "n=30" in board["meta"]
    out = []
    for row in board["rows"]:
        c = row["cells"]
        action_dates = {c[k].get("measured", row["measured"]) for k in ("score", "action", "early", "reliab", "cap")}
        # firstMeasured records the service's debut. In December the same
        # GPT-Live-1.1 endpoint was measured again for both clocks.
        latency_dates = set()
        for key in ("lat", "answer"):
            note = c[key].get("note", "")
            date = re.search(r"Measured (?:on )?(\d{4}-\d{2}-\d{2})", note)
            assert "Measured " not in note or date, row["id"]
            when = c[key].get("measured") or (date[1] if date else row["measured"])
            assert not date or date[1] == when, row["id"]
            latency_dates.add(when)
        assert len(action_dates) == len(latency_dates) == 1, row["id"]
        ci = re.search(r"95% CI ([.\d]+)[–-]([.\d]+)", row["meta"])
        prompt = re.search(r"pinned date only: ([0-9]+\.[0-9]+)", c["score"].get("note", ""))
        out.append([row["id"], action_dates.pop(), latency_dates.pop(),
                    *[number(c[k]["v"]) for k in ("score", "action", "early", "reliab", "cap")],
                    *[number(c[k]["v"].removesuffix("ms")) for k in ("lat", "answer")],
                    float(ci[1]), float(ci[2]), float(prompt[1]) if prompt else None, c["price"]["v"]])
    return out


def arena(path):
    main, setup = page(path).find_all("table")
    header, *rows = cells(main)
    assert header == ["", "Range", "Model", "Elo", "Samples", "Task Success Rate", "TSR 95% CI"]
    out = []
    for rank, rank_range, model, elo, samples, success, interval in rows:
        match = re.fullmatch(r"(\d+) ±\d+ 95% interval (\d+) to (\d+)", elo)
        if not match and not elo.startswith("1000 Anchor "):
            raise ValueError(elo)
        low, high = interval.split("/") if interval not in MISSING else (None, None)
        out.append([model, int(rank), rank_range, *(list(map(int, match.groups())) if match else [1000, None, None]), number(samples),
                    number(success), number(low) if low else None, number(high) if high else None])
    h, *components = cells(setup)
    assert h == ["Model", "Harness", "STT", "LLM", "TTS", "Tool registration"]
    return {"aa-arena-current": out, "aa-arena-harnesses": components}


def cekura(path):
    header, *rows = cells(page(path).find("table"))
    assert header[1:3] == ["Pass rate CK-Task", "Defense rate CK-Red"]
    return [[name.split(" ", 1)[1], int(name.split(" ", 1)[0]), first(task), first(defense), number(index)]
            for name, task, defense, index in rows]


def duplexact(cache, atlas):
    # The project page has its own adapter. Check Tables 2 and 3 independently.
    import runpy
    names = runpy.run_path(str(ROOT / "scripts/audit-duplexact.py"))["MODELS"]
    article = page(cache / "actPaper")
    for key, run_id, width in [("S2.T2", "act", 17), ("S2.T3", "act-content-timing", 11)]:
        run, = [x for x in atlas["runs"] if x["id"] == run_id]
        results = {r["model"]: r for r in run["rows"]}
        seen = set()
        for row in cells(article.find("figure", id=key).table)[3:]:
            if len(row) == 1:
                continue
            assert len(row) == width, (key, row)
            model = names[row.pop(0)]
            assert model not in seen
            seen.add(model)
            if key == "S2.T2":
                assert results[model]["languages"] == row.pop(0).split("/")
            assert results[model]["values"] == [number(s) for s in row], (key, model, row)
        assert seen == set(results)
    intro = text(page(cache / "actQ"))
    assert all(k in intro for k in ["qwen-audio-3.1-live", "qwen-audio-4.0-realtime-preview", "delegation off"])
    trials = json.loads((cache / "actQ.json").read_text("utf-8"))
    assert len({t["id"] for t in trials}) == len(trials)
    out = []
    for t in trials:
        if t["silence"]:
            assert t["content05"] is None
        else:
            assert 0 <= t["content05"] <= 5
        assert t["valid"] and t["bcr"] == (t["timing"] and (t["silence"] or t["content05"] >= 2.5))
        out.append([t["id"], t["behavior"], t["condition"], t["scenario"] or "—", t["language"],
                    int(t["valid"]), int(t["timing"]), t["L"], t["content05"], int(t["bcr"])])
    return out

def roark(cache, fetch):
    document = page(cache / "roarkindex")
    assert "Suite v1.4" in text(document) and "barge_in_yield_appropriateness" in text(page(cache / "roark-method"))
    table, = [t for t in document.select("table") if "Every speech-to-speech model" in text(t)]
    header, *raw = cells(table)
    assert header == ["#", "Model", "Roark score", "Task completion", "Instruction following", "Tool use",
                      "Answered", "Response time", "Time to first word", "Barge-in handling", "Human-likeness",
                      "Voice consistency", "Cost per task"]
    out, events, clocks, splits, profiles = [], [], [], [], []
    for row, tr in zip(raw, table.select("tr")[1:], strict=True):
        name, meta = list(tr.select("td")[1].stripped_strings)
        provider, date = meta.split(" · Run ")
        path = tr.select("td")[1].a["href"]
        if not re.fullmatch("/benchmarks/s2s-[a-z0-9-]+", path):
            raise ValueError(path)
        target = cache / "roarkData" / path.rsplit("/", 1)[1]
        if fetch:
            read_page(BOARD + path, target)
        detail = page(target)
        assert "Suite v1.4" in text(detail)
        fields = {}
        for h in detail.select("h3"):
            value = text(h.parent.parent.parent)[len(text(h.parent)):].split("#")[0].strip()
            fields[text(h)] = value
        task = fields["Task completion"].split()
        n = int(task[0])
        assert task[1] == "calls" and number(task[2]) == first(row[3]), (name, task)
        score = re.match(r"(\d+) / 100 ±([.\d]+)", row[2])
        assert score, row[2]
        out.append([name, provider, date, n, int(first(row[0])), "Tie" if "tied" in row[0] else "—",
                    int(score[1]), float(score[2]), *map(first, row[3:])])
        barge = fields["Barge-in handling"]
        if "Not scored" in barge:
            assert first(row[9]) is None
            passed = count = None
        else:
            count, rate, passed, total = [int(x) for x in re.findall(r"\d+", barge)]
            assert count == total and count >= 10 and first(row[9]) == rate
            assert abs(passed / count * 100 - rate) <= .501
        def values(key):
            return list(map(float, re.findall(r"\d+(?:\.\d+)?", fields[key].replace("p50", "").replace("p95", ""))))
        def triple(key):
            trials, avg, p50, p95 = values(key)
            return [trials, avg, p50, p95]
        flow, instruction, voice = [values(k) for k in ("Flow adherence", "Instruction following", "Human-likeness")]
        assert flow[0] <= n and instruction[0] <= n and instruction[1] == first(row[4]), name
        events.append([name, n, passed, count, first(row[9]),
                       *triple("Incorrect interruptions"), *triple("Overtalk"), *triple("Caller cutoffs")])
        clocks.append([name, *triple("Response time"), *triple("Time to first word"), *triple("Latency spikes")])
        profiles.append([name, *flow[:2], flow[-1], *instruction[:2], instruction[-1],
                         *voice[:2], voice[-1], *triple("Repeated-info loops")])
        panels = [cells(t) for t in detail.select("table") if cells(t)[0][0] in ("Industry", "Caller")]
        assert [p[0][0] for p in panels] == ["Industry", "Caller"]
        for h, *data in panels:
            assert h[1:] == ["Task completion", "Latency P50", "Barge-in handling"]
            splits.extend([[name, h[0], label, first(success), first(response), first(overlap)]
                           for label, success, response, overlap in data])
    return {"roark-s2s": out, "roark-overlap": events, "roark-clocks": clocks,
            "roark-judges": profiles, "roark-conditions": splits}


def ears(cache):
    summary, matrix, counts, *groups = map(cells, page(cache / "earsboard").find_all("table"))
    assert summary[0][5:7] == ["EARS-bench accuracy", "Streaming accuracy"]
    names = matrix[0][1:]
    rows = []
    for name, row in zip(names, summary[1:], strict=True):
        assert row[1] == name + " " + row[0]
        rows.append([name, int(row[0]), *row[2:5], *map(number, row[5:-1]), *map(number, row[-1].split(" / "))])
    # Check the second official publication without using it as a second observation.
    readme = [r for r in (cache / "ears").read_text("utf-8").splitlines()
              if r.startswith("|") and r.count("|") == 12][2:]
    for raw, row in zip(readme, rows, strict=True):
        cols = [x.strip().strip("*") for x in raw.split("|")[1:-1]]
        assert row[0] in cols[1] and int(cols[0]) == row[1]
        assert list(map(number, cols[4:])) == row[5:12], row[0]
    sets = {}
    for track, group in zip(counts[1:], groups, strict=True):
        assert group[0] == ["Set", "What it asks", "Metric", "Rows"]
        assert int(track[1]) == len(group) - 1
        assert sum(number(row[3]) for row in group[1:]) == number(track[2])
        for key, _, metric, size in group[1:]:
            assert metric == "Accuracy" and key not in sets
            sets[key] = (track[0], number(size))
    accuracy, calibration, incomplete = [], [], []
    for key, *scores in matrix[1:]:
        if not scores:
            current = key
            continue
        assert len(scores) == len(names)
        track, n = sets.pop(key)
        assert current == track
        pairs = []
        for model, cell in zip(names, scores, strict=True):
            measured, _, scope = cell.partition(" · ")
            if scope:
                answered, full = [int(x) for x in scope.removesuffix(" rows").split("/")]
                assert answered < full == n
                incomplete.append([model, key, answered, full])
            pairs.append(tuple(map(number, measured.split(" ECE "))))
        assert all(len(pair) == 2 for pair in pairs)
        accuracy.append([key, track, n] + [x[0] for x in pairs])
        calibration.append([key, track, n] + [x[1] for x in pairs])
    assert not sets and sum(x[2] for x in accuracy) == 15218
    for row in rows:
        assert row[-1] - row[-2] == sum(total - done for m, _, done, total in incomplete if m == row[0])
    return {"ears-summary": rows, "ears-accuracy": accuracy, "ears-calibration": calibration,
            "ears-incomplete": incomplete}


def issen(cache):
    rows = []
    for name in ("issen4", "issen"):
        row = json.loads((cache / name).read_text("utf-8"))
        assert set(row["metrics"]) == {"eot"} and row["split"] == "dev-same5-5conv"
        x = row["metrics"]["eot"]
        assert abs(x["recall"] - x["tp"] / (x["tp"] + x["fn"])) < 1e-6
        assert abs(x["fpr"] - x["fp"] / (x["fp"] + x["tn"])) < 1e-6
        rows.append([row["system"], row["split"], "EOT", *[x[k] for k in ("tp", "fn", "fp", "tn")],
                     *[round(100*x[k], 4) for k in ("recall", "fpr", "youden_j")],
                     *[round(x[k]/1000, 6) for k in ("p10_ms", "p50_ms", "p90_ms")]])
    return rows


def indic(cache):
    """Cross-check the two IndicVoices releases and the versioned detector notes."""
    def read(name):
        return (cache / name).read_text("utf-8").replace("**", "")
    def markdown(data):
        return [[s.strip() for s in x.strip("|").split("|")] for x in data.splitlines()
                if x.startswith("|") and "---" not in x]
    env, bench, model = map(read, ("ind-turn-v2", "ind-bench", "ind-det"))
    assert "1,051 evaluation episodes" in env and "v2 (Dec 8, 2026)" in env
    assert "2,210 clips" in bench and "920" in bench and "0.879" in bench
    policy = markdown(env)
    assert policy.pop(0) == ["policy", "mean reward", "cut-in rate", "median latency"]
    rules = [
        ("300 ms", "Silence 0.3 s"), ("500 ms", "Silence 0.5 s"),
        ("700 ms", "Silence 0.7 s"), ("1000 ms", "Silence 1 s"),
        ("1100 ms", "VAD 1.1 s"), ("first probability ≥ 0.5", "First p ≥ 0.5"),
        ("≥ 0.95", "p ≥ 0.95 or 1.2 s"), ("last 2 calls", "Two p ≥ 0.8 after 0.7 s or 1.2 s"),
        ("REINFORCE", "REINFORCE")
    ]
    scores = []
    for (description, reward, rate, delay), (signal, name) in zip(policy, rules, strict=True):
        assert signal in description and delay.endswith(" ms")
        scores.append([name, float(reward.replace("−", "-")), number(rate), int(delay.split()[0])/1000])
    extra = re.search(r"audio \+ text \+([.\d]+) /\s*(\d+) ms, text alone \+([.\d]+) / (\d+) ms", env)
    assert extra
    scores.extend([[n, float(r), None, int(s)/1000] for n, r, s in (
        ("Audio + text", extra[1], extra[2]), ("Text alone", extra[3], extra[4]))])
    refs = markdown(bench)
    assert refs[0][1:] == ["AUC matched", "cut-in @ 10% late (matched)", "AUC all"]
    base = []
    for (raw, auc, early, full), (contains, name) in zip(refs[1:], [
        ("duration", "Clip duration"), ("trailing-silence", "Trailing silence"),
        ("smart-turn", "Smart Turn v3.2"), ("turn-detector", "Indic detector · original INT8")
    ], strict=True):
        assert contains in raw
        base.append([name, "Main", 920, number(auc), number(early), number(full)])
    lines = markdown(model)
    assert "first int8 file" in model and "int8" in lines[0][1] and "smart-turn-v3.2" in lines[0][2]
    assert len(lines) == 12
    for i, (label, size) in enumerate([("Main", 920), ("Final", 76), ("Unseen speakers", 550)]):
        auc, early = lines[1+2*i:3+2*i]
        assert str(size) in auc[0] and "AUC" in auc[0] and "cut-in @ 10% late" in early[0]
        for index in (1, 2):
            pair = [number(auc[index]), number(early[index])]
            if i == 0:
                assert base[-index][3:5] == pair
            else:
                base.append([base[3 if index == 1 else 2][0], label, size, *pair, None])
    alt = re.search(r"replacement scores .*?AUC ([.\d]+), cut-in (\d+)%; fp32 ([.\d]+), (\d+)%", model)
    assert alt
    base.extend([["Indic detector · replacement INT8", "Main", 920, float(alt[1]), int(alt[2]), None],
                 ["Indic detector · FP32", "Main", 920, float(alt[3]), int(alt[4]), None]])
    assert "μ-law + noise at 10 dB" in model and lines[7][0] == "language"
    splits = [[lang, *map(float, a.split(" / ")), *map(float, b.split(" / "))] for lang, a, b in lines[8:]]
    main = re.search(r"hi ([.\d]+), bn ([.\d]+), mr ([.\d]+), ta ([.\d]+), te ([.\d]+), kn (0\.\d+)", model)
    hold = re.search(r"full set: smart-turn hi ([.\d]+), bn ([.\d]+), mr ([.\d]+), ta ([.\d]+); this model "
                     r"([.\d]+), ([.\d]+), ([.\d]+), (0\.\d+)", model)
    assert main and hold
    lang = [[key, float(main[i]), float(hold[i+4]) if i<=4 else None, float(hold[i]) if i<=4 else None]
            for i, key in enumerate(("hi","bn","mr","ta","te","kn"), 1)]
    return {"indic-pause-policy": scores, "indic-pause-auc": base, "indic-pause-lang": lang,
            "indic-pause-codec": splits}


def familiar(path):
    doc = page(path)
    article = text(doc)
    assert all(fragment in article for fragment in (
        "gpt-live-1.1 delegating to gpt-6-luna, reasoning off",
        "one sample per question, judged by gpt-6.1-sol",
        "750 s on MMSU/IFEval and 1,500 s on GPQA",
        "30 calls to each on 6 December 2026",
        "both kept going through every backchannel",
        "GPT-Live opened none", "under 1% of Familiar-1 replies, compared to about 3%",
        "raters split evenly", "+0.06", "1.12 s for Familiar-1, 1.04 s for GPT-Live",
        "0.09 s median", "37 ms", "258 ms median"))
    charts = [text(x) for x in doc.select("figure")]
    labels = ["Familiar-1", "GPT-Live 1.1 · Luna", "Text base (written)"]
    def extract(pattern, source=article):
        match = re.search(pattern, source)
        if not match:
            raise ValueError("Check the updated Familiar report for " + pattern)
        return [float(x) for x in match.groups()]
    results = []
    for task in ["Big Bench Audio", "MMSU", "GPQA", "IFEval"]:
        chart, = [s for s in charts if "Text base (written)" in s and task in s]
        results.append(extract(r"Familiar-1 ([.\d]+)% GPT-Live ([.\d]+)% Text base \(written\) ([.\d]+)%", chart))
    common, = extract(r"used 120 s vs. 750 s for GPT-Live; at 750 s, Familiar-1 scores (\d+\.\d+)")
    means = extract(r"four benchmarks, Familiar-1 scores ([.\d]+)% and GPT-Live ([.\d]+)%")
    answers = [[labels[0], common, results[0][0]], [labels[1], results[0][1], None], [labels[2], None, None]]
    for i, row in enumerate(answers):
        row.extend([results[0][i] if i == 2 else None, *[r[i] for r in results[1:]], means[i] if i < 2 else None])
        if i < 2:
            assert abs(sum(r[i] for r in results) / 4 - means[i]) <= .05
    def latencies(chart):
        return extract(r"Familiar-1 ([.\d]+) s GPT-Live ([.\d]+) s", chart) + extract(
            r"90th pct ([.\d]+) s vs ([.\d]+) s", chart)
    words = latencies(next(s for s in charts if "90th pct" in s and "Humans" in s))
    words.extend(extract(r"95th percentile the gap is ([.\d]+) s vs. ([.\d]+) s"))
    alternate = extract(r"same gap: ([.\d]+) s median \(([.\d]+) s p95\) for Familiar-1 vs. "
                        r"([.\d]+) s median \(([.\d]+) s p95\)")
    recovery = extract(r"median ([.\d]+) s for Familiar-1, ([.\d]+) s for GPT-Live")
    recovery.extend(extract(r"within ([.\d]+) s, against ([.\d]+) s"))
    stop = latencies(next(s for s in charts if "90th pct" in s and "sooner" in s))
    listener = extract(r"same route\): about ([.\d]+) s vs. (\d+\.\d+) s")
    timing = [[labels[i], *words[i::2], *alternate[2*i:2*i+2], *recovery[i::2],
               *stop[i::2], listener[i]] for i in range(2)]
    timing.append(["Human calls", extract(r"Humans ([.\d]+) s")[0], *[None]*9])
    interrupt = extract(r"Familiar-1 handled ([.\d]+)% of interruptions and GPT-Live ([.\d]+)%")
    early = extract(r"Familiar-1 ([.\d]+)% GPT-Live ([.\d]+)% familiar-1 vs gpt-live never talks")
    opening = [extract(r"Familiar-1 opened ([.\d]+)%")[0], 0]
    calls = [[labels[i], 30, interrupt[i], 100, early[i], opening[i], 50, ["<1", "≈3"][i]] for i in range(2)]
    retained = extract(r"27B ([.\d]+)%, 9B ([.\d]+)%, 4B ([.\d]+)%")
    timeout, = extract(r"9B, ([.\d]+)% of BBA replies ran to the time limit")
    release, = extract(r"retaining ([.\d]+)% of written text-base accuracy overall")
    scaling = [["Intermediate", size, score, timeout if size == "9B" else None]
               for size, score in zip(("4B", "9B", "27B"), reversed(retained), strict=True)]
    scaling.append(["Familiar-1", "27B", release, None])
    assert "single NVIDIA A100 80 GB GPU" in article and "with zero late rows" in article
    frames = extract(r"each (\d+) ms row executes in (\d+)–(\d+) ms \(p95: (\d+)–(\d+) ms\)")
    speed, = extract(r"running ([.\d]+)× faster than real time")
    runtime = [["Familiar-1 · 27B", "1 × A100 80 GB", *[n/1000 for n in frames], speed, 0]]
    return {"familiar-qa": answers, "familiar-timing": timing, "familiar-calls": calls,
            "familiar-conversion": scaling, "familiar-serving": runtime}



def ck_results(cache, fetch):
    """Find active result bundles via the three Cekura pages. Decode JSON only."""
    patterns = {
        "ck-page": ('{"schemaVersion":2,"generatedAt":', {"models", "results", "calls", "repeats"}),
        "ck-turn": ('{"schemaVersion":1,"generatedAt":', {"models", "results", "benchmark", "modelNotes"}),
        "ck-eq": ('{"models":', {"models", "clips", "tone", "gaps", "task"}),
    }
    bundles, datasets = {}, {}
    for name, (prefix, required) in patterns.items():
        matches = []
        for tag in page(cache / name).select("script[src]"):
            path = tag["src"]
            if not re.fullmatch(r"/_next/static/chunks/[A-Za-z0-9_-]+\.js(?:\?dpl=[A-Za-z0-9_-]+)?", path):
                continue
            target = cache / "ck" / Path(urlsplit(path).path).name
            if target not in bundles:
                if fetch:
                    read_page("https://benchmarks.cekura.ai" + path, target)
                bundles[target] = target.read_text("utf-8")
            for literal in bundles[target].split("JSON.parse('")[1:]:
                if not literal.startswith(prefix):
                    continue
                # Escaped apostrophes and double backslashes belong to the outer JS string.
                decoded = literal.replace("\\'", "'").replace("\\\\", "\\")
                result = json.JSONDecoder().raw_decode(decoded)[0]
                if required <= result.keys():
                    matches.append(result)
        assert len(matches) == 1, f"Review {name} result bundles ({len(matches)} matches)"
        datasets[name] = matches[0]
    data = datasets["ck-page"]
    assert sum(t["runs"] for t in data["results"] if t["suite"] == "all") == data["calls"]
    return {**ck_rows(data), **ck_turn(datasets["ck-turn"]),
            "cekura-eq-ratings": ck_emotion(datasets["ck-eq"])}


def ck_turn(data):
    # The public replication omits some intervals, sample sizes and coverage flags.
    def pct(row, *names):
        return [None if row.get(k) is None else round(100 * row[k], 9) for k in names]

    def seconds(value):
        return None if value is None else round(value / 1000, 9)

    def flag(value):
        return None if value is None else ("Indicative" if value else "Standard")

    panels = {"cekura-turn-overall": [
        [t["model"], t["rank"], *pct(t, "endOfTurn", "endOfTurnLo", "endOfTurnHi", "cutInHandling"),
         flag(t["cutInIndicative"])] for t in data["results"]["private"]["leaderboard"]]}
    assert len(panels["cekura-turn-overall"]) == data["benchmark"]["models"]
    assert set(data["results"]) == {"private", "public"}
    for split, frame in data["results"].items():
        panels["cekura-turn-eot-" + split] = [
            [t["model"], t["condition"], t["status"], t.get("rank"),
             *pct(t, "overall", "overallLo", "overallHi", "pauseHandling", "turnTaking"),
             seconds(t["latencyP50Ms"]), t["scored"], t["total"]] for t in frame["endOfTurn"]]
        panels["cekura-turn-cut-" + split] = [
            [t["model"], t["condition"], *pct(t, "yieldRate", "excessYield", "excessLo", "excessHi",
                                               "backchannelContinue"), seconds(t["stopP50Ms"]),
             t.get("bargeScored"), t.get("bargePlanned"), t.get("bcScored"), t.get("bcPlanned"),
             *pct(t, "coverageBarge", "coverageBc"), flag(t.get("lowCoverage"))] for t in frame["interruptions"]]
    return panels


def ck_interval(strata):
    """Replay the author's seeded, stratified bootstrap at the clip level."""
    state, mask = 7, 0xFFFFFFFF

    def sample(group):
        # Mulberry32 with unsigned 32-bit wraparound. Seed resets for each system.
        nonlocal state
        state = (state + 0x6D2B79F5) & mask
        x = ((state ^ (state >> 15)) * (state | 1)) & mask
        x ^= (x + ((x ^ (x >> 7)) * (x | 61))) & mask
        return group[((x ^ (x >> 14)) * len(group)) >> 32]

    size = sum(map(len, strata))
    draws = sorted(sum(sample(group) for group in strata for _ in group) / size for _ in range(1000))
    return draws[25], draws[974]


def ck_emotion(data):
    def mean(seq):
        return sum(seq) / len(seq)

    def pct(rate):
        return int(rate * 100 + 0.5)

    rows = []
    for model, info in data["models"].items():
        clips = [c for c in data["clips"] if c["m"] == model and c.get("ans")]
        strata = {}
        for c in clips:
            vote = mean([answer == [1, "Just right", "Yes"] for answer in c["ans"]])
            strata.setdefault(c["v"], []).append(vote)
        scores = [x for group in strata.values() for x in group]
        lo, hi = ck_interval(list(strata.values()))
        # Some voice-only clips have a reaction label without an expressiveness judgment.
        express = [pct(mean([mean([ans[1] == label for ans in c["ans"]])
                              for c in clips if not c.get("uonly")]))
                   for label in ("Too little", "Just right", "Too much")]
        tone = [r["ok"] for r in data["tone"] if r["m"] == model]
        assert len(tone) == sum(c["v"] == "voice only" for c in clips)
        # The five December additions report call completion but no gap distribution.
        task, gaps = data["task"][model]["all"], data["gaps"].get(model, {})
        if gaps:
            assert {"median", "p90", "n"} <= gaps.keys() and gaps["n"] > 0
        rows.append([info["name"], info["arch"], pct(mean(scores)), pct(lo), pct(hi), *express,
                     sum(tone), len(tone), 100 * mean(tone), task.get("complete", 0), task.get("failed", 0),
                     gaps.get("median"), gaps.get("p90"), gaps.get("n")])
    return sorted(rows, key=lambda r: -r[2])


def ck_rows(data):
    panels = {key: [] for key in (
        "cekura-ck-task", "cekura-ck-task-managed", "cekura-ck-task-counts",
        "cekura-ck-task-tools", "cekura-live-versions"
    )}
    results = {(r["model"], r["suite"]): r for r in data["results"]}
    assert len(results) == len(data["models"]) * 3 == len(data["results"])

    def families(r):
        return [r["families"][k] for k in ("Hearing", "Turn Taking", "Speaking", "Task Handling")]

    def latency(r):
        values = (r["latency" + p + "Ms"] for p in ("P50", "P90", "P95"))
        return [v / 1000 if v is not None else None for v in values]

    def outcome(r, field="overallPass"):
        return round(r[field] * 100 / r["runs"], 1)

    for model in data["models"]:
        overall, bank, health = [results[model["id"], key] for key in ("all", "banking", "healthcare")]
        assert overall["runs"] == bank["runs"] + health["runs"] == overall["scenarios"] * data["repeats"]
        for field in ("overallPass", "taskPass"):
            assert overall[field] == bank[field] + health[field]
        for row in (overall, bank, health):
            info = [model["modelId"], row["suite"], row["runs"]]
            tool = row["toolCalls"]
            panels["cekura-ck-task-counts"].append(info + [
                row["scenarios"], row["taskPass"], row["overallPass"], row["passAll"]["task"],
                row["passAll"]["overall"], *families(row), *latency(row)
            ])
            panels["cekura-ck-task-tools"].append(info + [
                tool["expected"], tool["strict"], tool["equivalent"], tool["scoredRuns"],
                tool["strictPassedRuns"], tool["equivalentPassedRuns"],
                row["infraClean"], row["integrity"]["turnsUnanswered"]
            ])
        triple = overall["passAll"]["overall"]
        price = overall["costPerMinuteUsd"]
        opening = [model[k] for k in ("name", "modelId", "setting", "voice", "turns")] + [overall["elo"]]
        if model.get("managed"):
            panels["cekura-ck-task-managed"].append(opening + [
                overall["runs"], overall["taskPass"], overall["overallPass"], overall["scenarios"],
                triple, *families(overall), *latency(overall), price
            ])
            continue
        # The public endpoint view shows rounded skill scores. Keep source precision in the count panel.
        scores = [int(x + .5) for x in families(overall)]
        pct = round(100 * triple / overall["scenarios"], 1)
        rates = [outcome(overall, "taskPass"), outcome(overall)]
        panels["cekura-ck-task"].append(opening + [
            *rates, triple, pct, *scores, *latency(overall)[:2], outcome(bank), outcome(health), price
        ])
        if model["modelId"] in ("gpt-live-1", "gpt-live-1.1"):
            panels["cekura-live-versions"].append([
                model["modelId"].replace("gpt-live-", "GPT-Live-"), overall["elo"],
                *scores, *rates, pct, triple, *latency(overall), outcome(bank), outcome(health), price
            ])
    return panels


def author_extras(cache):
    # The AV-DuplexBench website puts the overall score before the four groups.
    web = (cache / "av-board").read_text(encoding="utf8")
    rows = json.JSONDecoder().raw_decode(web.split("const systems=", 1)[1].lstrip())[0]
    result = {"avduplex-aggregate": [[label, *groups, overall] for label, overall, *groups in rows]}
    assert all(len(r) == 6 for r in result["avduplex-aggregate"])

    models = ["LingX-Live-1", "GPT-Live-1 Astra, medium", "Grok Voice 3.0",
              "Eleven Realtime v1 Max", "Gemini 3.8 Live"]
    columns = []
    for i, n in enumerate((4, 2, 3, 1)):
        svg = (cache / ("ling" + str(i))).read_text(encoding="utf8")
        labels = " ".join(BeautifulSoup(svg, "html.parser").stripped_strings)
        entries = re.findall("(" + "|".join(map(re.escape, models)) + r")\s*([\d.]+)%", labels)
        assert len(entries) == 5*n
        for pos in range(0, len(entries), 5):
            values = dict(entries[pos:pos+5])
            assert set(values) == set(models)
            columns.append(values)
    result["lingx-live-release"] = [[m, *[float(c[m]) for c in columns]] for m in models]

    def md(filename, header):
        text = (cache / filename).read_text(encoding="utf8")
        lines = text.split(header, 1)[1].splitlines()[2:]
        items = []
        for line in lines:
            if not line.startswith("|"):
                break
            items.append([c.strip().replace("**", "").replace("&#124;", "|").replace(chr(96), "")
                          for c in line.strip().strip("|").split("|")])
        assert items
        return items

    control = md("voice-probe", "| VoiceControl setting |")
    result["amphion-voicecontrol"] = [
        [*r[:-1], *[int(t.replace(",", ""))/1000 for t in r[-1].removesuffix(" ms").split(" / ")]]
        for r in control]
    sampling = md("poly-ke", "| Audio sampling |")
    result["polyplex-audio"] = [[r[0], float(r[1]), float(r[2].rstrip("%"))] for r in sampling]
    opening = []
    for row in md("duplex-qwen", "| Role | Line |"):
        if row[0]:
            role = row[0]
        opening.append([role, row[1], *[float(t.removesuffix("%").removesuffix(" s")) for t in row[2:]]])
    result["duplex-qwen-opener"] = opening
    qa, delegation, asr = md("plato", "| Split | Non-PAD Acc |")
    result["plato-duplex"] = []
    for r in (qa, delegation):
        rec, fpr = re.fullmatch(r"real: ([\d.]+)% rec @ ([\d.]+)% FPR", r[5]).groups()
        result["plato-duplex"].append([r[0], float(r[1][:-1]), float(r[2][:-1]), r[3],
                                        None if r[4] == "—" else r[4], float(rec), float(fpr)])
    assert asr[0].startswith("LibriSpeech") and "WER" in asr[-1]
    # This is a historical development replay. Never join it to the TurnBench v2 test split.
    def check_count(value, rate, total):
        count, denominator = map(int, value.replace(",", "").split("/"))
        pct = float(rate.removesuffix("%"))
        assert denominator == total and 0 <= count <= total and abs(100 * count / total - pct) < .00501
        return count, denominator, pct

    replay = []
    for name, hits, false_alarms, recall, fpr in md("trelis-barge", "| Measured pipeline |"):
        pos, n_pos, tpr = check_count(hits, recall, 347)
        neg, n_neg, fp = check_count(false_alarms, fpr, 3733)
        replay.append([name, pos, n_pos, neg, n_neg, tpr, fp])
    result["trelis-barge-dev"] = replay

    # Preserve each denominator and simultaneous measurements as reported.
    def value(cell):
        if cell == "n/a":
            return None
        return re.sub(r"(\d+(?:\.\d+)?) ms\b", lambda m: f"{float(m[1])/1000:g} s", cell)

    for key in ("trelis-text-1", "trelis-text-2", "trelis-text-nano"):
        card = (cache / key).read_text("utf8")
        gpu = "NVIDIA RTX PRO 6000 Blackwell Server Edition" if key.endswith("nano") else "NVIDIA H200 NVL"
        assert gpu in card and "Live mean ms/tick (80 ms budget)" in card
        variants = []
        for precision, _, fmt, disk, vram, match, bce, runtime in md(key, "| Variant | Path | Format |"):
            timing = re.fullmatch(r"([\d.]+) ms \(([\d.]+)x RT\)", runtime)
            assert timing and disk.endswith(" GB") and vram.endswith(" GB")
            variants.append([precision, fmt, float(disk[:-3]), float(vram[:-3]), float(match[:-1]),
                             float(bce), round(float(timing[1])/1000, 7), float(timing[2])])
        assert [r[0] for r in variants] == ["BF16", "FP8", "INT4"]
        result[key + "-precision"] = variants
        result[key + "-probes"] = [[value(metric), value(model), value(control)]
                                   for metric, model, control in md(key, "| Metric | Duplex-Text-")]
    return result


def voiceeq(path):
    # Read the STS payload only. The TTS and speech-understanding panels
    # use different scales, populations and scoring rules.
    payloads = []
    marker = '{"key":"sts","label":"STS"'
    for script in BeautifulSoup(path.read_bytes(), "html.parser", from_encoding="utf8").select("script"):
        body = script.string or ""
        if "[1," not in body or "realtime_emotion_understanding" not in body:
            continue
        stream = json.JSONDecoder().raw_decode(body, body.index("[1,"))[0][1]
        if marker in stream:
            payloads.append(json.JSONDecoder().raw_decode(stream, stream.index(marker))[0])
    board, = payloads
    factors = {f["key"]: f["rows"] for f in board["factors"]}
    order = ["overall", "realtime_emotion_understanding", "tone_emotion_attunement",
             "expressivity_robustness", "voice_naturalness", "problem_redirecting"]
    assert set(factors) == set(order)
    by_factor = [{r["model"]: float(r["score"]) for r in factors[k]} for k in order]
    for k, ratings in zip(order, by_factor):
        assert set(ratings) == set(by_factor[0]) and len(ratings) == len(factors[k])
        assert all(1 <= x <= 5 for x in ratings.values())
    return [[model, *[scores[model] for scores in by_factor]] for model in by_factor[0]]


def turnbench(cache, fetch=False):
    # The repository contains the reference panel; the live site adds submissions.
    # Only read data literals. Never run the JavaScript fetched from the board.
    names = {
        "vap": "Voice Activity Projection", "espnet_turntaking_perchannel": "ESPnet Turntaking Perchannel",
        "mimi_endpointer": "Mimi Endpointer", "espnet_turntaking": "ESPnet Turntaking",
        "wavlm_large_anchor": "WavLM Large Anchor", "wavlm_large_causal": "WavLM Large Causal",
        "vad_logistic": "VAD-only (logistic)", "wavlm_base_causal": "WavLM Base Causal",
        "kyutai_semantic_vad": "Kyutai Semantic VAD", "smart_turn_v3": "Smart Turn v3",
    }
    root = json.loads((cache / "turn-test").read_text(encoding="utf8"))
    refs = {row["model"]: row for row in root["models"]}
    assert root["split"] == "test" and root["primary_offset_s"] == .2 and set(refs) == set(names)
    page = BeautifulSoup((cache / "turn-page").read_bytes(), "html.parser", from_encoding="utf8")
    records = {}
    track = r'(?:null|\{auc:\{[^{}]*\}[^{}]*\})'
    pattern = re.compile(r'\{model:"[^"]+",[^{}]*?eot:' + track + ',int:' + track + r'\}')
    for tag in page.select("script[src]"):
        src = tag["src"]
        if not re.fullmatch(r"/_next/static/chunks/[A-Za-z0-9._~-]+\.js(?:\?[^#]*)?", src):
            continue
        path = cache / "turn-components" / urlsplit(src).path.split("/")[-1]
        if fetch:
            read_page("https://turnbench.sesame.com" + src, path)
        body = path.read_text(encoding="utf8")
        literals = pattern.findall(body)
        for task in ("eot", "int"):
            marker = task + ":{auc:"
            assert sum(marker in r for r in literals) == body.count(marker), "Review TurnBench payload format"
        for literal in literals:
            raw = re.sub(r'([,{])([a-z_0-9]+):', r'\1"\2":', literal)
            row = json.loads(re.sub(r':\.(\d)', r':0.\1', raw))
            model = row["model"]
            assert model not in records
            assert row["eot"] or row["int"], "Submission has no scored track"
            if model in refs:
                for task in ("eot", "int"):
                    assert row[task] == refs[model][task], "TurnBench repository and website disagree on " + model
            else:
                names[model] = row["display_name"]
                assert row["submitted"] and row["writeup_url"].startswith("https://")
            records[model] = row
    assert set(records) == set(names) and len(set(names.values())) == len(names)
    result = {}
    for task, counts in (("eot", (953, 1101)), ("int", (735, 11719))):
        rows = []
        for key, item in records.items():
            data = item[task]
            if data is None:  # e.g. ISSEN-EOT + Silero submits only the EOT track
                continue
            assert (data["n_positive"], data["n_negative"]) == counts
            assert set(data["auc"]) == {"0", "200", "500"}
            rows.append([names[key], *[data["auc"][at] for at in ("200", "0", "500")],
                         data["balanced_accuracy"], data["threshold"]])
        result["turnbench-v2-" + task] = sorted(rows, key=lambda row: -row[1])
    result["turnbench-v2-submissions"] = [[names[k], r["organization"], r["submitted"], r["writeup_url"]]
                                          for k, r in records.items() if k not in refs]
    return result


def collect(cache, atlas, fetch=False):
    if fetch:
        for name, url in URLS.items():
            read_page(url, cache / name)
    return {
        "duplexact-qwen-examples": duplexact(cache, atlas),
        "speko-s2s": speko(cache / "speko"),
        "hume-voiceeq-sts": voiceeq(cache / "hume-sts"),
        **author_extras(cache),
        **turnbench(cache, fetch),
        "cekura-sts-index": cekura(cache / "cekura"),
        **indic(cache), **arena(cache / "aa-arena"), **familiar(cache / "familiar"),
        **ck_results(cache, fetch), **roark(cache, fetch), **ears(cache),
        "issen-turn-dev": issen(cache),
    }


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--cache", type=Path, required=True)
    cli.add_argument("--fetch", action="store_true")
    args = cli.parse_args()
    if args.cache.resolve().is_relative_to(ROOT):
        raise ValueError("Put the cache outside the public repository")
    data = (ROOT / "atlas-data.js").read_text("utf-8")
    atlas = json.loads(data.split("globalThis.DUPLEX_ATLAS = ", 1)[1].strip().removesuffix(";"))
    panels = {t["id"]: t for t in atlas["publishedTables"]}
    actual = collect(args.cache, atlas, args.fetch)
    errors = []
    for key, fresh in actual.items():
        old = panels[key]["rows"]
        if key == "duplex-qwen-opener":
            # The card publishes seven columns. The paper adds three ablation
            # fields. audit-december-21.py independently checks all ten.
            assert len(panels[key]["columns"]) == 10 and all(len(r) == 7 for r in fresh)
            old = [r[:7] for r in old]
        if key == "cekura-ck-task":
            old, fresh = sorted(old), sorted(fresh)
        if fresh != old or any(len(r) != (7 if key == "duplex-qwen-opener" else len(panels[key]["columns"])) for r in fresh):
            errors.append((key, len(old), len(fresh), [r[0] for r in fresh if r not in old][:10]))
    for key in ("ears-accuracy", "ears-calibration"):
        assert [c[0] for c in panels[key]["columns"][3:]] == [r[0] for r in actual["ears-summary"]]
    if errors:
        raise ValueError("Review panels (name, previous rows, current rows, revised labels) " + str(errors))
    print("Verified the DuplexAct-Bench paper, plus", len(actual), "panels and",
          sum(map(len, actual.values())), "rows from public sources.")


if __name__ == "__main__":
    main()
