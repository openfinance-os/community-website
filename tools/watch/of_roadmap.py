#!/usr/bin/env python3
"""Deadlines from the public OF Confluence Roadmap (page 6259008) — the source
the Watch cites for CBUAE LFI release deadlines.

The Roadmap keeps its dates in Confluence <time datetime="YYYY-MM-DD"> elements
and merges table cells with rowspan, so a plain-text read loses both. This
parser keeps them.

    python3 tools/watch/of_roadmap.py            # fetch and print the rows
    python3 tools/watch/of_roadmap.py --write    # refresh the reference file
    python3 tools/watch/of_roadmap.py --check    # exit 1 if the live page differs

The reference file (data/watch/references/of-roadmap.json) is what
of_watch_payload.py cross-checks the deadline board against, with no network.
"""
import json
import os
import re
import sys
import urllib.request
from html.parser import HTMLParser

PAGE_ID = "6259008"
PAGE_URL = f"https://openfinanceuae.atlassian.net/wiki/spaces/OF/pages/{PAGE_ID}/Roadmap"
API_URL = f"https://openfinanceuae.atlassian.net/wiki/rest/api/content/{PAGE_ID}?expand=body.storage,version"
REF = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "data", "watch",
                                    "references", "of-roadmap.json"))
ISO = re.compile(r"^\d{4}-\d{2}-\d{2}$")
INDUSTRIES = {"Banking", "Insurance", "FX"}


class _Tables(HTMLParser):
    """Collect every table as rows of cells; each cell = {text, items, dates, rowspan, colspan}."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.tables, self._row, self._cell, self._item = [], None, None, None

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "table":
            self.tables.append([])
        elif tag == "tr" and self.tables:
            self._row = []
            self.tables[-1].append(self._row)
        elif tag in ("td", "th") and self._row is not None:
            self._cell = {"text": "", "items": [], "dates": [],
                          "rowspan": int(a.get("rowspan") or 1), "colspan": int(a.get("colspan") or 1)}
            self._row.append(self._cell)
        elif tag == "time" and self._cell is not None and a.get("datetime"):
            self._cell["dates"].append(a["datetime"])
        elif tag in ("p", "li") and self._cell is not None:
            self._item = ""

    def handle_endtag(self, tag):
        if tag in ("td", "th"):
            self._cell = None
        elif tag in ("p", "li") and self._cell is not None and self._item is not None:
            t = " ".join(self._item.split())
            if t:
                self._cell["items"].append(t)
            self._item = None

    def handle_data(self, data):
        if self._cell is not None:
            self._cell["text"] += data
            if self._item is not None:
                self._item += data


def _grid(rows):
    """Expand rowspan/colspan so every row has its full set of cells."""
    out, carry = [], {}  # carry: col -> [cell, rows_left]
    for row in rows:
        line, col, cells = [], 0, list(row)
        while cells or any(c >= col for c in carry):
            if col in carry:
                cell, left = carry[col]
                line.append(cell)
                carry[col][1] -= 1
                if carry[col][1] == 0:
                    del carry[col]
                col += 1
                continue
            if not cells:
                break
            cell = cells.pop(0)
            for _ in range(cell["colspan"]):
                line.append(cell)
                if cell["rowspan"] > 1:
                    carry[col] = [cell, cell["rowspan"] - 1]
                col += 1
        out.append(line)
    return out


def _date(cell):
    if cell["dates"]:
        return cell["dates"][0]
    t = " ".join(cell["text"].split())
    return t or None


def _slug(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def parse(storage):
    """Release rows from the Roadmap's national-release tables."""
    p = _Tables()
    p.feed(storage)
    rows = []
    for table in p.tables:
        grid = _grid(table)
        if not grid or not any("LFI Tier" in " ".join(c["text"].split()) for c in grid[0]):
            continue
        for line in grid[1:]:
            if len(line) < 9:
                continue
            industry = " ".join(line[0]["text"].split())
            if industry not in INDUSTRIES:
                continue
            func = line[4]["items"] or [" ".join(line[4]["text"].split())]
            segment = " ".join(line[2]["text"].split())
            tier = " ".join(line[1]["text"].split())
            rows.append({
                "id": f"{_slug(industry)}:{_slug(segment.split(' - ')[0])}:{_slug(func[0])[:48]}",
                "industry": industry,
                "tier": tier,
                "segment": segment,
                "standards": " ".join(line[3]["text"].split()),
                "functionality": func,
                "release": " ".join(line[5]["text"].split()),
                "publication": _date(line[6]),
                "deadline": _date(line[7]),
                "goLive": _date(line[8]),
            })
    return rows


def lines(rows):
    """'<id>' -> (tier1 YYYY-MM, tier2 YYYY-MM or 'N/A') for the deadline board."""
    out = {}
    for r in rows:
        due = r["deadline"][:7] if r["deadline"] and ISO.match(r["deadline"]) else None
        t = out.setdefault(r["id"], ["N/A", "N/A"])
        if r["tier"] == "Tier 1" and due:
            t[0] = due
        elif r["tier"] == "Tier 2" and due:
            t[1] = due
    return {k: tuple(v) for k, v in out.items()}


def fetch():
    req = urllib.request.Request(API_URL, headers={"Accept": "application/json", "User-Agent": "of-watch"})
    with urllib.request.urlopen(req, timeout=30) as r:
        d = json.load(r)
    meta = {"title": d.get("title"), "pageVersion": d.get("version", {}).get("number"),
            "pageUpdated": (d.get("version", {}).get("when") or "")[:10], "url": PAGE_URL}
    storage = d["body"]["storage"]["value"]
    m = re.search(r"Version</[^>]+>.*?<td[^>]*>(.*?)</td>", storage, re.S)
    if m:
        meta["docVersion"] = " ".join(re.sub(r"<[^>]+>", " ", m.group(1)).split())
    m = re.search(r"Publication Date.*?datetime=\"(\d{4}-\d{2}-\d{2})\"", storage, re.S)
    if m:
        meta["docPublished"] = m.group(1)
    return meta, parse(storage)


def main(argv):
    meta, rows = fetch()
    doc = {"source": meta, "rows": rows}
    if "--write" in argv:
        with open(REF, "w") as f:
            json.dump(doc, f, indent=1, ensure_ascii=False)
            f.write("\n")
        print(f"wrote {len(rows)} rows to {REF}")
        return 0
    if "--check" in argv:
        old = json.load(open(REF))
        if old["rows"] != rows:
            print("Roadmap rows differ from the reference file; run with --write and review the diff")
            return 1
        print(f"Roadmap unchanged ({len(rows)} rows, page version {meta.get('pageVersion')})")
        return 0
    for k, v in lines(rows).items():
        print(f"{v[0]:>8} {v[1]:>8}  {k}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
