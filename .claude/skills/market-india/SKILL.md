---
name: market-india
description: >-
  Follow the Account Aggregator framework in India: RBI rules, official announcements and published totals. Use for the weekly market watch, for questions about open finance or account aggregators in India, or before editing an India edition.
---

# Account aggregators in India

## How the market works

- The Reserve Bank of India (RBI) licenses account aggregators, a kind of non-bank company that
  carries consent and data but may not read or keep the data.
- Financial information providers hold the data; financial information users receive it. Banks,
  insurers, pension and securities firms take part, under four regulators.
- ReBIT, an RBI company, writes the technical standard. Sahamati is the industry body and publishes
  the usage figures.
- It carries data only. Payments run on UPI, which is separate.

## Run it

```bash
python3 tools/markets/collect.py india --out "$MARKET_WATCH_DIR"
```

`MARKET_WATCH_DIR` is a private folder outside this repository; the collector refuses to save
inside it. Read `tools/markets/README.md` first for the shared steps, wording and publishing rules.

| Source | What it gives | Updated |
| --- | --- | --- |
| [RBI press releases](https://www.rbi.org.in/pressreleases_rss.xml) | Releases that mention account aggregators | Daily; the feed holds only recent items, so most weeks find none |

## Sahamati's figures

Sahamati publishes a monthly table of accounts linked, consents and data deliveries. Its
[terms](https://sahamati.org.in/terms-and-conditions/) restrict collecting and republishing, so
this repository holds no reader for it, and nothing from it may be published until Sahamati agrees
in writing. The maintainer decides separately on any private trial; follow the instructions given
with the run. When Sahamati agrees, record that here and add a parser.

The [Ministry of Finance](https://financialservices.gov.in/account-aggregator-framework) repeats
some totals now and then. Those can be cited, with their date.

## Check by search each week

- RBI directions on account aggregators, and new or cancelled licences.
- Statements with usage totals from RBI, the finance ministry or the
  [government press office](https://www.pib.gov.in/). These are official and can be cited.
- Changes to the ReBIT standard.

Save a figure you find with its source and how you saw it:

```bash
python3 tools/markets/collect.py record --market india --out "$MARKET_WATCH_DIR" \
  --metric accounts_linked --period 2026-10 --value <number> --unit accounts \
  --source "<address of the page>" --method opened
```

Use `--method opened` only when you or a person read the page itself, and `--method search` when
the figure was seen only in a search result.

## What may be published

Official statements, as single figures with a link. Nothing from Sahamati until it agrees.
