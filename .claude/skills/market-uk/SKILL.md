---
name: market-uk
description: >-
  Collect and explain what is happening in UK open banking: monthly API calls, payments, availability and rule changes. Use for the weekly market watch, for questions about open banking in the UK, or before editing a UK edition.
---

# Open banking in the United Kingdom

## How the market works

- The Financial Conduct Authority (FCA) supervises. Open Banking Limited (OBL) keeps the standard,
  the directory and the monthly figures.
- The nine largest banks were ordered to open up by the competition authority (CMA); other
  providers take part under payment services rules.
- Third parties call banks directly. There is no central hub as in the UAE.
- The Data (Use and Access) Act 2025 lets the government give the FCA new powers over open
  banking. The FCA plans long-term rules, and a "Future Entity" is due to take over from OBL.

## Run it

```bash
python3 tools/markets/collect.py uk --out "$MARKET_WATCH_DIR"
```

`MARKET_WATCH_DIR` is a private folder outside this repository; the collector refuses to save
inside it. Read `tools/markets/README.md` first for the shared steps, wording and publishing rules.

| Source | What it gives | Updated |
| --- | --- | --- |
| [API performance](https://www.openbanking.org.uk/api-performance/) and the CSV it links to | Two years of calls, payments, response time and availability | Monthly |

The figures are monthly, so three weeks in four show no new figure. That is normal.

## Check by search each week

- FCA: consultations, policy statements and letters on open banking and open finance.
- HM Treasury: regulations made under the Data (Use and Access) Act 2025.
- The Future Entity: who is chosen, and when it takes over.
- Commercial variable recurring payments: launch steps and pricing.
- OBL: new versions of the standard, and the impact report.

## Read the figures with care

- Total payments = `single_payments` + `variable_recurring_payments`. Name both parts.
- `payment_api_calls` counts calls, not payments. Do not mix them.
- The figures cover the banks that report to OBL, not every provider in the country.

## What may be published

The specifications are under the [MIT licence](https://www.openbanking.org.uk/open-licence/). The
[website terms](https://www.openbanking.org.uk/terms-conditions/) limit content to personal use and
rule out commercial use without a licence. Until OBL agrees, quote single figures with a link and do
not republish the monthly file or a table built from it.
