"""Check the two English Jarvis preference boards and the airline log-backed rate."""
import argparse
import json
import re
from pathlib import Path
from urllib.parse import urljoin
from urllib.request import Request, urlopen

PAGE = "https://voicearena.com/jarvis-bench"
ROOT = Path(__file__).resolve().parents[1]


def fetch(url):
    with urlopen(Request(url, headers={"User-Agent": "Duplex-Atlas-audit"}), timeout=35) as response:
        return response.read().decode("utf-8")


def discover():
    page = fetch(PAGE)
    main = re.search(r'<script\b[^>]+src=["\x27]([^"\x27]+/index-[\w-]+\.js)["\x27]', page)
    if not main:
        raise ValueError("Jarvis application script not found")
    main_url = urljoin(PAGE, main.group(1))
    router = fetch(main_url)
    route = re.search(r'path:"/jarvis-bench",element:[\w.]+\(([\w$]+),\{\}\)', router)
    if not route:
        raise ValueError("Jarvis route changed; inspect the live application")
    loader = re.search(re.escape(route.group(1)) + r'=[\w$]+\.lazy\(\(\)=>[\w$]+\(\(\)=>import\("([^"]+)"\)', router)
    if not loader:
        raise ValueError("Could not identify the active Jarvis route bundle")
    url = urljoin(main_url, loader.group(1))
    source = fetch(url)
    # December 24 build split the result literals from the route into the
    # shared table component. Read the referenced public data without running JS.
    if 'naturalnessElo:' not in source:
        tables = set(re.findall(r'from"\./(S2SLeaderboardTable-[\w-]+\.js)"', source))
        if len(tables) != 1:
            raise ValueError("Check the public Jarvis table import")
        url = urljoin(url, tables.pop())
        source = fetch(url)
    return url, source


def read_rows(src):
    entries = re.findall(r'\{domain:"[^"]+",slug:"[^"]+",model:"[^"]+"[^}]*\}', src)
    if not entries:
        raise ValueError("No public Jarvis results in the active route")
    def unpack(item):
        normalized = re.sub(r'([{,])([A-Za-z]+):', r'\1"\2":', item)
        return json.loads(normalized.replace(":!0", ":true").replace(":!1", ":false"))
    return [unpack(item) for item in entries]


def audit(data_path, source):
    data = json.loads(data_path.read_text(encoding="utf-8").split("globalThis.DUPLEX_ATLAS = ", 1)[1].strip().removesuffix(";"))
    table = next(t for t in data["publishedTables"] if t["id"] == "jarvis-bench")
    fields = ("model", "domain", "rank", "rankBand", "naturalnessElo", "naturalnessPm", "naturalnessCiLow", "naturalnessCiHigh",
              "taskElo", "taskPm", "taskCiLow", "taskCiHigh", "votes", "taskSuccessRate")
    author = read_rows(source)
    expected = [[r[k] for k in fields] for r in author]
    if expected != table["rows"]:
        raise ValueError("Author results differ from Atlas (configurations, conditions, omissions or scores)")
    official = {(r["model"], r["domain"]):r for r in author}
    if len(official) != len(author):
        raise ValueError("Duplicate Jarvis configuration / domain")
    scenario = next(r for r in data["runs"] if r["id"] == "jarvis-human-calls")
    models = {"gpt-live-1-1":"gptlive11", "gpt-realtime":"rt21", "gemini-3-8-live":"gem38",
              "gemini-3-1-flash-live":"gem31", "gemini-3-8-live-et-high":"gem38Extended", "grok-voice":"grokThink2"}
    scores = {models[r["slug"]]:[r["naturalnessElo"], r["taskElo"], r["taskSuccessRate"]]
              for r in author if r["domain"] == "Overall" and not r["human"]}
    actual = {r["model"]:r["values"] for r in scenario["rows"]}
    if scores != actual or scenario["metrics"] != ["jarvisNaturalness", "jarvisTaskElo", "jarvisAirlineSuccess"]:
        raise ValueError("Jarvis scenario does not match the native aggregate results")
    print(f"Jarvis: {len(official)} agent/domain rows × {len(fields)} fields; {len(scores)} non-human scenario rows.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("bundle", nargs="?", type=Path, help="Previously read active Jarvis result bundle")
    parser.add_argument("--data", type=Path, default=ROOT/"atlas-data.js")
    args = parser.parse_args()
    if args.bundle:
        source = args.bundle.read_text(encoding="utf-8")
    else:
        url, source = discover()
        print(f"Active author results: {url}")
    audit(args.data, source)
