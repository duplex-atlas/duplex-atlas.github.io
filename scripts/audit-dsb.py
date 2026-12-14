"""Check all transcribed DSB-IFEval cells against the pinned author paper (stdlib only)."""
import argparse
import json
import subprocess
from html.parser import HTMLParser
from pathlib import Path
from urllib.request import urlopen

PAPER = "https://arxiv.org/html/2609.03423v2"
ROOT = Path(__file__).resolve().parents[1]


class Panels(HTMLParser):
    def __init__(self):
        super().__init__()
        self.panel = None
        self.row = self.cell = None
        self.rows = {"S5.T3": [], "S5.T4": []}

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "figure" and attrs.get("id") in self.rows:
            self.panel = attrs["id"]
        if not self.panel:
            return
        if tag == "tr":
            self.row = []
        elif tag in ("td", "th") and self.row is not None:
            self.cell = []

    def handle_data(self, text):
        if self.cell is not None:
            self.cell.append(text)

    def handle_endtag(self, tag):
        if not self.panel:
            return
        if tag in ("td", "th") and self.cell is not None:
            self.row.append("".join(self.cell).strip())
            self.cell = None
        elif tag == "tr" and self.row is not None:
            width = 7 if self.panel == "S5.T3" else 9
            if len(self.row) == width:
                try:
                    values = [float(cell) for cell in self.row[1:]]
                except ValueError:
                    pass
                else:
                    self.rows[self.panel].append([self.row[0], *values])
            self.row = None
        elif tag == "figure":
            self.panel = None


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--html", type=Path, help="previously downloaded pinned paper")
    args = parser.parse_args()
    html = args.html.read_bytes() if args.html else urlopen(PAPER, timeout=30).read()
    panels = Panels()
    panels.feed(html.decode("utf-8"))
    # DSB-DG also uses a dsb- prefix. Match the three IFEval panels by ID
    # and citation, independent of their position in the public archive.
    code = "require('./atlas-data');console.log(JSON.stringify(DUPLEX_ATLAS.publishedTables.filter(t=>['dsb-ias','dsb-pas','dsb-conflicts'].includes(t.id))))"
    tables = json.loads(subprocess.check_output(["node", "-e", code], cwd=ROOT))
    assert len(tables) == 3 and all(t["url"].split("#")[0] == PAPER for t in tables)
    by_id = {t["id"]: t["rows"] for t in tables}
    rows = [by_id[key] for key in ("dsb-ias", "dsb-pas", "dsb-conflicts")]
    assert [len(panels.rows[k]) for k in ("S5.T3", "S5.T4")] == [22, 11]
    assert rows == [panels.rows["S5.T3"][:11], panels.rows["S5.T3"][11:], panels.rows["S5.T4"]]
    print("Verified 220 values, 11 systems, three original panels.")


if __name__ == "__main__":
    main()
