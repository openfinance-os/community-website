---
name: market-brazil
description: >-
  Collect and explain what is happening in Open Finance Brasil: institutions and their APIs, active consents, API calls and rule changes. Use for the weekly market watch, for questions about open finance in Brazil, or before editing the Brazil edition.
---

# Open finance in Brazil

## How the market works

- The central bank (Banco Central do Brasil) and the national monetary council (CMN) set the rules.
  The Associação Open Finance runs the shared services, the directory and the public dashboard.
- Banks call each other directly; there is no central hub as in the UAE. The directory lists who
  runs which API.
- A _transmissor_ holds the data, a _receptor_ receives it. Pix payments are started by an
  _iniciador_ (ITP) from an account at a _detentor_.

## Run it

```bash
python3 tools/markets/collect.py brazil --out "$MARKET_WATCH_DIR"
```

`MARKET_WATCH_DIR` is a private folder outside this repository; the collector refuses to save
inside it. Read `tools/markets/README.md` first for the shared steps, wording and publishing rules.

| Source | What it gives | Updated |
| --- | --- | --- |
| [Directory](https://data.directory.openbankingbrasil.org.br/participants) | Every institution and its API families | Continuously |
| [Citizen dashboard](https://dashboard.openfinancebrasil.org.br/transactional-data/active-consents/receivers) | Active consents, customers counted at each institution, data and payment API calls | Weekly points, up to four weeks behind |

## Check by search each week

The association's news page turns automated readers away, so use web search.

- New resolutions and normative instructions from the central bank on Open Finance.
- Version changes in the [OpenAPI repository](https://github.com/OpenBanking-Brasil/openapi).
- Credit portability, automatic Pix and payments without redirection: launch dates and scope.

Search in Portuguese as well as English, for example `Open Finance resolução Banco Central`.

## Read the figures with care

- No figure here is a number of people. `active_consents` counts consents, and one person can hold
  many. `personal_customers_by_institution` and `business_customers_by_institution` count a customer
  once at each institution that receives their data, so someone who shares with three institutions
  is counted three times. The dashboard calls this "consentimentos únicos". Never write it as
  people.
- The dashboard counts missing or inconsistent reports as zero, so a sudden fall is often a
  reporting gap. Say so before calling it a trend.
- The most recent weeks can be revised. The collector reports revisions.

## What may be published

The [website terms](https://openfinancebrasil.org.br/termos-e-condicoes-de-uso/) bar copying the
public website and developer portal without written permission. They do not mention the directory
file or the dashboard. Until the association confirms, publish totals with a link and no lists of
institutions.
