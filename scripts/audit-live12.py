"""Recheck OpenAI's December 18 launch charts and the linked Sierra trials.

Use --cache with live12.html and tau/<submission>/benchmark-*.json, or read
the public endpoints. The chart payload is decoded as JSON, never executed.
"""
from argparse import ArgumentParser
from collections import Counter
import json
from pathlib import Path
import re
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
LAUNCH = "https://openai.com/index/introducing-gpt-live-1-2/"
SUBMISSION = "gpt-live-1-2_openai_2026-12-13"
VOICE = ("gpt", "old", "quip", "gemini", "duplex", "live", "grok", "inkling", "muse")
VIDEO = ("gpt", "duplex", "gemini", "inkling", "tml")
NAMES = ("GPT-Live-1.2 (Astra 6.3)", "GPT-Live-1.1 (Astra 6.0)", "GPT-Live-1.2 Quip (Astra 6.3)",
         "Gemini 4 Live (High)", "Gemini Live Duplex 1 (Medium)", "Gemini Live 1 (High)",
         "Grok Voice 3.0", "Inkling Interaction (Inkling 2)", "Muse Realtime Voice")


def check(test, message):
    if not test:
        raise ValueError(message)


def charts(html):
    # The React server component serializes the two Vega-Lite datasets.
    text = html.replace(r'\"', '"')
    datasets = [json.JSONDecoder().raw_decode(text, m.end())[0]
                for m in re.finditer(r'"datasets":\{"scores":', text)]
    check(len(datasets) == 2, "Review the set of release charts")
    video, voice = datasets
    check([r["label"] for r in voice] == ["τ-Voice 2.0", "τ-Voice 2.0", "τ-Entity",
                                         "Full-Duplex-Bench 1.5", "Full-Duplex-Bench 1.5"], "Voice order")
    check([r["label"] for r in video] == ["ProactiveVideoQA²", "Charades²", "RepCount-A²",
                                         "OmniInteract", "AV-SpeakerBench⁴"], "Video order")
    for rows, words in [(voice, ("multilingual", "English", "pass³", "backchannels", "background speech")),
                        (video, ("PAUC@0.5", "temporal IoU", "±1", "IA-QTF1", "multiple-choice"))]:
        check(all(word in r["measure"] for word, r in zip(words, rows)), "Changed metric or population")
    for keys, rows, names in [(VOICE, voice, NAMES), (VIDEO, video, (
            NAMES[0], NAMES[4], NAMES[3], "Inkling Interaction", "TML-Interaction-Small"))]:
        for r in rows:
            for key, name in zip(keys, names):
                title = r[key + "Title"].replace(r"\n", " ").replace("\n", " ").rstrip("¹")
                check(title == name, f"Check {key} title {title!r}")
                check(r[key] is None or (type(r[key]) in (int, float) and 0 <= r[key] <= 100), name)
                check(r.get(key + "Note", "") in ("", "*"), "Unexpected footnote")
    subset = re.search(r"WEB\+EGO subset of ProactiveVideoQA\. On the same subset, GPT-Live-1\.2 scores ([\d.]+)%", html)
    check(subset, "ProactiveVideoQA scope changed")
    audio, vision = [], []
    for key, label in zip(VOICE, NAMES):
        marks = [code for r, code in zip(voice, ["τ-M", "τ-EN", "Entity", "FDB-A", "FDB-B"])
                 if r.get(key + "Note") == "*"]
        audio.append([label, *[r[key] for r in voice], ", ".join(marks) or None])
    for key in VIDEO:
        name = video[0][key + "Title"].rstrip("¹")
        values = [r[key] for r in video]
        partial = float(subset[1]) if key == "gpt" else None
        if key == "gemini":
            partial, values[0] = values[0], None
        vision.append([name, *values, partial])
    return {"live12-voice": audio, "live12-video": vision}


def totals(submission, entity):
    frame, trials = submission["frame"], submission["trials"]
    check((frame["benchmark_version"], frame["revision"], frame["trials"]) ==
          ("voice-v2", "regional-release-data-v16", [0]), "Unexpected multilingual frame")
    scheduled = Counter((c["language"], c["domain"], t) for c in frame["cells"] for t in c["canonical_task_ids"])
    observed = Counter((t["language"], t["domain"], t["canonical_task_id"]) for t in trials)
    check(len(frame["cells"]) == 18 and all(len(c["canonical_task_ids"]) == 50 for c in frame["cells"])
          and len(trials) == len(scheduled) == 900 and scheduled == observed, "Changed task scope")
    check(all(t["status"] == "scored" and t["reward"] in (0, 1) and t["trial"] == 0 for t in trials),
          "Review missing, repeated or partially credited trials")
    passed = sum(t["reward"] for t in trials)
    en = [t for t in trials if t["language"] == "en"]
    check(len(en) == 150 and abs(submission["summary"]["score"] - passed / len(trials)) < 1e-10, "Trial summary")
    check(entity["conditions"] == ["regular", "channel_heavy", "speech_heavy"], "Entity conditions")
    keys, triples = set(), []
    for cell in entity["cells"]:
        for task in cell["tasks"]:
            keys.add((cell["language"], cell["domain"], task["canonical_task_id"]))
            values = task["passes"]
            check(len(values) == 3 and all(type(t) is bool for t in values), "Missing entity trial")
            triples.append(all(values))
    check(len(keys) == len(triples) == entity["scored_tasks"] == 1200 and sum(triples) == entity["passed_all"]
          and abs(entity["score"] - sum(triples) / len(triples)) < 1e-10, "Entity pass³ summary")
    return [(int(passed), len(trials)), (int(sum(t["reward"] for t in en)), len(en)), (sum(triples), len(triples))]


def audit(cache):
    data = json.loads((ROOT / "atlas-data.js").read_text("utf-8").split("globalThis.DUPLEX_ATLAS = ")[1].strip().removesuffix(";"))
    sources = data["sources"]
    tables = {t["id"]: t for t in data["publishedTables"]}

    def load(file, url):
        if cache:
            return (cache / file).read_text("utf-8")
        with urlopen(Request(url, headers={"User-Agent": "Duplex Atlas public source audit"}), timeout=40) as r:
            return r.read().decode("utf-8")

    results = charts(load("live12.html", LAUNCH))
    for name, rows in results.items():
        table = tables[name]
        check(table["url"] == LAUNCH and table["rows"] == rows and
              all(len(row) == len(table["columns"]) for row in rows), name)
    raw = sources["tauManifest"]["url"].replace("github.com/sierra-research/tau2-bench/blob/",
                                                "raw.githubusercontent.com/sierra-research/tau2-bench/").removesuffix("manifest.json")

    def read(name, suffix=""):
        sub = SUBMISSION + suffix + "/benchmark-" + name + ".json"
        return json.loads(load("tau/" + sub, raw + sub))

    meta = read("metadata")
    check(meta["model_name"] == "gpt-live-1.2" and meta["submitting_organization"] == "OpenAI" and
          meta["agent_model"] == read("metadata", "_entity")["agent_model"] and
          "High reasoning" in meta["notes"], "Review Sierra attribution and effort")
    aa = [r for r in tables["aa-voice-versions"]["rows"]
          if r[:2] == ["GPT-Live-1.2 (Astra, high)", "OpenAI"] and r[3] == "tauVoiceV2"]
    check(len(aa) == 1 and aa[0][2] == "openai_" + meta["agent_model"] + "-astra-high", "High host identity")
    counts = totals(read("submission"), read("pass3", "_entity"))
    check([round(100 * a / b, 1) for a, b in counts] == results["live12-voice"][0][1:4], "Launch cross-check")
    print("Verified both launch tables and multilingual, English and entity counts", counts)


if __name__ == "__main__":
    cli = ArgumentParser(description=__doc__)
    cli.add_argument("--cache", type=Path)
    audit(cli.parse_args().cache)
