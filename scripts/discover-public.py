"""Find unregistered papers and Hub releases. No remote result becomes a score here.

Run with --cache <external-dir> --fetch to refresh, or without --fetch to replay.
Only search metadata and links are cached. Do not import secondary-source scores.
"""
import argparse
from datetime import date, datetime, timedelta, timezone
from http.client import HTTPException
from pathlib import Path
from urllib.parse import urlencode, urlsplit
from urllib.request import Request, urlopen
import xml.etree.ElementTree as ET
import hashlib
import json
import re
import time

ROOT = Path(__file__).resolve().parents[1]
IDENTITY = "DuplexAtlas-Discovery/1.0 (+https://duplex-atlas.github.io/)"
ARXIV = "https://export.arxiv.org/api/query?"
QUERY = ('(ti:"full-duplex" OR ti:"turn-taking" OR ti:"duplexbench" OR ti:"backchannel" '
         'OR ti:"voice agents" OR ti:"speech agents" OR ti:"barge-in" OR ti:"spoken dialogue" '
         'OR abs:"full-duplex spoken" OR abs:"full-duplex dialogue" OR abs:"full-duplex voice")')
HUB = "https://huggingface.co/api/"
TERMS = ["duplex", "barge-in", "backchannel", "turn-taking", "turnbench", "voicebench", "voice-agent",
         "realtime-audio", "全双工"]
HINT = re.compile(r"\b(speech|audio|voice|spoken|convers\w*|listening|dialog\w*|omni|interaction|talking)\b", re.I)
CATALOG = "https://huggingface.co/datasets/Fullduplex-ai/catalog"
BATCH = 100
MAX_PAGES = 4
LIMIT = 12000000


def identify(url):
    parts = urlsplit(url)
    if parts.hostname in ("arxiv.org", "www.arxiv.org", "export.arxiv.org"):
        m = re.search(r"^/(?:abs|html|pdf)/(\d{4}\.\d{4,5})(?:v(\d+))?", parts.path)
        if m:
            return "arxiv:" + m[1], int(m[2] or 0)
    if parts.hostname in ("huggingface.co", "www.huggingface.co", "hf.co"):
        fields = parts.path.strip("/").lower().split("/")
        kind = fields[0] if fields[0] in ("datasets", "spaces") else "models"
        if kind in ("datasets", "spaces"):
            fields = fields[1:]
        if len(fields) >= 2:
            return "hf:" + kind + "/" + "/".join(fields[:2]), 0
    if parts.hostname in ("github.com", "raw.githubusercontent.com"):
        return "github:" + "/".join(parts.path.strip("/").lower().split("/")[:2]).removesuffix(".git"), 0
    return url.split("#")[0].rstrip("/"), 0


def known():
    text = (ROOT / "atlas-data.js").read_text(encoding="utf-8")
    d = json.loads(text[text.index("= {") + 2:text.rindex("}") + 1])
    records = [s["url"] for s in d["sources"].values()] + [s["url"] for s in d["publishedTables"]]
    watched = [url for p in sorted((ROOT / "reviews").glob("sources-*.json"))
               for group in json.loads(p.read_text(encoding="utf-8")) for url in group["channels"]]
    versions = {}
    for url in records:
        key, version = identify(url)
        versions[key] = max(version, versions.get(key, 0))
    return d, versions, {identify(u)[0] for u in watched}


def arxiv_items(body):
    root = ET.fromstring(body)
    if not root.tag.endswith("}feed"):
        raise ValueError("Expected the official Atom feed")
    for item in root.findall("{*}entry"):
        title = " ".join(item.findtext("{*}title", "").split())
        url = item.findtext("{*}id", "").replace("http://arxiv.org/", "https://arxiv.org/")
        if not identify(url)[0].startswith("arxiv:"):
            raise ValueError("Unexpected arXiv response " + title[:90])
        summary = item.findtext("{*}summary", "")
        yield {"title": title, "url": url, "updated": item.findtext("{*}updated")[:10],
               "published": item.findtext("{*}published")[:10],
               "speechHint": bool(HINT.search(title + " " + summary))}


def hub_items(body, kind):
    items = json.loads(body)
    if not isinstance(items, list):
        raise ValueError("Expected a public Hub list")
    for item in items:
        name = item["id"]
        if item.get("private") or not re.fullmatch(r"[\w.\-]+/[\w.\-]+", name):
            continue
        yield {"title": name, "url": "https://huggingface.co/" + ("datasets/" if kind == "datasets" else "") + name,
               "updated": item["lastModified"][:10], "accessReview": bool(item.get("gated"))}


class Reader:
    def __init__(self, cache, fetch, expected=None):
        self.cache = cache
        self.fetch = fetch
        self.last = None
        self.hashes = {}
        self.expected = expected

    def get(self, url):
        file = self.cache / (hashlib.sha256(url.encode()).hexdigest() + ".feed")
        if self.fetch:
            request = Request(url, headers={"User-Agent": IDENTITY})
            for attempt in range(3):
                if url.startswith(ARXIV):
                    if self.last is not None:
                        time.sleep(max(0, self.last + 3.2 - time.monotonic()))
                    self.last = time.monotonic()
                try:
                    with urlopen(request, timeout=35) as response:
                        body = response.read(LIMIT + 1)
                    break
                except (OSError, HTTPException) as exc:
                    if attempt == 2 or getattr(exc, "code", 500) in {400, 401, 403, 404}:
                        raise OSError(str(exc)) from exc
                    time.sleep(4 * (attempt + 1))
            if not body or len(body) > LIMIT:
                raise ValueError("Unexpected feed size")
            temp = file.with_suffix(".part")
            temp.write_bytes(body)
            temp.replace(file)
        body = file.read_bytes()
        digest = hashlib.sha256(body).hexdigest()
        if self.expected is not None and self.expected.get(url) != digest:
            raise ValueError("Cache entry differs from the last fetch. Refresh in a new directory.")
        self.hashes[url] = digest
        return body


def discover(reader, start, end, versions, watched):
    errors, batches, candidates = [], [], {}
    lower, upper = start.isoformat(), end.isoformat()

    def add(item, origin):
        updated = item.get("updated")
        if updated:
            date.fromisoformat(updated)
            if not lower <= updated <= upper:
                return
        key, version = identify(item["url"])
        existing = versions.get(key)
        if key.startswith("arxiv:") and existing is not None and version > existing:
            state = "review newer paper version"
        elif existing is not None:
            state = "indexed source, check changes"
        elif key in watched:
            state = "watched, review coverage"
        else:
            state = "unmatched source"
        old = candidates.get(key)
        if old:
            if origin not in old["feeds"]:
                old["feeds"].append(origin)
            related = list(dict.fromkeys(old.get("related", []) + item.get("related", [])))
            if version > identify(old["url"])[1]:
                old.update({**item, "state": state})
            if related:
                old["related"] = related
            return
        candidates[key] = {**item, "state": state, "key": key, "feeds": [origin]}

    def search(origin, url, kind=None):
        try:
            count = 0
            for index in range(MAX_PAGES):
                if kind is None:
                    query = urlencode({"search_query": QUERY, "start": BATCH*index, "max_results": BATCH,
                                       "sortBy": "lastUpdatedDate", "sortOrder": "descending"})
                    items = list(arxiv_items(reader.get(ARXIV + query)))
                    received = len(items)
                else:
                    body = reader.get(url)
                    items = list(hub_items(body, kind))
                    received = len(json.loads(body))
                count += len(items)
                for item in items:
                    add(item, origin)
                if received < BATCH or (items and min(t["updated"] for t in items) < lower):
                    break
                if kind is not None or index == MAX_PAGES - 1:
                    errors.append([origin, "Page limit reached. Inspect older results before advancing cutoff."])
                    break
            batches.append([origin, count])
        except (OSError, KeyError, ValueError, TypeError, ET.ParseError) as e:
            errors.append([origin, str(e)[:220]])

    search("arxiv", None)
    for kind in ("models", "datasets"):
        for term in TERMS:
            query = urlencode({"search": term, "sort": "lastModified", "direction": "-1", "limit": BATCH})
            search("hub/" + kind + "/" + term, HUB + kind + "?" + query, kind)
    # Read link metadata only. The independent catalogue is deliberately not a
    # primary source. A matching link does not establish a matching deployment.
    census = {}
    try:
        meta = json.loads(reader.get(HUB + "datasets/Fullduplex-ai/catalog"))
        revision = meta["sha"]
        if not re.fullmatch("[0-9a-f]{40}", revision):
            raise ValueError("Invalid catalogue revision")
        census["revision"] = revision
        for kind in ("models", "benchmarks"):
            body = reader.get(f"{CATALOG}/resolve/{revision}/data/{kind}.jsonl")
            rows = [json.loads(line) for line in body.splitlines() if line.strip()]
            subset = [r for r in rows if r.get("full_duplex") is True]
            census[kind] = {"all": len(rows), "flagged": len(subset)}
            for row in subset:
                links = [row.get(k) for k in ("paper_url", "repo_url", "leaderboard_url", "url")]
                links = list(dict.fromkeys(u for u in links if u and u.startswith("https://")))
                if not links:
                    continue
                anchor = next((url for url in links if identify(url)[0] in versions), links[0])
                add({"title": row["name"], "url": anchor, "related": links}, "catalogue/" + kind)
    except (OSError, KeyError, ValueError, TypeError) as e:
        errors.append(["catalogue", str(e)[:220]])
    ordered = sorted(candidates.values(), key=lambda row: (row["state"], row["key"]))
    counts = {s: sum(r["state"] == s for r in ordered) for s in sorted({r["state"] for r in ordered})}
    return {"from": lower, "through": upper, "errors": errors, "counts": counts, "feeds": batches,
            "catalogue": census, "candidates": ordered, "hashes": reader.hashes}

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cache", type=Path, required=True)
    parser.add_argument("--since", type=date.fromisoformat)
    parser.add_argument("--until", type=date.fromisoformat)
    parser.add_argument("--fetch", action="store_true")
    args = parser.parse_args()
    cache = args.cache.resolve()
    if cache.is_relative_to(ROOT):
        parser.error("Use a private cache directory outside the public checkout")
    cache.mkdir(parents=True, exist_ok=True)
    data, versions, watched = known()
    start = args.since or date.fromisoformat(data["asOf"]) - timedelta(days=7)
    end = args.until or datetime.now(timezone.utc).date()
    if start > end:
        parser.error("The end of the review window precedes its start")
    manifest = cache / "hashes.json"
    if not args.fetch and not manifest.is_file():
        parser.error("No metadata manifest found. Run with --fetch once before replaying.")
    expected = None if args.fetch else json.loads(manifest.read_text(encoding="utf-8"))
    report = discover(Reader(cache, args.fetch, expected), start, end, versions, watched)
    if args.fetch:
        tmp = manifest.with_suffix(".next")
        tmp.write_text(json.dumps(report["hashes"], indent=2) + "\n", encoding="utf-8")
        tmp.replace(manifest)
    report["revision"] = data["revision"]
    tmp = cache / "discovery.next"
    tmp.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    tmp.replace(cache / "discovery.json")
    print(json.dumps({k: report[k] for k in ("from", "through", "counts", "catalogue", "errors")}, ensure_ascii=False))
    if report["errors"]:
        raise SystemExit(2)


if __name__ == "__main__":
    main()
