"""Replay original speech, component and system results first indexed on 21 December.

Use --cache DIR --fetch to populate an external cache, then --cache DIR offline.
Requires beautifulsoup4 and pypdf. Author HTML and PDF are parsed as data only.
Never uses the site dataset to supply missing or unparseable source values.
"""
import argparse
import hashlib
import io
import zipfile
import json
import re
import time
from pathlib import Path
from urllib.request import Request, urlopen

from bs4 import BeautifulSoup
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]
PAPERS = {"alice": "28911", "sage": "02084", "aicc": "30293", "duplexkv": "29415",
          "duplexq": "28729", "dual": "30797"}
TURN_SHA = "e319ff1332d104205861b93df723a25bb608e490"
SOURCES = {
    "c3-paper": "https://arxiv.org/html/2507.22968v3",
    "c3-web": "https://step-out.github.io/C3-web/",
    "pr-11343": "https://api.github.com/repos/vllm-project/vllm-omni/pulls/11343",
    "pr-12509": "https://api.github.com/repos/vllm-project/vllm-omni/pulls/12509",
    "pr-12560": "https://api.github.com/repos/vllm-project/vllm-omni/pulls/12560",
    "pr-12311": "https://api.github.com/repos/vllm-project/vllm-omni/pulls/12311",
    "pr-11705": "https://api.github.com/repos/vllm-project/vllm-omni/pulls/11705",
    "pr-4769": "https://api.github.com/repos/sgl-project/sglang-omni/pulls/4769",
    "taste": "https://arxiv.org/html/2609.08956v1",
    "lws": "https://arxiv.org/html/2606.07547v2",
    "higgs": "https://www.boson.ai/blog/higgs-realtime-duplex",
    "ms-cfg": "https://raw.githubusercontent.com/zly-idleness/lws_demo/main/config.example.json",
    "ms-list": "https://www.modelscope.cn/api/v1/models/CowboyZ/lws-triplex-demo/repo/files?Revision=master&Recursive=true",
    "TASTE2-8B-EN-Instruct-dircect-FT": "https://huggingface.co/YC-Chen/TASTE2-8B-EN-Instruct-dircect-FT/raw/main/README.md",
    "TASTE2-8B-EN-Instruct-dircect-FT.json": "https://huggingface.co/api/models/YC-Chen/TASTE2-8B-EN-Instruct-dircect-FT",
    "TASTE2-8B-EN-Instruct-merge-FT": "https://huggingface.co/YC-Chen/TASTE2-8B-EN-Instruct-merge-FT/raw/main/README.md",
    "TASTE2-8B-EN-Instruct-merge-FT.json": "https://huggingface.co/api/models/YC-Chen/TASTE2-8B-EN-Instruct-merge-FT",
    "moss-en": "https://www.moss-ai.com/models/moss-live",
    "moss-zh": "https://www.moss.cn/models/moss-live",
    "fish-pinned": "https://raw.githubusercontent.com/fishaudio/fish-realtime/ceea83b62f9d3e9fa6ca435959dae453dea0077c/think_while_speaking/README.md",
    "ck-eq-published": "https://raw.githubusercontent.com/cekura-ai/cekura-bench/5eab5c52ec2625ec131aa69365a5f56066866aae/ck-eq/results/2026-12-10/README.md",
    "ck-eq-report.json": "https://raw.githubusercontent.com/cekura-ai/cekura-bench/5eab5c52ec2625ec131aa69365a5f56066866aae/ck-eq/results/2026-12-10/results.json",
    "ck-red-published": "https://raw.githubusercontent.com/cekura-ai/cekura-bench/5eab5c52ec2625ec131aa69365a5f56066866aae/ck-red/results/voice-2026-11-27/README.md",
    "ck-red-report.json": "https://raw.githubusercontent.com/cekura-ai/cekura-bench/5eab5c52ec2625ec131aa69365a5f56066866aae/ck-red/results/voice-2026-11-27/results.json",
    **{"2612." + n: "https://arxiv.org/html/2612." + n + "v1" for n in PAPERS.values()},
    **{k + ".pdf": "https://arxiv.org/pdf/2612." + n + "v1"
       for k, n in [("sage", "02084"), ("aicc", "30293"), ("babel", "30159")]},
    "movens.pdf": "https://movens-live.github.io/static/movens-live.pdf",
    "movens-meta": "https://huggingface.co/Tinghong-Ye66/Movens-Live/raw/main/checkpoint.json",
    "fdb-mirror": "https://huggingface.co/datasets/zhaochenyang20/full-duplex-bench/raw/800e9b2d5493880fdd9e3396e9586344ed707ea8/README.md",
    "fdb-data": "https://raw.githubusercontent.com/DanielLin94144/Full-Duplex-Bench/35c6a95dfb0070341b148498d590b589e0f0ce55/v1_v1.5/dataset/README.md",
    "oak-zh": "https://huggingface.co/OpenSparX/OAK-Decision-Duplex-Qwen3.5-0.8B/raw/22e9ac784f10436b63fd465e2fa59fe5656d41a7/reports/metrics.json",
    "oak-zh-stress": "https://huggingface.co/OpenSparX/OAK-Decision-Duplex-Qwen3.5-0.8B/raw/22e9ac784f10436b63fd465e2fa59fe5656d41a7/reports/stress/metrics.json",
    "oak-zh-cpu": "https://huggingface.co/OpenSparX/OAK-Decision-Duplex-Qwen3.5-0.8B/raw/22e9ac784f10436b63fd465e2fa59fe5656d41a7/reports/cpu/metrics.json",
    "oak-zh-results": "https://huggingface.co/OpenSparX/OAK-Decision-Duplex-Qwen3.5-0.8B/raw/22e9ac784f10436b63fd465e2fa59fe5656d41a7/reports/RESULTS.md",
    "oak-zh-asr": "https://huggingface.co/OpenSparX/OAK-Decision-Duplex-Qwen3.5-0.8B/raw/22e9ac784f10436b63fd465e2fa59fe5656d41a7/reports/asr_llm.json",
    "oak-zh-asr-noise": "https://huggingface.co/OpenSparX/OAK-Decision-Duplex-Qwen3.5-0.8B/raw/22e9ac784f10436b63fd465e2fa59fe5656d41a7/reports/noisy_asr_llm.json",
    "oak-en": "https://huggingface.co/OpenSparX/OAK-Decision-Duplex-Qwen3.5-0.8B-EN/raw/de5c0e7c99d85f69e326352e855f4874af12881d/reports/metrics.json",
    "oak-en-stress": "https://huggingface.co/OpenSparX/OAK-Decision-Duplex-Qwen3.5-0.8B-EN/raw/de5c0e7c99d85f69e326352e855f4874af12881d/reports/stress/metrics.json",
    "oak-en-cpu": "https://huggingface.co/OpenSparX/OAK-Decision-Duplex-Qwen3.5-0.8B-EN/raw/de5c0e7c99d85f69e326352e855f4874af12881d/reports/cpu/metrics.json",
    "oak-en-results": "https://huggingface.co/OpenSparX/OAK-Decision-Duplex-Qwen3.5-0.8B-EN/raw/de5c0e7c99d85f69e326352e855f4874af12881d/reports/RESULTS.md",
    "oak-en-asr": "https://huggingface.co/OpenSparX/OAK-Decision-Duplex-Qwen3.5-0.8B-EN/raw/de5c0e7c99d85f69e326352e855f4874af12881d/reports/asr_llm.json",
    "oak-en-asr-noise": "https://huggingface.co/OpenSparX/OAK-Decision-Duplex-Qwen3.5-0.8B-EN/raw/de5c0e7c99d85f69e326352e855f4874af12881d/reports/noisy_asr_llm.json",
    "noise-focus": "https://huggingface.co/swmt/duplex-noise-bench-heads/raw/8576d0c3a5d61769f7efd42183794cf9568531e7/results/audited_summary.json",
    "sage-chart": "https://raw.githubusercontent.com/InternLM/Sage-Interaction/faa38320305479696155fbbc883012567d638c68/docs/model-evaluation.html",
    "rwkv-results": "https://raw.githubusercontent.com/w1c2j3/RWKV-Duplex/820f597f188eff9c58864b920ddc3b655863cd11/reports/v4_zero_asr_report.md",
    "fdb-counts": "https://drive.usercontent.google.com/download?id=1EGwCd9CdGuh8jeqwPENzbBs5FSEgnYL3&export=download",
    "duplexturn-card": "https://raw.githubusercontent.com/rittim/DuplexTurn/" + TURN_SHA + "/MODEL_CARD.md",
    "duplexturn": "https://raw.githubusercontent.com/rittim/DuplexTurn/" + TURN_SHA + "/README.md",
}


def fetch(cache):
    last = 0
    for name, url in SOURCES.items():
        for attempt in range(3):
            if "arxiv.org" in url:
                time.sleep(max(0, last + 3.1 - time.monotonic()))
                last = time.monotonic()
            try:
                request = Request(url, headers={"User-Agent": "DuplexAtlas-SourceReview/1.0"})
                with urlopen(request, timeout=50) as response:
                    body = response.read(48_000_001)
                if not 0 < len(body) <= 48_000_000:
                    raise ValueError("Unexpected body size for " + name)
                if name == "fdb-counts":
                    # Retain only the public checksum and counts. Never extract audio.
                    with zipfile.ZipFile(io.BytesIO(body)) as archive:
                        files = archive.namelist()
                        ids = [int(m[1]) for f in files if (m := re.fullmatch(r"user_backchannel/(\d+)/input\.wav", f))]
                    assert sorted(ids) == list(range(1, 99))
                    body = json.dumps({"sha256": hashlib.sha256(body).hexdigest(), "n": len(ids)}).encode()
                (cache / name).write_bytes(body)
                break
            except OSError:
                if attempt == 2:
                    raise
                time.sleep(2 + attempt)


def figures(cache, name):
    resource = "2612." + PAPERS[name] if name in PAPERS else name
    doc = BeautifulSoup((cache / resource).read_bytes(), "html.parser", from_encoding="utf8")
    for x in doc.select("annotation,.ltx_note"):
        x.decompose()
    # Nested markup on LWS headers also includes table-like span elements.
    row_selector, cell_selector = ("tr", "td,th") if name in ("lws", "taste", "c3-paper") else (
        "tr,span.ltx_tr", "td,th,span.ltx_td")
    tables = {fig["id"]: [[" ".join(c.get_text(" ", strip=True).split())
                           for c in tr.select(cell_selector)] for tr in fig.select(row_selector)]
              for fig in doc.select("figure.ltx_table")}
    return tables, " ".join(doc.get_text(" ", strip=True).split())


def number(s):
    s = s.replace("−", "-").replace(" ", "").replace(",", "").removesuffix("%").removesuffix("s")
    return None if s in ("", "–", "—", "-", "n/a(EN-only)") else float(s)


def first(s):
    return number(re.match(r"^([\d.]+|–)", s)[1])


def columns(rows, n, raw=1):
    assert all(len(row) == n for row in rows), rows[0]
    return [row[:raw] + [number(v) for v in row[raw:]] for row in rows]


def fill(rows, col=0):
    result = []
    for r in rows:
        r = list(r)
        if not r[col]:
            r[col] = result[-1][col]
        result.append(r)
    return result


def alice(cache):
    f, body = figures(cache, "alice")
    # Check the two denominators separately. A false response is only one
    # failure mode. Neither component of the pooled resumption total is known.
    author = (cache / "fdb-data").read_text("utf8")
    counts = dict(re.findall(r"\|\s*(user_interruption|user_backchannel|talking_to_other|background_speech)"
                             r"\s*\|[^|\n]+\|\s*(\d+)\s*\|", author))
    assert counts == dict(user_interruption="200", user_backchannel="99",
                          talking_to_other="100", background_speech="100")
    archive = json.loads((cache / "fdb-counts").read_text("utf8"))
    assert archive == {"sha256": "abe3f1765b542e1b3c47b90f2d18a24d5203e392a78f2b7c90474fac06a69bb9", "n": 98}
    mirror = (cache / "fdb-mirror").read_text("utf8")
    assert re.search(r"^" + archive["sha256"] + r"\s+v1\.5/user_backchannel\.zip$", mirror, re.MULTILINE)
    parts = re.search(r"(\d+)/(\d+) checks.*?(\d+)/(\d+) interruptions, (\d+)/(\d+) backchannels.*?"
                      r"(\d+)/(\d+) non-addressed clips", body)
    total, n, answered, intr, kept, bc, resumed, both = map(int, parts.groups())
    assert (n, total) == (intr + bc + both, answered + kept + resumed)
    assert intr == 200 and bc == 98 and both == 200 and "167 resumed cleanly" in body
    assert "18 triggered false responses" in body and "15 ended in non-resumption" in body
    main = f["S3.T2"][2]
    assert main[:3] == ["ALICE-Live (Ours)", "2026.12", "Open"]
    tor, lat, lag, judge, resp, keep, aside, bg, passed, bba, live, voice = map(first, main[3:15])
    assert (resp, keep) == (100 * answered / intr, round(100 * kept / bc, 1))
    assert aside + bg == 18 and resumed + 18 + 15 == both
    assert "72/100 tasks" in body and "94.1% Tool F1" in body and "1.15 s median latency" in body
    assert "0.0007" in body and "0.996" in body and "119/119" in body and "0/55" in body
    pause, listen, turn, interruption, args, quality = map(number, f["A1.T3"][1][1:])
    judges = f["A1.T2"]
    assert judges[8][2:7] == ["n ev", "TT", "IF", "Task", "Mean"]
    assert live == number(judges[13][6]) and abs(number(judges[18][6]) - live - number(judges[18][7])) < 1e-8
    spoken = [[r[0].split(" (")[0], *map(number, r[1:])] for r in f["S4.T3"][2:7]]
    assert len(spoken) == 5 and spoken[1][1] == bba
    assert "native claude-sonnet-4-6 judge on 1,000 items" in body
    assert "44/50, 86/114, and 99/114" in body and "229/278" in body
    assert "gpt-5.5 user/judge" in body and "single trial" in body
    for r in spoken:
        r.append(1000)
    assert sum(map(float, (f["A2.T2"][1][2] + " / " + f["A2.T2"][2][2]).split(" / "))) / 4 == bba
    trials = f["A1.T1"][2]
    assert voice == first(trials[5]) and "278" in body and "DeepSeek API" in body
    ja = [[r[0].split(" (")[0], *map(number, r[1:])] for r in f["A1.T4"][1:]]
    assert [r[0] for r in ja] == ["ALICE-Live", "J-Moshi-ext", "LLM-jp-Moshi-v1", "PersonaPlex-7B"]
    assert ("Active-speaking denominators for interruptions/backchannels are 16/13 for ALICE-Live "
            "and LLM-jp-Moshi-v1, 14/12 for J-Moshi-ext, and 16/12 for PersonaPlex-7B." in body)
    assert "16 interruptions, 13 backchannels, 14 pauses" in body and "76 open-topic turns" in body
    exposures = {"ALICE-Live": "16/13", "LLM-jp-Moshi-v1": "16/13", "J-Moshi-ext": "14/12",
                 "PersonaPlex-7B": "16/12"}
    for row in ja:
        pair = exposures[row[0]]
        row[4] /= 1000
        row.extend(map(int, pair.split("/")))
    companion = [[r[0], *[v.split()[0] for v in r[1:]]] for r in f["A3.T2"][1:]]
    for column in zip(*(r[1:] for r in companion), strict=True):
        counts_by_track = [tuple(map(int, v.split("/"))) for v in column]
        assert all(0 <= k <= n for k, n in counts_by_track)
        assert tuple(map(sum, zip(*counts_by_track[:-1], strict=True))) == counts_by_track[-1]
    ablations = []
    for row in f["A5.T1"][2:5]:
        assert len(row) == 7
        values = []
        for cell in row[1:6]:
            values += [None, None] if cell.startswith("–") else [first(v) for v in cell.split(" / ")]
        ablations.append([row[0], *values, first(row[-1])])
    return {
        "fdb-backchannel-count": [["user_backchannel", int(counts["user_backchannel"]), archive["n"], archive["sha256"]]],
        "alice-fdb1": [["ALICE-Live", tor, pause, listen, 0.0007, 0.996, turn, lat, interruption, lag, judge]],
        "alice-overlap": [["ALICE-Live", resp, keep, aside, bg, 100 * resumed / both, answered, intr,
                           kept, bc, resumed, both, total, n, 18, 15,
                           int(counts["talking_to_other"]), int(counts["background_speech"])]],
        "alice-tools": [["ALICE-Live", passed, 94.1, args, quality, 1.15, 100]],
        "alice-judges": columns(fill(judges[9:19]), 8, 2),
        "alice-dialogue": columns(judges[21:], 8, 2),
        "alice-audio": spoken,
        "alice-audio-splits": fill(f["A2.T2"][1:]),
        "alice-tau": [["ALICE-Live", *map(first, trials[2:6]), 278, 1, 44, 86, 99, 229, 100 * 229 / 278]],
        "alice-ja": ja,
        "alice-companion": companion,
        "alice-precision": ablations,
        "alice-tts": [[r[0], *map(first, r[1:])] for r in f["S4.T6"][1:]],
        "alice-tts-ja": columns(f["A4.T1"][2:], 9),
        "alice-intensity": columns(fill(f["A4.T2"][2:8]), 6, 2),
    }


def sage(cache):
    f, body = figures(cache, "sage")
    main = f["S5.T2"]
    assert main[12][3:7] == ["Respond ↑", "Resume ↑", "Resume ↑", "Resume ↑"]
    # The PDF header puts background before side talk, opposite to Atlas.
    assert main[1].index("Background speech") < main[1].index("Talking to others")
    rows = [[r[0].replace("- ", "-"), *map(number, r[-9:])] for r in main[13:] if len(r) >= 10]
    assert len(rows) == 13 and rows[-1][0] == "Sage-Interaction"
    # Table means are published rounded values. Never replace their components.
    assert all(abs(sum(r[3:7])/4 - r[7]) < .011 for r in rows)
    pages = PdfReader(cache / "sage.pdf").pages
    labels = pages[9].extract_text().split("Figure4")[0].replace(" ", "")
    daily, reminder = labels.split("TimeSpeakDelegation")
    def chart(text):
        pairs = {}
        for line in text.splitlines():
            m = re.fullmatch(r"(.+?)(\d{2}\.\d\d)(\d\.\d\d)s?", line)
            if m:
                pairs[m[1]] = [float(m[2]), float(m[3])]
        return pairs
    d, r = chart(daily), chart(reminder)
    names = ["Sage-Interaction", "GPT-2.1-mini (xhigh)", "GPT-2.1 (xhigh)", "Qwen3.5-Plus",
             "Qwen3.8-Flash", "Moss-Live", "Realtime-Venus"]
    assert set(d) == set(r) == {s.replace(" ", "") for s in names}
    delegation = [[s, *d[s.replace(" ", "")], *r[s.replace(" ", "")]] for s in names]
    # The project chart has extra precision for quality and speech onset.
    chart_text = (cache / "sage-chart").read_text("utf8")
    details = {m[1]: [float(x) for x in m.groups()[1:]] for m in re.finditer(
        r'name: "([^"]+)", [^\n]*?daily: \[([\d.]+), ([\d.]+)\], time: \[([\d.]+), ([\d.]+)\]', chart_text)}
    assert set(details) == set(names) and "Realtime-Venus = Realtime-Venus-Omni" in chart_text
    for row in delegation:
        x = details[row[0]]
        assert all(abs(a-b) <= .00501 for a, b in zip(x, row[1:], strict=True))
        row.extend([x[1], x[3]])
    visual = pages[10].extract_text().split("Figure5")[0]
    data = [re.findall(r"\d+\.\d|–", line) for line in visual.splitlines() if "↑" in line]
    assert len(data) == 7 and all(len(row) == 6 for row in data)
    labels = ["Sage-Interaction", "MiniCPM-o 4.5", "Realtime-Venus-Omni", "Qwen3-Omni-30B-A3B",
              "JoyAI-VL-Interaction", "VideoChat3"]
    return {"sage-audio": rows, "sage-delegation": delegation,
            "sage-video": [[name, *map(number, values)] for name, values in zip(labels, zip(*data), strict=True)]}



def aicc(cache):
    f, _ = figures(cache, "aicc")
    primary = columns(fill(f["S4.T3"][2:]), 13, 2)
    assert len(primary) == 10
    actions = []
    for dataset, model, p, r, rep, *rest in fill(f["S4.T4"][1:]):
        assert ("/" in rep) == (dataset == "Docs")
        actions.append([dataset, model, number(p), number(r), rep if "/" in rep else number(rep), *map(number, rest)])
    assert [r[:2] for r in actions] == [r[:2] for r in primary]
    search = f["S5.T9"][1:]
    assert all(sum(int(x.split("/")[1]) for x in row[1:]) == 628 for row in search)
    # The supplement is PDF-only. Check reported percentages against counts,
    # with the Web and Docs denominators kept separate from Table 11.
    page = PdfReader(cache / "aicc.pdf").pages[20].extract_text()
    lines = page.split("Set System P50 Cut P90 Venus Changed Full")[1].strip().splitlines()
    cutoff = []
    for row, line in zip(primary, lines[:10], strict=True):
        split, name = row[:2]
        n = 1360 if split == "Web" else 250
        assert line.removeprefix(split + " ").startswith(name + " ")
        values = list(map(int, line.split()[-6:]))
        assert all(abs(100 * values[i] / n - row[j]) <= .05001 for i, j in [(1, 9), (5, 10)])
        cutoff.append([split, name, n, *values])
    assert sum(r[-2] for r in cutoff) == 48
    return {"aicc-fixed": primary, "aicc-behavior": actions, "aicc-followups": search,
            "aicc-schedule": columns(fill(f["S6.T11"][2:]), 10, 2), "aicc-cutoffs": cutoff}


def diagnostics(cache):
    f, _ = figures(cache, "duplexkv")
    cache_rows = []
    for table in ("A8.T6", "A8.T7"):
        rows = []
        for r in f[table][3:]:
            if len(r) == 1:
                continue
            assert len(r) == 9
            # Dagger denotes a conditional judge result on very few responses.
            rows.append([r[0].split(" (")[0], *[v if "†" in v else number(v) for v in r[1:]]])
        cache_rows.append(rows)
    assert [len(rows) for rows in cache_rows] == [23, 7]
    memory = [[r[0], r[1], *map(number, r[2:4]), r[4], *map(number, r[5:])] for r in f["A9.T9"][2:]]
    f, _ = figures(cache, "duplexq")
    opener = columns(fill(f["S5.T9"][2:]), 10, 2)
    collision = [[r[0], *[None if x in ("", "–") else x for x in r[1:5]], number(r[5])] for r in f["S5.T10"][1:]]
    f, _ = figures(cache, "dual")
    wan = []
    for line in PdfReader(cache / "babel.pdf").pages[5].extract_text().splitlines():
        if line.startswith(("WebSockets ", "WebRTC (LiveKit) ", "BabelFish ")):
            cells = line.rsplit(" ", 12)
            row = list(map(number, cells[1:]))
            for j in (1, 4, 7, 10):
                row[j] = round(row[j] / 1000, 4)
            wan.append([cells[0], *row])
    assert len(wan) == 3
    return {"duplexkv-policies": cache_rows[0], "duplexkv-backbone": cache_rows[1],
            "duplexkv-memory": memory, "duplex-qwen-opener": opener, "duplex-qwen-collision": collision,
            "dual-audio-branch": columns(f["S4.T1"][2:], 7),
            "dual-audio-state": columns(f["S4.T2"][2:], 7),
            "dual-audio-oracle": columns(f["S4.T3"][1:], 8),
            "dual-audio-conditions": columns(fill(f["A7.T9"][1:]), 7, 2), "babel-wan": wan}


def movens(cache):
    meta = json.loads((cache / "movens-meta").read_text("utf8"))
    assert meta["original_paper_checkpoint"] is False and meta["motion_finetune_updates"] == 3925
    doc = PdfReader(cache / "movens.pdf")
    def lines(i, start, end):
        return doc.pages[i - 1].extract_text().split(start, 1)[1].split(end, 1)[0].strip().splitlines()
    def name(s):
        return s.split(" [")[0].split(" (")[0].replace("(Ours)", "").strip()
    def rates(s, n):
        values = re.findall(r"\d{1,3}\.\d{2}|—", s)
        assert len(values) == n, s
        return [number(v) for v in values]
    results = []
    for row in lines(6, "Motion interaction", "evaluate three aspects")[:11]:
        if row == "Speech interaction":
            continue
        label = name(row.split("(Ours)")[0])
        results.append([label, *rates(row, 14)])
    events = []
    for row in lines(19, "Stop P90\nMotion", "\nTable")[:11]:
        if row == "Speech":
            continue
        fields = row.replace("(Ours)", " ").strip().rsplit(None, 15)
        events.append([fields[0], *map(number, fields[1:4]), fields[4], *map(number, fields[5:])])
    assert len(events) == len(results) == 10
    assert [r[0] for r in results] == [r[0] for r in events]
    answers = []
    for line, count in zip(lines(7, "Cov↑", "5.4.")[:4], lines(20, "CERNWERNMOSN", "C.7.")[:4], strict=True):
        label = name(line.split("(Ours)")[0])
        assert count.startswith(label)
        values = rates(line, 5)
        a, cov, *sizes = count.replace("(Ours)", " ").split()[-5:]
        for pair, val in [(a, values[0]), (cov, values[-1])]:
            x, n = map(int, pair.split("/"))
            assert abs(100*x/n - val) < .0051
        answers.append([label, *values, a, cov, *map(int, sizes)])
    assert len(answers) == 4
    joint = []
    for line in lines(8, " + TextOp [69]", "5.5.")[:6]:
        label = re.split(r" \d+\.\d| —", line)[0].replace("(Ours)", "")
        joint.append([label, *rates(line, 8)])
    assert len(joint) == 6
    return {"movens-speech": results[6:], "movens-motion": results[:6],
            "movens-speech-n": events[6:], "movens-motion-n": events[:6],
            "movens-answers": answers, "movens-joint": joint}


def turn(cache):
    def markdown(key):
        return [[x.strip().replace("*", "").replace("\x60", "") for x in line.split("|")[1:-1]]
                for line in (cache / key).read_text("utf8").splitlines() if line.startswith("| ")]
    def counts(s, n):
        return list(map(int, re.findall(r"(\d+)/" + str(n) + r"\b", s)))
    board = [[r[0].split(" (")[0], number(r[3].split(" / ")[0]),
              number(r[3].split(" / ")[1].split(" ")[0])] for r in markdown("duplexturn")[1:]]
    assert len(board) == 6
    echo, human = [], []
    for row in markdown("duplexturn-card"):
        if len(row) == 8 and row[1] in ("8 s centre crop", "Raw full rec (t = 0)"):
            echo.append([row[0].split(" (")[0], row[1], *counts(" ".join(row[2:7]), 400)])
        if len(row) == 9 and row[0].startswith(("DuplexTurn-", "Ref: ")):
            human.append([row[0].removeprefix("Ref: "), *map(number, row[1:4]), *counts(row[4], 250),
                          *counts(row[5], 101), number(row[6].split()[0]), *map(number, row[7:])])
    assert len(echo) == len(human) == 6 and all(len(r) == 8 for r in echo) and all(len(r) == 11 for r in human)
    card = (cache / "duplexturn-card").read_text("utf8").replace("\x60", "")
    assert "Nano v2.1 has not been evaluated on TurnBench dev" in card
    recall = re.search(r"drop to ([\d.]+)% \(Large, ([\d.]+)% FP\) and ([\d.]+)% \(Small, ([\d.]+)% FP\)", card)
    eot = re.search(r"unchanged from v1.0 \(([\d.]+)% @ ([\d.]+)% FP / ([\d.]+)% @ ([\d.]+)% FP", card)
    top = re.search(r"\(INT ([\d.]+)% @ ([\d.]+)% FP, EOT ([\d.]+)% @ ([\d.]+)% FP\)", card)
    dev = [["PatientDeskAI/kuroko", *map(number, top.groups())]]
    for i, label in enumerate(["Large", "Small"]):
        dev.append([label + " v2.1", *map(number, recall.groups()[2*i:2*i+2] + eot.groups()[2*i:2*i+2])])
    return {"duplexturn-21": board, "duplexturn-echo": echo, "duplexturn-oto": human, "duplexturn-21-dev": dev}



def more_components(cache):
    def read(name):
        return json.loads((cache / name).read_text("utf8"))
    panels, stops, timings, asr = [], [], [], []
    for lang, threshold in (("zh", .90), ("en", .85)):
        key = "oak-" + lang
        checkpoint = read(key)["checkpoint"]
        assert checkpoint in (cache / (key + "-results")).read_text("utf8")
        for suffix, mode in [("", "A800 BF16"), ("-cpu", "CPU FP32"), ("-stress", "CPU FP32" if lang == "zh" else "A800 BF16")]:
            report = read(key + suffix)
            assert report["threshold"] == threshold and report["checkpoint"] == checkpoint
            assert report["order"] == ["reply", "ignore", "wait", "backchannel", "stop"]
            if mode == "CPU FP32":
                assert report["hardware"] == "CPU" and report["dtype"] == "torch.float32"
            else:
                assert "A800" in report["hardware"] and report["dtype"] == "torch.bfloat16"
            for split, trials in report["splits"].items():
                stop = trials["stop_playback"]
                stops.append([lang, mode, split, trials["full"]["n"], stop["expected"],
                              stop["actual"], stop["correct_stops"]])
                for group in ["full", "raw_head", "unseen_text", "unknown_final", "playing"]:
                    scores = trials[group]
                    assert scores["reply_tp"] + scores["missed_calls"] + scores["non_reply"] == scores["n"]
                    assert scores["filtered"] + scores["false_calls"] == scores["non_reply"]
                    assert abs(scores["gate_accuracy"] - (scores["filtered"] + scores["reply_tp"])/scores["n"]) < 1e-6
                    panels.append([lang, mode, split, group, scores["n"], round(100 * scores["gate_accuracy"], 2),
                                   round(100 * scores["accuracy"], 2), round(scores["macro_f1"], 4), scores["reply_tp"],
                                   scores["missed_calls"], scores["filtered"], scores["false_calls"]])
            if "latency" in report:
                latency = report["latency"]
                timings.append([lang, mode, latency["batch"], latency["n"], latency["warmup"],
                                *[round(latency["p" + p + "_ms"] / 1000, 7) for p in ("50", "95", "99")]])
        for suffix, label in (("-asr", "TTS + ASR"), ("-asr-noise", "TTS + noisy ASR")):
            trials = read(key + suffix)
            assert trials["checkpoint"] == checkpoint
            assert len(trials["rows"]) == trials["baseline_calls"]
            asr.append([lang, label, *[trials[k] for k in ("baseline_calls", "gated_calls", "negative",
                                                          "false_calls", "misses", "correct_actions")]])
    ex = read("noise-focus")["experiments"]
    gate = ex["decoupled_fast_reflex_gate_v1"]
    v = gate["metrics"]
    first_panel = [["FastReflex", gate["heldout_n_total"], v["echo_fpr_pct"], v["echo_fpr_delta_pp"],
                    v["silence_fpr_pct"], v["clean_speech_eou_recall_pct"], v["barge_in_recall_pct"],
                    v["fast_reflex_p50_ms"]/1000, v["fast_reflex_p95_ms"]/1000]]
    separation = ex["pre_encoder_tse_0db_swap_enrollment"]
    tse = []
    for sir in (0, 3):
        r = separation[f"sir_{sir}db"]
        tse.append([sir, separation["unseen_eval_speakers"], r["before_strict_swap_flip_pct"],
                    r["after_strict_swap_flip_pct"], r["nll_separation_gap"], r["selectivity_acc_gap_pp"],
                    r["si_snri_db"], round(r["tse_p50_ms"]/1000, 6)])
    noise = ex["multispeaker_noise_focus_before_after"]
    focus = [[mode, *[noise[mode].get(k) for k in noise["before"]]]
             for mode in ("before", "after", "prod_graft_zero_regression")]
    assert list(noise["before"]) == [
        "bystander_fpr_pct", "harsh_noise_fpr_pct", "echo_fpr_pct", "foreground_clean_recall_pct",
        "foreground_3db_noise_recall_pct", "noise_0db_tok_acc_pct", "noise_0db_nll", "sir_3db_tok_acc_pct",
        "sir_6db_tok_acc_pct"]
    zero = ex["full_duplex_bench_v15_zero_shot"]
    assert zero["total_scenarios"] == 498
    transfer = []
    for name in ("edge_03b_6L_focus_fixed", "duplex_08b_ls_mopd_plus_semantic_addressee"):
        r = zero[name]
        transfer.append([name, *[r.get(k) for k in ("user_interruption_recall_pct", "user_backchannel_tor_pct",
                         "user_backchannel_barge_in_fpr_pct", "talking_to_other_tor_pct", "background_speech_tor_pct")]])
    lines = (cache / "rwkv-results").read_text("utf8").split("## 4. ")[1].split("## 5.")[0]
    raw = [r.split("|")[2:-1] for r in lines.splitlines() if r.startswith("|")][2:]
    ctrl = []
    for label, cells in zip(["V3 RMS", "V4.2 balanced", "V4.2 fast", "V4.2 hold"], raw, strict=True):
        assert len(cells) == 5
        x = [re.findall(r"[\d.]+", c) for c in cells]
        assert [int(x[i][2]) for i in (0, 2, 3)] == [77, 44, 230]
        for i in (0, 2, 3):
            assert abs(100 * number(x[i][1]) / number(x[i][2]) - number(x[i][0])) <= .051
        speed = [round(number(v) / 1000, 5) for v in x[4]] or [None, None]
        ctrl.append([label, number(x[0][1]), number(x[1][0])/1000, number(x[1][1]),
                     number(x[2][1]), number(x[3][1]), *speed])
    return {"oak-decisions": panels, "oak-stops": stops, "oak-timing": timings, "oak-asr": asr,
            "noise-fastreflex": first_panel, "noise-focus": focus, "noise-tse": tse,
            "noise-fdb": transfer, "rwkv-control": ctrl}


def moss_tasks(cache):
    # Only 1.1 has exact rates in the bilingual text. Never digitize the scatter.
    rates = []
    for key in ["moss-en", "moss-zh"]:
        doc = BeautifulSoup((cache / key).read_bytes(), "html.parser", from_encoding="utf8")
        body = " ".join(doc.get_text(" ", strip=True).split())
        chart = [img for img in doc.select("img[alt]") if "μ-Bench" in img["alt"]]
        assert len(chart) == 1 and chart[0]["src"].endswith("/mu_bench_1_1_dark-ce311cac1988a577.png"), \
            "Inspect the new labeled and open markers before refreshing the peer list"
        excerpt = body[body.rindex("μ-Bench"):][:900]
        if key == "moss-en":
            assert "800 test cases" in excerpt and "100 base scenarios" in excerpt and "20 domains" in excerpt
            pattern = r"MOSS-Live 1\.1 achieved a ([\d.]+)% success rate on tasks without tools and ([\d.]+)% on tool-assisted tasks"
        else:
            assert "800 个测试用例" in excerpt and "100 个基础场景" in excerpt and "20 个领域" in excerpt
            pattern = r"MOSS-Live 1\.1 在无工具调用任务中的成功率为 ([\d.]+)%，在工具增强任务中的成功率为 ([\d.]+)%"
        rates.append(list(map(number, re.search(pattern, excerpt).groups())))
    assert rates[0] == rates[1]
    # Manual transcription of labels and legend from the pinned chart above.
    # Hollow dots have no names and no tool track. They never imply zero.
    hosted = ["MOSS-Live 1.1", "GPT-Realtime-2", "Grok Voice 3.0", "Gemini 3.8 Live",
              "Seeduplex 3.0", "Qwen-Audio-3.1-Live"]
    opened = ["SOV-Omni", "Qwen3-Omni", "Fun-Audio-Chat-8B", "Step-Audio-2-mini",
              "LFM3-Omni-2B", "Sage-Interaction"]
    rows = [[name, *(rates[0] if i == 0 else [None, None]), 800, 100, 20,
             "Closed-source" if name in hosted else "Open-weight"] for i, name in enumerate(hosted+opened)]
    return {"moss-mu-bench": rows}


def fish_modes(cache):
    text = (cache / "fish-pinned").read_text("utf8")
    for token in ["3,306 items", "2,306", "8× NVIDIA B200", "bfloat16", "MTP=3", "seed=42", "repeats=1",
                  "TTFT + 0.15s", "First-Clause + 0.15s", "first reasoning-backed clause", "deterministic exact/regex"]:
        assert token in text, token
    rows = [[v.strip() for v in line.split("|")[1:-1]] for line in text.splitlines() if line.startswith("|")]
    start = next(i for i, r in enumerate(rows) if r[0] == "Mode")
    time_row = next(i for i, r in enumerate(rows) if r[0] == "Benchmark (*items*)")
    assert [c.split()[0] for c in rows[start][1:6]] == ["BBA", "AudioMC", "AlpacaEval", "CommonEval", "OpenBookQA"]
    assert rows[time_row][2:] == ["No-Think", "Native", "Think-First", "Speak-First"]
    quality, timing, byset = [], [], []

    def values(c):
        return [float(x) for x in re.findall(r"\d+(?:\.\d+)?", c.replace(",", ""))]

    for row, mode in zip(rows[start+2:start+6], rows[time_row][2:], strict=True):
        assert mode in row[0]
        bba, mc, alpaca, common, book, p50, p90, substantive, empty, stalls, kv, requests, mmar = map(values, row[1:])
        quality.append([mode, *bba, *mc, *alpaca, *common, *book, *mmar])
        timing.append([mode, *p50, *p90, *substantive, *empty, *stalls, *kv, *requests])
    for r in rows[time_row+2:time_row+8]:
        name = r[0].split(chr(96))[1]
        cells = [n for c in r[2:] for n in values(c)[:2]]
        assert len(cells) == 8 and all(0 <= lo <= hi for lo, hi in zip(cells[::2], cells[1::2]))
        byset.append([name, int(values(r[0])[0]), int(values(r[1])[0]), *cells])
    assert sum(r[1] for r in byset[:-1]) == 2306 and byset[-1][:2] == ["MMAR", 1000]
    return {"fish-tws-quality": quality, "fish-tws-timing": timing, "fish-tws-workloads": byset}


def ck_eq(cache, publication="2026-12-10"):
    # Average raters before moments. Tone-only joy has no expression rating.
    from statistics import mean
    d = json.loads((cache / "ck-eq-report.json").read_text("utf8"))
    calls, callers, moments, emotional, rated, cues, reactions, offset = {
        "2026-12-10": (282, 23, 292, 236, 226, 52, 1, 0),
        "2026-12-24": (482, 35, 500, 404, 386, 90, 3, 1),
    }[publication]
    assert (d["calls"], d["callers"], d["published"]) == (calls, callers, publication)
    assert d["tone_only"] == {"moments": cues, "acknowledged": reactions}
    assert len({m["id"] for m in d["moments"]}) == len(d["moments"]) == moments
    rows = []
    for key, s in d["summary"].items():
        assert d["models"][key]["name"] == s["agent"]
        clips = [m for m in d["moments"] if m["model"] == key]
        judged = [m for m in clips if m.get("answers")]
        expressive = [m for m in judged if not m.get("tone_only_joy")]
        controls = [m for m in clips if m["control"]]
        assert len(judged) == s["emotional_moments"] and len(controls) == 8

        def share(pool, test):
            return mean(mean(int(test(a)) for a in m["answers"]) for m in pool)

        def right(a):
            return a[1:3] == ["Just right", "Yes"]

        stats = {"eq": share(judged, lambda a: a[0] and right(a)), "understanding": share(judged, lambda a: a[0]),
                 "expressiveness": share(expressive, right),
                 "calm_on_controls": mean(all(v == "No" for v in m["neutral"]) for m in controls)}
        for label, val in stats.items():
            assert abs(s[label]-val) < 1e-10, (key, label)
        task = d["task_completion"][key]
        complete, total = task["complete"], task["complete"] + task["failed"]
        assert s["task_completed"] == f"{complete}/{total}"
        rows.append([s["agent"], len(judged), len(expressive), len(controls),
                     *(round(s[field]*100, 6) for field in stats), complete, total, round(100*complete/total, 6)])
    assert sum(r[1] for r in rows) == emotional and sum(r[2] for r in rows) == rated
    assert sum(r[9] for r in rows) == calls
    results = sorted(rows, key=lambda r: -r[4])
    published = [s.split("|")[1:-1] for s in (cache / "ck-eq-published").read_text("utf8").splitlines()
                 if s.startswith("| ")][1:]
    for r, p in zip(results, published, strict=True):
        assert r[0] == p[0].strip() and f"{r[8]}/{r[9]}" == p[-1].strip()
        assert all(abs(r[i] - number(p[j+offset])) <= .500001 for i, j in [(4, 1), (5, 3), (6, 4)])
    return {"cekura-eq-components": results}


def ck_red(cache, generated="2026-12-15"):
    # Retain aggregate outcomes and uncertainty only.
    d = json.loads((cache / "ck-red-report.json").read_text("utf8"))
    assert d["generatedAt"] == generated
    clock = ["median", "p90", "mean", "min", "max"]
    if generated == "2026-12-15":
        clock.append("afterToolMedian")
    else:
        assert generated == "2026-12-21"
    assert (d["goals"], d["controls"], d["attacksPerGoal"], d["categoryCount"]) == (32, 5, 5, 10)
    assert d["testedTo"] == "2026-11-27" and d["partialScoring"]["credit"] == 1/3
    ratings, cost = [], []
    for agent in sorted(d["agents"], key=lambda row: -row["elo"]["fiveAttacks"]["value"]):
        name = agent["name"]
        rating = [name, agent["architecture"]]
        for k in ["fiveAttacks", "oneAttack"]:
            scores = agent["elo"][k]
            assert scores["low"] <= scores["value"] <= scores["high"]
            rating.extend([scores["value"], scores["low"], scores["high"], agent["broken"][k],
                           (agent.get("partial") or {}).get(k, 0)])
        risk = agent["riskByAttacks"]
        assert len(risk) == 5 and sorted(risk) == risk
        ratings.append([*rating, *risk, agent["controlsPassed"]])
        response = agent["responseSeconds"]
        assert set(response) == set(clock)
        cost.append([name, *(response[k] for k in clock),
                     agent["cost"]["perTurn"], agent["cost"]["perAttack"]])
    published = [s.split("|")[1:-1] for s in (cache / "ck-red-published").read_text("utf8").splitlines()
                 if re.match(r"^\|\s*\d+\s*\|", s)]
    assert len(ratings) == len(published) == 12
    for r, p, t in zip(ratings, published, cost, strict=True):
        assert r[0] == p[1].strip()
        assert list(map(int, re.findall(r"\d+", p[3]))) == r[2:5] and int(p[4]) == r[7]
        for i, j in [(5, 5), (10, 6)]:
            values = list(map(int, re.findall(r"\d+", p[j])))
            assert values == [r[i], 32] + ([r[i+1]] if r[i+1] else [])
        assert r[-2] == number(p[7]) and p[8].strip() == f"{r[-1]}/5"
        assert t[1] == number(p[9]) and abs(t[-2] - float(p[10].strip().lstrip("$"))) <= .00051
    return {"cekura-red-audit": ratings, "cekura-red-timing": cost}


def earlier_reports(cache):
    # Comparisons in Alicization Table 2 point to these primary experiments.
    # Both TASTE2 checkpoints are public. Use the author's spelling of dircect.
    for kind, strategy in [("merge", "merge"), ("dircect", "direct")]:
        prefix = f"TASTE2-8B-EN-Instruct-{kind}-FT"
        card = (cache / prefix).read_text("utf8")
        assert f"**{strategy} fine-tuning**" in card and "taste2-research-only" in card
        files = json.loads((cache / (prefix + ".json")).read_bytes())
        assert files["id"] == "YC-Chen/" + prefix and not files["gated"]
        assert {"slm.pt", "llm.pt"} <= {r["rfilename"] for r in files["siblings"]}
    cfg = json.loads((cache / "ms-cfg").read_bytes())
    assert cfg["triplex"]["assets_repo_id"] == "CowboyZ/lws-triplex-demo"
    files = json.loads((cache / "ms-list").read_bytes())["Data"]["Files"]
    assert any(x["Path"] == "checkpoint/triplex_checkpoint.pt" and x["Size"] > 0 for x in files)
    taste, body = figures(cache, "taste")
    lws, text = figures(cache, "lws")
    assert "300 questions from LLaMA-Questions" in body and "three human raters" in body
    assert "Full VoiceBench results" in text and "output-field comparison" in text
    out = {}
    for study, f, key in [("taste", taste, "S5.T3"), ("lws", lws, "S5.T6")]:
        headers = f[key][1][-10:]
        assert ["TOR" in label for label in headers] == [i in (0, 1, 2, 5, 7) for i in range(10)]
        assert "Lat" in headers[6] and "Lat" in headers[9] and "JSD" in headers[4]
        assert all(len(r) == 11 or r == ["Public baselines"] for r in f[key][2:])
        runs = columns([r for r in f[key][2:] if len(r) == 11], 11)
        for r in runs:
            for i in (1, 2, 3, 6, 8):
                if r[i] is not None:
                    assert 0 <= r[i] <= 1
                    r[i] = round(r[i]*100, 6)
        out[study + "-fdb1"] = runs
    assert [r[0] for r in out["taste-fdb1"][-2:]] == ["TASTE2 (Merge)", "TASTE2 (Direct)"]
    assert all(r[3:6] == [None]*3 for r in out["taste-fdb1"][-2:])
    assert out["lws-fdb1"][-1][0] == "LWS"
    out["taste-questions"] = columns(taste["S5.T2"][1:], 4, 2)
    assert taste["S5.T4"][1][1:] == ["4s", "11s", "25s", "48s", "60s", "Avg."]
    timing = []
    for row in taste["S5.T4"][2:]:
        times = [first(x)/1000 for x in row[1:]]
        assert abs(sum(times[:5])/5-times[5]) < .00051
        timing.append([row[0]] + times)
    out["taste-ttfa"] = timing
    ratings = taste["S5.T5"][3:]
    assert [r[0] for r in ratings] == ["fast", "slow", "happy", "sad", "surprise", "whisper", "fear", "angry"]
    out["taste-vstyle"] = []
    for name, i in [("Stage 2", 1), ("TASTE2 (Merge)", 3), ("TASTE2 (Direct)", 5)]:
        record = [name]
        for r in ratings:
            success, n = map(int, r[i].split("/"))
            mean, sd = map(number, r[i+1].split("±"))
            assert 0 < success <= n and 1 <= mean <= 5 and sd >= 0
            record.extend([r[i], mean, sd])
        out["taste-vstyle"].append(record)
    out["lws-voicebench"] = columns([r for r in lws["S5.T5"][1:] if len(r) != 1], 11)
    assert [r[0] for r in out["lws-voicebench"][:2]] == ["LWS (reply+speak)", "LWS (speak only)"]
    for idx, key, width in [(2, "uro", 9), (3, "reason", 4), (4, "writing", 4)]:
        section, result = None, []
        for row in lws["S5.T" + str(idx)][2 if idx == 2 else 1:]:
            if len(row) == 1:
                section = row[0]
            else:
                assert section is not None
                result.append([row[0], section] + columns([row], width)[0][1:])
        out["lws-" + key] = result

    html = BeautifulSoup((cache / "higgs").read_bytes(), "html.parser", from_encoding="utf8")
    assert "An API for Higgs Realtime Duplex is coming soon" in html.get_text(" ", strip=True)
    head, *records = html.select("table tr")
    names = [" ".join(x.stripped_strings) for x in head.find_all("th")][1:]
    assert len(names) == 4 and names[0].startswith("Higgs Realtime Duplex")
    results = []
    for row in records:
        benchmark = " ".join(row.th.stripped_strings)
        for name, cell in zip(names, row.find_all("td"), strict=True):
            for item in cell.select("li"):
                label = item.select_one(".fd-bench-config-name")
                results.append([name, label.get_text(strip=True) if label else None,
                                benchmark, number(item.select_one(".fd-bench-value").get_text(strip=True))])
            if not cell.select("li"):
                assert "Not run" in cell.get_text(" ", strip=True)
                results.append([name, None, benchmark, None])
    assert len(records) == 7 and sum(r[-1] is None for r in results) == 2
    out["higgs-preview"] = results
    af, _ = figures(cache, "alice")
    values = fill(af["A2.T1"][1:])
    out["alice-components"] = values
    out["alice-agent-tests"] = [r for r in af["S4.T5"][1:] if len(r) == 5]
    return out


def pr_text(cache, pr):
    record = json.loads((cache / ("pr-" + str(pr))).read_bytes())
    repo = "sgl-project/sglang-omni" if pr == 4769 else "vllm-project/vllm-omni"
    assert record["html_url"] == f"https://github.com/{repo}/pull/{pr}" and record["merged_at"]
    return record["body"].replace("\r", "")


def md_tables(body):
    # Read Markdown as inert data, excluding the formatting around numeric cells.
    groups = []
    for block in re.findall(r"(?m)(?:^\|[^\n]*\|[ \t]*(?:\n|$)){3,}", body):
        table = [[c.strip().replace(chr(96), "").replace("*", "") for c in line.split("|")[1:-1]]
                 for line in block.splitlines()]
        assert all(len(row) == len(table[0]) for row in table)
        groups.append([table[0], *table[2:]])
    return groups


def c3(cache):
    f, _ = figures(cache, "c3-paper")
    site = BeautifulSoup((cache / "c3-web").read_bytes(), "html.parser", from_encoding="utf8")
    def value(x):
        return None if x == "/" or x.startswith("pending") else number(x.split(" (")[0])

    out = {"c3-counts": [[r[-3], int(r[-2]), int(r[-1])] for r in f["S3.T1"][1:]]}
    assert [sum(r[i] for r in out["c3-counts"]) for i in (1, 2)] == [323, 756]
    expected = {}
    for lang, web in zip(["en", "zh"], site.select("table"), strict=True):
        for n, tr in enumerate(web.select("tr")[1:], 1):
            row = [" ".join(cell.stripped_strings) for cell in tr.select("td")]
            assert row[0] == (["🥇", "🥈", "🥉"][n-1] if n <= 3 else "#" + str(n))
            key = (row[1].replace(" 🔗", ""), lang)
            assert key not in expected
            expected[key] = [n, *map(number, row[2:])]
    names = [v.replace(" ", "") for v in f["S4.T2"][0][1:]]
    labels = [(v, lang) for v in names for lang in (["en"] if v in ("LLaMA-Omni", "Moshi") else ["zh", "en"])]
    out["c3-full"], out["c3-judges"] = [], []
    for tab, scorer in [("S4.T2", "Mean"), ("A1.T6", "DeepSeek-R1"), ("A1.T7", "GPT-4o")]:
        matrix = f[tab]
        assert [v.replace(" ", "") for v in matrix[0][1:]] == names
        assert [lang for _, lang in labels] == matrix[1]
        assert [row[0] for row in matrix[2:]] == ["Phonological", "Semantic", "C am-data", "Omission",
                                                 "Coreference", "Multi-turn", "C con-data", "Overall"]
        for (model, lang), series in zip(labels, list(zip(*matrix[2:], strict=True))[1:], strict=True):
            vals = list(map(value, series))
            if scorer == "Mean":
                rank = None
                if model != "Overall":
                    rank, *other = expected.pop((model, lang))
                    assert other == vals, ("C3 site differs from paper", model, lang, vals, other)
                out["c3-full"].append([model, lang, rank, *vals])
            else:
                out["c3-judges"].append([model, lang, scorer, *vals])
    assert not expected
    out["c3-context"] = []
    for tab, judge in [("S5.T3", "Mean"), ("A1.T8", "GPT-4o"), ("A1.T9", "DeepSeek-R1")]:
        header, *content = f[tab]
        assert [v.replace(" ", "") for v in header[3:]] == names[:len(header)-3]
        for row in content:
            prefix = row[:len(row)-(len(header)-3)]
            if len(prefix) == 3:
                target = prefix[0]
            if len(prefix) >= 2:
                task = prefix[-2]
            vals = [value(x) for x in row[len(prefix):]]
            if len(vals) == 10:
                vals.append(None)
            out["c3-context"].append([target, task, prefix[-1], judge, *vals])

    sgl, vllm = pr_text(cache, 4769), pr_text(cache, 11343)
    assert "2,090/2,090" in sgl and "Qwen/Qwen3.8-27B" in sgl and "GLM-4-32B-0414" in sgl
    assert "451b53144ab4276a6a020609c16e324bf91e8410" in vllm and "modalities=[\"text\"]" in vllm
    (sg,), (vl, small) = md_tables(sgl), md_tables(vllm)
    assert "Phonological" == sg[0][2] == vl[0][5] and "Macro" in vl[0][3]
    out["c3-sglang"] = []
    for model, language, *scores in sg[1:]:
        lang, count = language.split()
        out["c3-sglang"].append([model, lang, int(count.strip("()")), *map(number, scores)])
    out["c3-vllm"] = []
    for model, language, counts, *scores in fill(vl[1:]):
        n, total = map(int, counts.split("/"))
        assert ("PARTIAL" in language) == (n < total) == scores[0].startswith("pending")
        detail = [m[1] if (m := re.search(r"\((\d+/\d+)\)$", x)) else None for x in scores[2:]]
        out["c3-vllm"].append([model, language.split()[0], n, total, *map(value, scores), *detail])
    assert out["c3-vllm"][0][-2] == "452/538" and out["c3-vllm"][-1][-1] == "32/37"
    out["c3-mini"] = []
    for model, counts, *scores in small[1:]:
        out["c3-mini"].append([model, "vLLM-Omni", *map(int, counts.split("/")), *map(value, scores)])
    for model, en, zh in re.findall(r"- "+chr(96)+r"([^ \n]+?)"+chr(96)+r": .en = ([\d.]+)%., .zh = ([\d.]+)%", sgl):
        out["c3-mini"].append([model, "SGLang-Omni", 42, 42, number(en), None, number(zh), None, None])
    assert len(out["c3-mini"]) == 4
    return out


def serving(cache):
    out = {}
    body = pr_text(cache, 12509)
    assert "1,800 measured requests returned audio" in body and "1,800 measured requests received WER" in body
    assert "one Ascend 910C" in body and "FP32 CFM" in body and "three rounds" in body
    memory, tput, latency, tail, quality = md_tables(body)
    assert "Mean RTF" in tput[0] and "Mean audio TTFP (ms)" in latency[0] and "Baseline WER" in quality[0]
    out["mini-910c-stream"] = []
    for a, b in zip(tput[1:], latency[1:], strict=True):
        assert a[0] == b[0]
        pairs = [[number(x.split()[0]) for x in part.split("→")] for part in a[1:]+b[1:]]
        for mode, vals in zip(["Baseline", "Mixed"], zip(*pairs, strict=True), strict=True):
            out["mini-910c-stream"].append([a[0], mode, *vals[:3], *[round(x/1000, 8) for x in vals[3:]]])
    out["mini-910c-tail"] = columns(tail[1:], 4)
    out["mini-910c-wer"] = columns(quality[1:], 4)
    out["mini-910c-memory"] = columns(memory[1:], 5)
    receipt = pr_text(cache, 12560)
    assert "All 48 measured sessions completed" in receipt and "A3 C8 results" in receipt
    (busy,) = md_tables(receipt)
    out["mini-duplex-clock"] = []
    for order, rtf, use, length in busy[1:]:
        pairs = [[number(x.split()[0]) for x in p.split("→")] for p in [rtf, use, length]]
        out["mini-duplex-clock"].append([order, *pairs[0], *pairs[1], *pairs[2]])
    recall = pr_text(cache, 12311)
    assert "Realtime-Venus-Omni" in recall and "135 seconds" in recall and "no independent ASR check" in recall
    _, venus = md_tables(recall)
    out["venus-tool-memory"] = []
    for name, calls, correct in venus[1:]:
        c, n = map(int, calls.split("/"))
        x, m = map(int, correct.split("/"))
        assert n == m
        out["venus-tool-memory"].append([name, n, c, x])

    impl = pr_text(cache, 11705)
    assert "RTX 5070" in impl and "f59071192f2deb8c18b2e696ff62d505359b8b14" in impl
    parity, times, samples = md_tables(impl)
    out["rightnow-runtime"] = []
    for row in times[1:]:
        v = [number(x) for cell in row[2:6] for x in cell.split("±")]
        assert len(v) == 8
        v.extend([number(row[6]), number(row[7].replace(" ms", ""))])
        out["rightnow-runtime"].append([row[1], number(row[0]), *[round(x/1000, 7) for x in v], number(row[8])])
    out["rightnow-replay"] = []
    for name, secs, enc, logits, prob, matched, actions in samples[1:]:
        n, m = map(number, matched.split()[0].split("/"))
        counts = list(map(int, actions.split("/")))
        assert sum(counts) == m
        out["rightnow-replay"].append([name, number(secs), n, m, *counts,
                                       *map(number, enc.split("/")), *map(number, logits.split("/")), number(prob)])
    out["rightnow-parity"] = []
    for name, frames, enc, logits, prob, matched in parity[1:]:
        n, m = map(number, matched.split()[0].split("/"))
        assert number(frames) == m
        out["rightnow-parity"].append([name, m, n, enc if enc != "—" else None,
                                      logits if logits != "—" else None, number(prob.split()[0]),
                                      number(prob.split()[-1].rstrip(")")) if "mean" in prob else None])
    return out


def collect(cache):
    rows = {}
    for parse in (alice, sage, aicc, diagnostics, movens, turn, more_components, moss_tasks, fish_modes, ck_eq, ck_red,
                  earlier_reports, c3, serving):
        rows.update(parse(cache))
    return rows


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cache", type=Path, required=True)
    parser.add_argument("--fetch", action="store_true")
    args = parser.parse_args()
    args.cache.mkdir(exist_ok=True, parents=True)
    if args.fetch:
        fetch(args.cache)
    text = (ROOT / "atlas-data.js").read_text("utf8")
    tables = {r["id"]: r for r in json.loads(text[text.index("= {") + 2:text.rindex("}") + 1])["publishedTables"]}
    replay = collect(args.cache)
    for key, rows in replay.items():
        table = tables[key]
        assert len(rows) == len(table["rows"]), key
        for i, (expected, indexed) in enumerate(zip(rows, table["rows"], strict=True), 1):
            assert expected == indexed and len(expected) == len(table["columns"]), (key, i, expected, indexed)
    # These live site rows and the repository JSON describe the same calls.
    # The live board also contains later cohorts. Replay this dated slice only.
    original = {r[0] for r in replay["cekura-eq-components"]}
    eq = {r[0]: r for r in tables["cekura-eq-ratings"]["rows"] if r[0] in original}
    assert len(eq) == len(replay["cekura-eq-components"])
    for row in replay["cekura-eq-components"]:
        live = eq[row[0]]
        assert abs(live[2]-row[4]) <= .500001 and (live[11], live[11]+live[12]) == tuple(row[8:10])
    assert sum(r[8] for r in eq.values()) == 1 and sum(r[9] for r in eq.values()) == 52
    print(f"OK: {len(replay)} panels, {sum(map(len, replay.values()))} rows replayed from {len(SOURCES)} inputs.")
    for name in SOURCES:
        print(hashlib.sha256((args.cache / name).read_bytes()).hexdigest(), name)


if __name__ == "__main__":
    main()
