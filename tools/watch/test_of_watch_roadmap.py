#!/usr/bin/env python3
"""No-network tests for of_roadmap.parse / lines.

Run:  python3 tools/watch/test_of_watch_roadmap.py
"""
import json
import of_roadmap as R

HEAD = ("<tr><td><p>Industry</p></td><td><p>LFI Tier</p></td><td><p>Customer Segment</p></td>"
        "<td><p>Standards Publication</p></td><td><p>Release Functionality</p></td><td><p>Release Name</p></td>"
        "<td><p>Nebras Standards Publication Date</p></td><td><p>CBUAE Regulated - LFI Release Deadline</p></td>"
        "<td><p>Go Live</p></td></tr>")


def t(d):
    return f'<p><time datetime="{d}" /></p>'


# Two Tier-1 rows share dates through rowspan; Tier-2 rows share one deadline across three rows.
HTML = ("<table><tbody>" + HEAD +
        "<tr><td><p>Banking</p></td><td><p>Tier 1</p></td><td><p>Individual - Mandatory</p></td><td><p>v1.2 / v6</p></td>"
        "<td><ul><li><p>Consent Management</p></li><li><p>Balance Data</p></li></ul></td><td><p>R1</p></td>"
        f'<td rowspan="2">{t("2024-12-20")}</td><td rowspan="2">{t("2025-09-30")}</td><td rowspan="2">{t("2025-12-31")}</td></tr>'
        "<tr><td><p>Banking</p></td><td><p>Tier 1</p></td><td><p>Individual - Mandatory</p></td><td><p>v1.2 / v6</p></td>"
        "<td><p>Product Quotes:</p><ul><li><p>Loans</p></li></ul></td><td><p>R1+</p></td></tr>"
        "<tr><td><p>Banking</p></td><td><p>Tier 2</p></td><td><p>Individual - Mandatory</p></td><td><p>v2.1 / v8</p></td>"
        "<td><ul><li><p>Consent Management</p></li></ul></td><td><p>NA</p></td>"
        f'<td rowspan="2">{t("2026-01-07")}</td><td rowspan="2">{t("2026-09-30")}</td><td rowspan="2">{t("2026-12-31")}</td></tr>'
        "<tr><td><p>Banking</p></td><td><p>Tier 2</p></td><td><p>Individual - Mandatory</p></td><td><p>v2.1 / v8</p></td>"
        "<td><p>Product Quotes:</p></td><td><p>NA</p></td></tr>"
        "<tr><td><p>Insurance</p></td><td><p>Tier 1</p></td><td><p>Individual - Mandatory</p></td><td><p>V2.2 / V9</p></td>"
        "<td><p>Standards Alignment</p></td><td><p>NA</p></td><td><p>TBC</p></td>"
        f'<td>{t("2026-12-31")}</td><td>{t("2027-03-31")}</td></tr>'
        "</tbody></table>"
        "<table><tbody><tr><td><p>Version</p></td><td><p>3.0</p></td></tr></tbody></table>")


def main():
    rows = R.parse(HTML)
    assert len(rows) == 5, rows
    print("  ok  only national-release rows are read")
    assert rows[1]["deadline"] == "2025-09-30" and rows[1]["release"] == "R1+", rows[1]
    print("  ok  rowspan dates carry to the merged row")
    assert rows[4]["publication"] == "TBC" and rows[4]["deadline"] == "2026-12-31"
    print("  ok  a TBC publication date stays text, the deadline stays a date")
    L = R.lines(rows)
    assert L["banking:individual:consent-management"] == ("2025-09", "2026-09"), L
    assert L["banking:individual:product-quotes"] == ("2025-09", "2026-09"), L
    print("  ok  Tier 1 and Tier 2 rows pair on the same functionality")
    assert L["insurance:individual:standards-alignment"] == ("2026-12", "N/A"), L
    print("  ok  a missing Tier 2 row reads N/A")

    ref = json.load(open(R.REF))
    assert ref["source"]["url"].startswith("https://openfinanceuae.atlassian.net/"), ref["source"]
    assert ref["rows"] and all(r["id"] for r in ref["rows"])
    print("  ok  reference file cites the public Roadmap")
    print("\nall of_roadmap tests passed")


if __name__ == "__main__":
    main()
