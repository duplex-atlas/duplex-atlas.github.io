"""Verify published source-table rows and Sierra's six-language scoring inputs (Python 3.9+)."""

from argparse import ArgumentParser
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
import json
import math
from pathlib import Path
import re
import time
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
AA = "https://artificialanalysis.ai/speech-to-speech/"
VENUS = "https://arxiv.org/html/2609.13814v3"
SIERRA = "https://raw.githubusercontent.com/sierra-research/tau2-bench/{ref}/web/leaderboard/public/submissions/"
LANGS = ("en", "es", "pt", "hi", "ko", "zh")
DOMAINS = ("airline", "retail", "telecom")
FLAGS = ("nonresponse", "interruption", "selectivity", "monologue", "tool_misuse")


class Tables(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tables = []
        self.table = self.row = self.cell = None
        self.figure = ""

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "figure":
            self.figure = attrs.get("id", "")
        elif tag == "table":
            self.table = []
            self.tables.append((self.figure, self.table))
        elif tag == "tr" and self.table is not None:
            self.row = []
            self.table.append(self.row)
        elif tag in ("td", "th") and self.row is not None:
            self.cell = []
            self.row.append(self.cell)

    def handle_data(self, data):
        if self.cell is not None:
            self.cell.append(data)

    def handle_endtag(self, tag):
        if tag in ("td", "th"):
            self.cell = None
        elif tag == "tr":
            self.row = None
        elif tag == "table":
            self.table = None
        elif tag == "figure":
            self.figure = ""


def tables(html):
    parser = Tables()
    parser.feed(html)
    return [(fig, [[" ".join("".join(cell).split()) for cell in row] for row in rows])
            for fig, rows in parser.tables]


def number(value):
    if value in ("-", "–", "—", "", None):
        return None
    return float(str(value).replace(",", "").strip("%$"))


def get(cache, name, url):
    if cache is not None:
        return (cache / name).read_text(encoding="utf-8")
    for attempt in range(3):
        try:
            with urlopen(Request(url, headers={"User-Agent": "DuplexAtlas public benchmark audit"}), timeout=30) as response:
                return response.read().decode("utf-8")
        except OSError:
            if attempt == 2:
                raise
            time.sleep(1 + attempt)


def aa_rows(html):
    found = [rows for _, rows in tables(html) if rows and rows[0][:3] == ["Provider", "Model", "Speech to Speech Index"]]
    if len(found) != 1:
        raise ValueError("Cannot identify the Artificial Analysis model table")
    header, *rows = found[0]
    if header[3:] != ["Speech Reasoning%", "Conversational Dynamics%", "Agentic Performance%", "Arena PreferenceElo",
                      "Task Success Rate%", "Time to First AudioSeconds", "Cost per Hour of Input AudioUSD, Big Bench Audio subset",
                      "Price per Hour of Audio InputUSD", "Price per Hour of Audio OutputUSD"]:
        raise ValueError("Artificial Analysis column definitions changed")
    return [[row[1], row[0], *map(number, row[2:])] for row in rows]


def aa_panels(html):
    """Resolve both task versions by name. The unversioned HTML column is legacy.

    Read inert chart objects, never run scripts. A host may have more than one
    deployment with the same display label, e.g. the StepAudio preview.
    """
    rows = aa_rows(html)
    text = html.replace(r'\"', '"')
    hosts = {}
    for match in re.finditer(r'"tauVoiceV2"\s*:', text):
        start = text.rfind('{"id":', 0, text.rfind('"model":', 0, match.start()))
        record, end = json.JSONDecoder().raw_decode(text, start)
        if end <= match.start() or "tauVoiceV1" not in record:
            raise ValueError("Unrecognized AA chart payload")
        if record != hosts.setdefault(record["id"], record):
            raise ValueError("Conflicting host records for " + record["id"])
    versions, pillars = [], []
    seen = set()
    for row in rows:
        label = tuple(row[:2])
        matches = [h for h in hosts.values() if (h["shortName"], h["host"]["name"]) == label]
        if not matches or label in seen:
            raise ValueError("Unresolved AA configuration " + str(label))
        seen.add(label)
        version_scores = []
        for key in ("tauVoiceV1", "tauVoiceV2"):
            values = [h[key] for h in matches if h[key] is not None]
            if not values:
                version_scores.append(None)
                continue
            if len(values) != 1:
                raise ValueError("Ambiguous task deployment " + str(label))
            test, = values
            source, = [h for h in matches if h[key] is not None]
            domains = [test["byDomain"][d] for d in DOMAINS]
            if set(test["byDomain"]) != set(DOMAINS) or not all(0 <= v <= 1 for v in domains + [test["score"]]):
                raise ValueError("Review AA domains " + str(label))
            if key == "tauVoiceV2" and (test["numTrials"] != 3 or
                    not math.isclose(sum(domains) / 3, test["score"], abs_tol=1e-8)):
                raise ValueError("Review AA v2 trial count or domain weighting " + str(label))
            versions.append([*label, source["slug"], key, test["numTrials"], pct(test["score"]),
                             *map(pct, domains), test.get("meanAudioDurationSeconds")])
            version_scores.append(pct(test["score"]))
        legacy, current = version_scores
        if (row[5] is None) != (legacy is None) or (legacy is not None and abs(row[5] - legacy) > 0.050001):
            raise ValueError("AA summary column changed protocol: " + str(label))
        row.append(current)
        for host in matches:
            details = host["fdbScoresDetail"]
            if details is None and host["tauBankingScore"] is None and host["tauEntityScore"] is None:
                continue
            fields = ("pauseHandling", "turnTaking", "interruption", "backchannel")
            if details and set(details) != set(fields):
                raise ValueError("Review new AA behavior definitions")
            pillars.append([*label, host["slug"], pct(host["fdbScore"]),
                            *(pct((details or {}).get(k)) for k in fields),
                            pct(host["tauBankingScore"]), pct(host["tauEntityScore"])])
    if seen != {(h["shortName"], h["host"]["name"]) for h in hosts.values()}:
        raise ValueError("New AA configurations outside the summary")
    return {"aa-speech": rows, "aa-voice-versions": versions, "aa-conversation-details": pillars}


def venus_rows(html):
    rows = dict(tables(html))
    header, sub, *body = rows["S7.T2"]
    if sub[2:] != ["Streaming Bench", "OVO-Bench", "Proactive VideoQA", "OmniPro", "WorldSense", "Daily-Omni", "OmniVideo Bench", "LVOmni Bench"]:
        raise ValueError("Venus Table 2 headers changed")
    results = []
    for row in body:
        if len(row) == 1:
            cohort = {"Offline models:": "Offline", "Online models:": "Online"}[row[0]]
        else:
            results.append([row[0], cohort, row[1], *map(number, row[2:])])
    previous = ""
    memory = []
    for row in rows["S7.T3"][2:]:
        if row[0] != "+ memory":
            previous = row[0]
        memory.append([previous + (" + memory" if row[0] == "+ memory" else ""), *map(number, row[1:])])
    return {"venus-vision": results, "venus-memory": memory}


def pct(value):
    return None if value is None else round(100 * value, 6)


def quality(cells, key):
    passed = sum(c[key]["passed"] for c in cells)
    scored = passed + sum(c[key]["failed"] for c in cells)
    return pct(passed / scored) if scored else None


def sierra(cache, ref):
    def read(path):
        return json.loads(get(cache, "tau/" + path, SIERRA.format(ref=ref) + path))

    manifest = read("manifest.json")
    def package(directory):
        meta = read(directory + "/benchmark-metadata.json")
        sub = read(directory + "/benchmark-submission.json")
        summary = sub["summary"]
        source = [meta["model_name"], directory]
        version = sub["frame"]["benchmark_version"]
        if version != "voice-v2":
            if version == "voice-v2-entity":
                stats = read(directory + "/benchmark-pass3.json")
                langs = {cell["language"]: cell["score"] for cell in stats["cells"]}
                return source + [version, pct(stats["score"]), *[pct(langs.get(lang)) for lang in LANGS]]
            if version != "voice-v2-banking":
                raise ValueError("Unknown domain protocol " + version)
            return source + [version, pct(summary["score"]), *[pct(summary["by_language"][lang]["score"]) for lang in LANGS]]
        if not summary["complete"] or set(summary["by_language"]) != set(LANGS) or set(summary["by_domain"]) != set(DOMAINS):
            raise ValueError("Incomplete or changed base frame in " + directory)
        cells = read(directory + "/benchmark-quality.json")["cells"]
        flags = []
        for key in FLAGS:
            counts = [c["interaction_components"][key] for c in cells]
            known = sum(c["known"] for c in counts)
            flags.append(pct(sum(c["flagged"] for c in counts) / known) if known else None)
        return source + [pct(summary["score"]), quality(cells, "interaction"), quality(cells, "experience"),
                         *[pct(summary["by_language"][lang]["score"]) for lang in LANGS],
                         *[pct(summary["by_domain"][domain]["score"]) for domain in DOMAINS],
                         *flags, summary["scored_trials"], summary["error_trials"]]

    def legacy(directory):
        submission = read(directory + "/submission.json")
        raw = submission["results"]
        metrics = [raw.get(domain, {}).get(key) for domain in DOMAINS for key in ("pass_1", "pass_2", "pass_3", "cost")]
        return [submission["model_name"], directory, *metrics, raw.get("banking_knowledge", {}).get("pass_1")]

    with ThreadPoolExecutor(4) as pool:
        return {"tau-v2": list(pool.map(package, manifest["voice_v2_submissions"])),
                "tau-domains": list(pool.map(package, manifest["voice_v2_domain_submissions"])),
                "tau-voice": list(pool.map(legacy, manifest["voice_submissions"]))}


def collect(cache=None, ref="main"):
    return {**aa_panels(get(cache, "aa.html", AA)),
            **venus_rows(get(cache, "venus.html", VENUS)), **sierra(cache, ref)}


def audit(cache, ref):
    data = json.loads((ROOT / "atlas-data.js").read_text(encoding="utf-8").split("globalThis.DUPLEX_ATLAS = ", 1)[1].strip().removesuffix(";"))
    stored = {t["id"]: t for t in data["publishedTables"]}
    actual = collect(cache, ref)
    for key, rows in actual.items():
        table = stored[key]
        if rows != table["rows"] or any(len(row) != len(table["columns"]) for row in rows):
            raise ValueError(key + ": source rows, columns or values differ")
        print(key, len(rows), "rows verified")
    tasks = {r[0]: r for r in actual["aa-speech"]}
    for run in data["runs"]:
        if run.get("publishedTable") != "aa-speech":
            continue
        for row in run["rows"]:
            raw = tasks[row["sourceTableName"]]
            for k, i in (("aaSpeechReason", 3), ("firstAudio", 8), ("aaVoice2", 12), ("aaVoiceLegacy", 5)):
                if k in run["metrics"] and row["values"][run["metrics"].index(k)] != raw[i]:
                    raise ValueError(f"Incorrect AA source version: {row['model']} {k}")
    if not any("aaVoice2" in r["metrics"] and r.get("publishedTable") == "aa-speech" for r in data["runs"]):
        raise ValueError("No AA v2 measurements were audited")
    native = next(r for r in data["runs"] if r["id"] == "tau-i18n")
    measured = {r["submission"]: r["values"][native["metrics"].index("tau")] for r in native["rows"]}
    if measured != {r[1]: round(r[2], 1) for r in actual["tau-v2"]}:
        raise ValueError("Native Tau v2 inputs differ from the six-language summaries")


if __name__ == "__main__":
    cli = ArgumentParser(description=__doc__)
    cli.add_argument("--cache", type=Path, help="read saved aa.html, venus.html and tau/<upstream path> files")
    cli.add_argument("--ref", default="main", help="Sierra Git reference (default: main)")
    args = cli.parse_args()
    audit(args.cache, args.ref)
