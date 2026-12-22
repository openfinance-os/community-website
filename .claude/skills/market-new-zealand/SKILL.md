---
name: market-new-zealand
description: >-
  Collect and explain what is happening in New Zealand open banking and the consumer data right: accredited requestors, monthly payments and data requests, and rule changes. Use for the weekly market watch, for questions about open banking in New Zealand, or before editing a New Zealand edition.
---

# Open banking in New Zealand

## How the market works

- The Customer and Product Data Act 2025 is the law. The ministry of business (MBIE) is the
  regulator, keeps the register and publishes the figures.
- Regulated open banking began on 1 December 2025 with the largest banks.
- Accredited requestors ask for data or start payments. Many act for other businesses.
- The industry's API Centre at Payments NZ wrote the first standards. It
  [closed at the end of September 2026](https://www.apicentre.paymentsnz.co.nz/news/articles/payments-nz-announces-closure-of-api-centre/)
  and MBIE now keeps them.

## Run it

```bash
python3 tools/markets/collect.py new-zealand --out "$MARKET_WATCH_DIR"
```

`MARKET_WATCH_DIR` is a private folder outside this repository; the collector refuses to save
inside it. Read `tools/markets/README.md` first for the shared steps, wording and publishing rules.

The ministry's site turns automated readers away, so the collector only checks whether that has
changed. Do not get around the block with another browser or a disguised request.

| Source | What it gives | Updated |
| --- | --- | --- |
| [Uptake](https://www.mbie.govt.nz/business-and-employment/business/consumer-data-right/consumer-data-right-in-aotearoa-new-zealand/uptake-of-consumer-data-right) | Payment requests, their value, data requests | Monthly |
| [Register](https://www.mbie.govt.nz/business-and-employment/business/consumer-data-right/register) | Banks and accredited requestors | As approvals are made |

## Get the monthly figures by search

Search for `MBIE uptake of consumer data right open banking payment requests`. Search results can
be a month behind the page, so check which month a figure belongs to. Save a figure you find with its source and how you saw it:

```bash
python3 tools/markets/collect.py record --market new-zealand --out "$MARKET_WATCH_DIR" \
  --metric payment_requests --period 2026-11 --value 918900 --unit requests \
  --source "<address of the page>" --method opened
```

Use `--method opened` only when you or a person read the page itself, and `--method search` when
the figure was seen only in a search result.

Keep to these names: `payment_requests`, `payment_value_nzd`, `data_requests`,
`accredited_requestors`.

When a new month is out and only a search result shows it, ask for a person to open the page and
confirm the figure.

## Check by search each week

- New accreditations, and banks joining.
- MBIE consultations and its consumer data right newsletter.
- Electricity or other sectors being added.

## What may be published

[MBIE content](https://www.mbie.govt.nz/copyright) is under CC BY 4.0. Credit the ministry. Logos
and photos are excluded. Publish only figures saved as `opened`.
