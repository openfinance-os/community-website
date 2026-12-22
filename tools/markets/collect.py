#!/usr/bin/env python3
"""Reads the public open finance sources of the markets other than the UAE.

    python3 tools/markets/collect.py brazil --out DIR
    python3 tools/markets/collect.py all --out DIR
    python3 tools/markets/collect.py record --market new-zealand --out DIR \
        --metric payment_requests --period 2026-11 --value 918900 \
        --unit requests --source URL --method opened

Each run compares what it read with the last run saved in DIR, prints what
changed, and saves the new state. Nothing is written inside this repository:
some of these sources do not allow their data to be republished, so DIR has to
be a private folder. See README.md.

Standard library only. The collector says it is a collector and accepts a
refusal: a blocked page is reported as blocked, never retried in disguise.
"""
import argparse
import csv
import datetime as dt
import io
import json
import os
import re
import sys
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

AGENT = "market-watch-collector/1.0"
REPO = Path(__file__).resolve().parents[2]
# A register does not lose a third of its entries in a week. A bad response does.
SHRINK_LIMIT = 0.67

BR_DIRECTORY = "https://data.directory.openbankingbrasil.org.br/participants"
BR_DASHBOARD = "https://dashboard.openfinancebrasil.org.br/"
BR_SERIES = [
    # path, field on the page, metric name, unit
    ("transactional-data/active-consents/receivers", "value", "active_consents", "consents"),
    ("transactional-data/unique-consents/receivers", "cpf", "personal_customers_by_institution", "customer links"),
    ("transactional-data/unique-consents/receivers", "cnpj", "business_customers_by_institution", "customer links"),
    ("transactional-data/api-requests/evolution", "total", "data_api_calls_week", "calls"),
    ("payment-initiation/api-requests/evolution", "total", "payment_api_calls_week", "calls"),
]
UK_PAGE = "https://www.openbanking.org.uk/api-performance/"
UK_ROWS = {
    # row label in the CSV: (metric name, unit)
    "# of API Calls Successful": ("api_calls", "calls"),
    "# of API Calls Successful - AIS": ("account_api_calls", "calls"),
    "# of API Calls Successful - PIS": ("payment_api_calls", "calls"),
    "# of Non VRP Domestic Payments Successful": ("single_payments", "payments"),
    "Vol VRP Payment Succeeded": ("variable_recurring_payments", "payments"),
    "# of API Calls Failed": ("api_calls_failed", "calls"),
    "API Response Time": ("response_time", "ms"),
    "Availability % - Weighted": ("availability_weighted", "%"),
}
AU_REGISTER = "https://api.cdr.gov.au/cdr-register/v1/all/data-holders/brands/summary"
AU_RECIPIENTS = "https://api.cdr.gov.au/cdr-register/v1/all/data-recipients"
AU_STANDARDS = "https://consumerdatastandardsaustralia.github.io/standards/"
NZ_BASE = "https://www.mbie.govt.nz/business-and-employment/business/consumer-data-right/"
NZ_REGISTER = NZ_BASE + "register"
IN_RBI_FEED = "https://www.rbi.org.in/pressreleases_rss.xml"
IN_TERMS = re.compile(r"account aggregator|financial information (?:user|provider)", re.I)


class SourceError(Exception):
    """A source could not be read, or what it returned cannot be right."""


def fetch(url, headers=None, timeout=60):
    request = urllib.request.Request(url, headers={"User-Agent": AGENT, **(headers or {})})
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            return response.read().decode("utf-8-sig", errors="replace")
    except urllib.error.HTTPError as error:
        raise SourceError(f"answered {error.code}") from error
    except (urllib.error.URLError, TimeoutError, OSError) as error:
        raise SourceError(f"no answer ({error})") from error


def figure(metric, period, value, unit, source, method="collected"):
    return {
        "metric": metric,
        "period": period,
        "value": value,
        "unit": unit,
        "source": source,
        "method": method,
    }


# --- parsing -----------------------------------------------------------------


def parse_brazil_directory(raw):
    entries, servers = {}, 0
    for org in json.loads(raw):
        published = set()
        for server in org.get("AuthorisationServers") or []:
            servers += 1
            for resource in server.get("ApiResources") or []:
                if resource.get("ApiFamilyType"):
                    published.add(resource["ApiFamilyType"])
        entries[org["OrganisationName"].strip()] = sorted(published)
    return entries, servers


def parse_brazil_series(html, field):
    """The dashboard page carries its chart data as escaped JSON."""
    text = html.replace('\\"', '"')
    for match in re.finditer(r'"data":(\[\{.*?\}\])', text):
        try:
            rows = json.loads(match.group(1))
        except json.JSONDecodeError:
            continue
        if all(isinstance(r, dict) and field in r and "date" in r for r in rows):
            return [(r["date"].removeprefix("$D")[:10], r[field]) for r in rows]
    raise SourceError(f"no chart data with '{field}' on the page; its layout may have changed")


def find_uk_csv(html):
    links = re.findall(r'https://www\.openbanking\.org\.uk/[^"\s]+?\.csv', html)
    links = [link for link in links if "historic-data" in link.lower()]
    if not links:
        raise SourceError("no monthly CSV linked on the page")
    return links[0]


def parse_uk_csv(raw, source):
    rows = list(csv.reader(io.StringIO(raw)))
    periods = [f"{p.strip()[:4]}-{p.strip()[4:6]}" for p in rows[0][1:] if p.strip()]
    found, figures = set(), []
    for row in rows[1:]:
        if not row or row[0].strip() not in UK_ROWS:
            continue
        found.add(row[0].strip())
        metric, unit = UK_ROWS[row[0].strip()]
        for period, cell in zip(periods, row[1:]):
            cell = cell.strip().replace(",", "").rstrip("%")
            if cell:
                number = float(cell)
                figures.append(
                    figure(metric, period, int(number) if number.is_integer() else number, unit, source)
                )
    missing = set(UK_ROWS) - found
    if missing:
        raise SourceError(f"rows missing from the CSV: {', '.join(sorted(missing))}")
    return figures


def brand_id(brand):
    """New brands have only an interim identifier until they are activated."""
    return brand.get("dataHolderBrandId") or brand.get("interimId") or ""


def parse_australia_register(raw):
    """Some brand names are registered twice, so repeats carry their identifier."""
    entries = {}
    for brand in sorted(json.loads(raw)["data"], key=brand_id):
        name = brand["brandName"].strip()
        if name in entries:
            name = f"{name} ({brand_id(brand)})"
        entries[name] = sorted(brand["industries"])
    return entries


def parse_australia_recipients(raw):
    return {
        r["legalEntityName"].strip(): [r["status"], r["accreditationLevel"]]
        for r in json.loads(raw)["data"]
    }


def parse_standards_version(html):
    match = re.search(r"represent version\s*(?:<[^>]+>\s*)*(\d+\.\d+\.\d+)", html)
    if not match:
        raise SourceError("no version number on the standards page")
    return match.group(1)


def parse_rbi_feed(raw):
    try:
        root = ET.fromstring(raw)
    except ET.ParseError as error:
        raise SourceError(f"the press release feed is not valid XML ({error})") from error
    return {
        (item.findtext("link") or "").strip(): [(item.findtext("title") or "").strip()]
        for item in root.iter("item")
        if IN_TERMS.search((item.findtext("title") or "") + (item.findtext("description") or ""))
    }


# --- markets -----------------------------------------------------------------


class Reading:
    """What one run read. Each source fails on its own, so one bad page does not lose the rest."""

    def __init__(self):
        self.figures, self.registers, self.versions, self.problems, self.read = [], {}, {}, [], []

    def source(self, url, action):
        try:
            action()
            self.read.append(url)
        except (SourceError, KeyError, ValueError, TypeError) as error:
            self.problems.append({"source": url, "problem": str(error) or type(error).__name__})


def collect_brazil(r, today):
    def directory():
        entries, servers = parse_brazil_directory(fetch(BR_DIRECTORY))
        r.registers["institutions"] = entries
        r.figures.append(figure("institutions", today, len(entries), "organisations", BR_DIRECTORY))
        r.figures.append(figure("servers", today, servers, "servers", BR_DIRECTORY))

    r.source(BR_DIRECTORY, directory)
    pages = {}
    for path, field, metric, unit in BR_SERIES:
        url = BR_DASHBOARD + path

        def series(url=url, field=field, metric=metric, unit=unit):
            if url not in pages:
                pages[url] = fetch(url)
            for period, value in parse_brazil_series(pages[url], field):
                r.figures.append(figure(metric, period, value, unit, url))

        r.source(url, series)


def collect_uk(r, today):
    def performance():
        link = find_uk_csv(fetch(UK_PAGE))
        r.figures.extend(parse_uk_csv(fetch(link), link))

    r.source(UK_PAGE, performance)


def collect_australia(r, today):
    def register():
        brands = parse_australia_register(fetch(AU_REGISTER, {"x-v": "2", "x-min-v": "1"}))
        r.registers["data_holder_brands"] = brands
        r.figures.append(figure("data_holder_brands", today, len(brands), "brands", AU_REGISTER))
        for industry in sorted({i for v in brands.values() for i in v}):
            count = sum(industry in v for v in brands.values())
            r.figures.append(figure(f"brands_{industry}", today, count, "brands", AU_REGISTER))

    def recipients():
        found = parse_australia_recipients(fetch(AU_RECIPIENTS, {"x-v": "3"}))
        r.registers["data_recipients"] = found
        active = sum(v[0] == "ACTIVE" for v in found.values())
        r.figures.append(
            figure("active_data_recipients", today, active, "organisations", AU_RECIPIENTS)
        )

    def standards():
        r.versions["Consumer Data Standards"] = parse_standards_version(fetch(AU_STANDARDS))

    r.source(AU_REGISTER, register)
    r.source(AU_RECIPIENTS, recipients)
    r.source(AU_STANDARDS, standards)


def collect_new_zealand(r, today):
    def register():
        if "incapsula" in fetch(NZ_REGISTER).lower():
            raise SourceError("blocked: the site turns automated readers away; use search or a person")
        raise SourceError("the page can be read again; write a parser for it")

    r.source(NZ_REGISTER, register)


def collect_india(r, today):
    # The Sahamati site bars data harvesting, so it is not read here. RBI's own
    # press feed is offered for reading by software.
    r.source(IN_RBI_FEED, lambda: r.registers.update(rbi_releases=parse_rbi_feed(fetch(IN_RBI_FEED))))


MARKETS = {
    "brazil": collect_brazil,
    "uk": collect_uk,
    "australia": collect_australia,
    "new-zealand": collect_new_zealand,
    "india": collect_india,
}
# Lists that only hold recent items: entries leaving them mean nothing.
ROLLING = {"rbi_releases"}


# --- comparing and saving ----------------------------------------------------


def empty_state(market):
    return {"market": market, "last_run": None, "figures": {}, "registers": {}, "versions": {}}


def merge(state, reading, today):
    """Updates the state in place and returns what changed, as plain sentences."""
    first, changes = state["last_run"] is None, []

    for name, entries in reading.registers.items():
        before = state["registers"].get(name)
        label = name.replace("_", " ")
        if name in ROLLING:
            for key, value in entries.items():
                if key not in (before or {}):
                    changes.append(f"New in {label}: {value[0]} ({key})")
            state["registers"][name] = {**(before or {}), **entries}
            continue
        if not entries or (before and len(entries) < len(before) * SHRINK_LIMIT):
            reading.problems.append(
                {
                    "source": label,
                    "problem": f"{len(entries)} entries, was {len(before or {})}; kept the last good list",
                }
            )
            reading.figures = [f for f in reading.figures if f["period"] != today]
            continue
        if before is not None:
            changes += [f"Added to {label}: {n}" for n in sorted(set(entries) - set(before))]
            changes += [f"Removed from {label}: {n}" for n in sorted(set(before) - set(entries))]
            for n in sorted(set(entries) & set(before)):
                gained = [x for x in entries[n] if x not in before[n]]
                lost = [x for x in before[n] if x not in entries[n]]
                if gained or lost:
                    parts = [f"now {', '.join(gained)}"] if gained else []
                    parts += [f"no longer {', '.join(lost)}"] if lost else []
                    changes.append(f"Changed in {label}: {n}, {'; '.join(parts)}")
        state["registers"][name] = entries

    for name, version in reading.versions.items():
        before = state["versions"].get(name)
        if before and before != version:
            changes.append(f"{name} moved from {before} to {version}")
        state["versions"][name] = version

    known = {metric for metric, periods in state["figures"].items() if periods}
    for f in reading.figures:
        periods = state["figures"].setdefault(f["metric"], {})
        before = periods.get(f["period"])
        saved = {k: f[k] for k in ("value", "unit", "source", "method")}
        # Daily counts of a register are covered by the lines above.
        daily = f["period"] == today and f["method"] == "collected"
        if before is None:
            # The first read of a series brings its whole past, which is not news.
            if f["metric"] in known and not daily:
                changes.append(f"New figure: {f['metric']} {f['period']} = {f['value']:,} {f['unit']}")
        elif before["value"] != f["value"] and not daily:
            changes.append(
                f"Revised by the source: {f['metric']} {f['period']} "
                f"from {before['value']:,} to {f['value']:,} {f['unit']}"
            )
        periods[f["period"]] = {**saved, "first_seen": (before or {}).get("first_seen", today)}

    if reading.read:
        state["last_run"] = today
    if first and reading.read:
        return ["First run: nothing to compare with yet.", *changes]
    return changes


def latest(state):
    return [
        (metric, max(periods), periods[max(periods)])
        for metric, periods in sorted(state["figures"].items())
        if periods
    ]


def private_folder(path):
    out = Path(path).expanduser().resolve()
    if out == REPO or REPO in out.parents:
        raise SystemExit(
            f"{out} is inside this public repository. Choose a private folder: some sources "
            "do not allow republishing."
        )
    return out


def load(out, market):
    path = out / market / "state.json"
    return json.loads(path.read_text("utf-8")) if path.exists() else empty_state(market)


def save(out, market, state):
    folder = out / market
    folder.mkdir(parents=True, exist_ok=True)
    temporary = folder / "state.json.tmp"
    temporary.write_text(json.dumps(state, ensure_ascii=False, indent=1) + "\n", "utf-8")
    os.replace(temporary, folder / "state.json")


def run(market, out, today):
    reading, state = Reading(), load(out, market)
    MARKETS[market](reading, today)
    changes = merge(state, reading, today)
    if reading.read:
        save(out, market, state)
    lines = [f"# {market}, read {today}", "", "## What changed"]
    lines += [f"- {c}" for c in changes] or ["- Nothing."]
    lines += ["", "## Latest figures"]
    lines += [
        f"- {metric} {period}: {v['value']:,} {v['unit']} ({v['method']}, {v['source']})"
        for metric, period, v in latest(state)
    ] or ["- None saved."]
    lines += [f"- {name}: {version}" for name, version in state["versions"].items()]
    lines += ["", "## Not read"]
    lines += [f"- {p['source']}: {p['problem']}" for p in reading.problems] or ["- Everything was read."]
    report = "\n".join(lines) + "\n"
    (out / market).mkdir(parents=True, exist_ok=True)
    (out / market / f"report-{today}.md").write_text(report, "utf-8")
    print(report)
    return bool(reading.read)


def record(args, out):
    """Saves one figure that a person or a search found, with where it came from."""
    if not re.fullmatch(r"\d{4}(-\d{2}(-\d{2})?)?", args.period):
        raise SystemExit("--period is YYYY, YYYY-MM or YYYY-MM-DD")
    if not args.source.startswith("https://"):
        raise SystemExit("--source is the https address of the page with the figure")
    state, reading = load(out, args.market), Reading()
    value = int(args.value) if float(args.value).is_integer() else args.value
    reading.figures.append(
        figure(args.metric, args.period, value, args.unit, args.source, args.method)
    )
    reading.read.append(args.source)
    last_run = state["last_run"]
    before = state["figures"].get(args.metric, {}).get(args.period, {}).get("value")
    merge(state, reading, args.today)
    state["last_run"] = last_run
    save(out, args.market, state)
    if before is None:
        print(f"Saved {args.metric} {args.period} = {value:,} {args.unit}")
    elif before == value:
        print("Already saved, no change.")
    else:
        print(f"Changed {args.metric} {args.period} from {before:,} to {value:,} {args.unit}")


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    parser.add_argument("market", choices=[*MARKETS, "all", "record"])
    parser.add_argument("--out", required=True, help="private folder for the saved state")
    parser.add_argument("--today", default=dt.date.today().isoformat())
    parser.add_argument("--market", dest="record_market", choices=list(MARKETS))
    for name in ("metric", "period", "unit", "source"):
        parser.add_argument(f"--{name}")
    parser.add_argument("--value", type=float)
    parser.add_argument(
        "--method",
        choices=["opened", "search"],
        help="opened: read on the page itself. search: seen only in a search result",
    )
    args = parser.parse_args(argv)
    out = private_folder(args.out)
    if args.market == "record":
        needed = ("record_market", "metric", "period", "value", "unit", "source", "method")
        missing = [n for n in needed if getattr(args, n) is None]
        if missing:
            parser.error(f"record also needs: {', '.join(missing)}")
        args.market = args.record_market
        record(args, out)
        return 0
    chosen = list(MARKETS) if args.market == "all" else [args.market]
    results = [run(market, out, args.today) for market in chosen]
    return 0 if any(results) else 1


if __name__ == "__main__":
    sys.exit(main())
