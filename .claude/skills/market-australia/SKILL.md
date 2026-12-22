---
name: market-australia
description: >-
  Collect and explain what is happening in the Australian Consumer Data Right: brands on the register, accredited recipients, standards versions and rule changes. Use for the weekly market watch, for questions about open banking or the CDR in Australia, or before editing the Australia edition.
---

# The Consumer Data Right in Australia

## How the market works

- Treasury makes the rules. The competition regulator (ACCC) accredits, keeps the register and
  enforces. The Data Standards Body writes the technical standard. The privacy regulator is the OAIC.
- It covers banking, energy and non-bank lending, so it is wider than open banking.
- Data holders share; accredited data recipients receive. Payments are not part of it today.

## Run it

```bash
python3 tools/markets/collect.py australia --out "$MARKET_WATCH_DIR"
```

`MARKET_WATCH_DIR` is a private folder outside this repository; the collector refuses to save
inside it. Read `tools/markets/README.md` first for the shared steps, wording and publishing rules.

| Source | What it gives | Updated |
| --- | --- | --- |
| [Data holder brands](https://api.cdr.gov.au/cdr-register/v1/all/data-holders/brands/summary) | Brands by industry | Continuously |
| [Data recipients](https://api.cdr.gov.au/cdr-register/v1/all/data-recipients) | Accredited firms and their status | Continuously |
| [Standards](https://consumerdatastandardsaustralia.github.io/standards/) | Current version | At each release |

The [performance page](https://www.cdr.gov.au/performance) does not answer cloud servers, so
the weekly run leaves it out. When the maintainer asks for a refresh and their computer is on, open
it once in the built-in browser there, scroll to the dashboard, wait for it to load and read the six
figures from a screenshot. Leave the filters at all sectors and the last
30 days, and use the last day shown as the period:

```bash
python3 tools/markets/collect.py record --market australia --out "$MARKET_WATCH_DIR" \
  --metric active_authorisations --period 2026-12-22 --value 1801829 --unit authorisations \
  --source "<address of the page>" --method opened
```

Use `--method opened` only when you or a person read the page itself, and `--method search` when
the figure was seen only in a search result.

Keep to these names: `active_authorisations`, `api_calls_30_days`, `availability_30_days`,
`high_priority_within_threshold_30_days`, `high_priority_response_30_days`,
`server_error_rate_30_days`. The dashboard shows the last 30 days
by default, so a week that is not read is a gap. Leave the gap; never fill it with an estimate.

## Check by search each week

- Treasury and ACCC announcements on the Consumer Data Right.
- Non-bank lending: product data was due from 13 July 2026, and customer data in steps from
  9 November 2026 and 10 May 2027. Confirm at the [ACCC page](https://www.cdr.gov.au/rollout/cdr-non-bank-lenders-sector)
  before quoting; sources describe the size limits differently.
- Any move to add payments or other actions.

## Read the figures with care

- The register answers differently by version. Version 1 leaves out non-bank lenders (199 brands on
  22 December 2026); version 2, which the collector asks for, includes them (389 on the same day).
- A brand is not a company. One bank can hold several brands.
- Being on the register does not prove that a brand is sharing data.

## What may be published

The [website](https://www.cdr.gov.au/disclaimer-copyright) is under CC BY 3.0 Australia. Credit
"© Commonwealth of Australia". Logos and third-party content are excluded, and the data feed is not
mentioned. The ACCC asks to be contacted before its information is republished, so a person should
do that once before the edition opens.
