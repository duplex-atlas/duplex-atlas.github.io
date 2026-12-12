"""Offline fixtures for the Monday and Thursday discovery review."""
from datetime import date
from pathlib import Path
from tempfile import TemporaryDirectory
import hashlib
import json
import runpy
import unittest

mod = runpy.run_path(str(Path(__file__).with_name("discover-public.py")))
identify, discover, Reader = (mod[key] for key in ("identify", "discover", "Reader"))
HUB, CATALOG = mod["HUB"], mod["CATALOG"]
FIRST, LAST = date(2026, 12, 5), date(2026, 12, 12)


class Feeds:
    def __init__(self, full=False, invalid=False):
        self.hashes = {}
        self.full, self.invalid = full, invalid

    def get(self, url):
        if url.startswith(mod["ARXIV"]):
            return b"""<feed xmlns="http://www.w3.org/2005/Atom">
            <entry><id>http://arxiv.org/abs/2612.12345v2</id><title>Full-duplex speech</title>
            <published>2026-12-01</published><updated>2026-12-05</updated></entry>
            <entry><id>http://arxiv.org/abs/2612.12345v3</id><title>Full-duplex speech</title>
            <published>2026-12-01</published><updated>2026-12-12</updated></entry>
            <entry><id>http://arxiv.org/abs/2612.22222v1</id><title>Older</title>
            <published>2026-12-01</published><updated>2026-12-04</updated></entry></feed>"""
        if url == HUB + "datasets/Fullduplex-ai/catalog":
            return json.dumps({"sha": "bad" if self.invalid else "a" * 40}).encode()
        if url.startswith(CATALOG):
            if url.endswith("benchmarks.jsonl"):
                return b'{"full_duplex":false,"name":"Other"}'
            return json.dumps({"full_duplex": True, "name": "Same release",
                               "paper_url": "https://arxiv.org/abs/2612.12345v1",
                               "repo_url": "https://github.com/example/model"}).encode()
        if url.startswith(HUB+"models?"):
            if self.full:
                return json.dumps([{"id": "Demo/Voice"+str(i), "lastModified": str(LAST)}
                                   for i in range(mod["BATCH"])]).encode()
            return json.dumps([{"id": "Demo/Voice", "lastModified": str(LAST), "gated": True},
                               {"id": "Demo/Private", "private": True},
                               {"id": "Demo/Outside", "lastModified": "2026-12-13"}]).encode()
        if url.startswith(HUB+"datasets?"):
            return b'[{"id":"Demo/Voice","lastModified":"2026-12-07"}]'
        raise AssertionError(url)


class Discovery(unittest.TestCase):
    def test_identities(self):
        self.assertEqual(identify("https://arxiv.org/pdf/2612.12345v7.pdf#page=4"), ("arxiv:2612.12345", 7))
        self.assertEqual(identify("https://github.com/A/B.git"), identify("https://raw.githubusercontent.com/a/b/main/table.json"))
        self.assertEqual(len({identify("https://huggingface.co/"+p+"A/B")[0]
                              for p in ("", "datasets/", "spaces/")}), 3)

    def test_source_only(self):
        report = discover(Feeds(), FIRST, LAST, {"arxiv:2612.12345": 2}, {"hf:datasets/demo/voice"})
        self.assertFalse(report["errors"])
        entries = {r["key"]: r for r in report["candidates"]}
        self.assertEqual(len(entries), 3)
        paper = entries["arxiv:2612.12345"]
        self.assertTrue(paper["url"].endswith("v3"))
        self.assertIn("arxiv", paper["feeds"])
        self.assertIn("catalogue/models", paper["feeds"])
        self.assertTrue(paper["speechHint"])
        self.assertEqual(paper["state"], "review newer paper version")
        self.assertIn("https://github.com/example/model", paper["related"])
        self.assertEqual(entries["hf:datasets/demo/voice"]["state"], "watched, review coverage")
        self.assertTrue(entries["hf:models/demo/voice"]["accessReview"])
        self.assertTrue(all("score" not in item for item in report["candidates"]))

    def test_errors(self):
        report = discover(Feeds(True, True), FIRST, LAST, {}, set())
        self.assertIn("Page limit", str(report["errors"]))
        self.assertIn("Invalid catalogue revision", str(report["errors"]))

    def test_replay(self):
        url, body = "https://example.org/observations", b"initial"
        hashed = lambda b: hashlib.sha256(b).hexdigest()
        with TemporaryDirectory() as cache:
            target = Path(cache) / (hashed(url.encode()) + ".feed")
            target.write_bytes(body)
            reader = Reader(Path(cache), False, {url: hashed(body)})
            self.assertEqual(reader.get(url), body)
            target.write_bytes(b"modified")
            with self.assertRaisesRegex(ValueError, "differs"):
                reader.get(url)


if __name__ == "__main__":
    unittest.main()
