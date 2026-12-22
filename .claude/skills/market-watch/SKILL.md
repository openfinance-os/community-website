---
name: market-watch
description: >-
  Write the open finance update for every market at once: global news, the UAE, Brazil, the UK, Australia, New Zealand and India. Use for the weekly market watch, when asked what is going on in open finance globally or across countries, or when asked to refresh the figures that cloud servers cannot read.
---

# Market watch: every market in one update

Use a single market's skill (`market-brazil`, `market-uk`, `market-australia`,
`market-new-zealand`, `market-india`) for a question about one country. Use this one for all of
them together, or for a refresh.

`MARKET_WATCH_DIR` is a private folder outside this repository. Read `tools/markets/README.md`
first for the shared rules.

## Write the update

Follow [`tools/markets/routine-prompt.md`](../../../tools/markets/routine-prompt.md) step by step.
It is the same list the weekly run uses, so a change there changes both.

Put the newest week on top and keep the older ones. For each week:

1. One or two sentences on what matters most.
2. Globally: the EU, the United States, Canada, the Gulf, Latin America and Asia.
3. The UAE, then one short section per market: usage first, then rules, then what is still open.
4. What to watch next, as a table of date, place and event.
5. How sure we are: which items rest on the press, a law firm or a search result.

## Refresh the two pages cloud servers cannot read

Do this only when the maintainer asks and their computer is on.

1. New Zealand: read the data tables on the uptake page, as `market-new-zealand` describes. Save
   new and revised months.
2. Australia: read the six figures on the performance dashboard, as `market-australia` describes.
3. Compare with the saved figures before you report. Say plainly when nothing is new, and close the
   pages you opened.

## Mistakes already made once

- **People and consents are different.** Brazil's "consentimentos únicos" counts a customer once at
  each institution. Read a source's own definition before you call a total "people".
- **Deadlines move.** India's date for account aggregators to work with each other moved forward by
  a month, and an older article still gave the old one. Search for a later report before you quote
  a date.
- **Dashboards are revised.** The same day's figure can change. Save the newer one.
- **Countries count different things.** Never rank them or put their totals side by side.
