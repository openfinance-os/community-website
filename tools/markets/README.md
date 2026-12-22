# Market watch

A weekly read of open finance in five markets besides the UAE: Brazil, the United Kingdom,
Australia, New Zealand and India. The UAE has its own, deeper job in [`tools/watch`](../watch/README.md).

| Part | What it does |
| --- | --- |
| `collect.py` | Reads the public sources, compares with the last run and saves the result |
| `test_collect.py` | Tests, no network needed: `python3 tools/markets/test_collect.py` |
| `routine-prompt.md` | The instructions for the weekly run |
| `.claude/skills/market-watch/SKILL.md` | All markets at once: the global update, and the refresh of pages cloud servers cannot read |
| `.claude/skills/market-*/SKILL.md` | One skill per market: how it works, sources, traps, what may be published |

## Where the data goes

Into a private folder given with `--out`, never into this public repository. The reason is
permission: the sources differ in what they allow, and some have not been asked yet. The collector
refuses a folder inside the repository.

Each market gets `state.json` (all figures, registers and versions seen so far) and one
`report-DATE.md` per run.

## What each market allows

This is a plain reading of the published terms on 22 December 2026, not legal advice.

| Market | Automated reading | Republishing |
| --- | --- | --- |
| Brazil | Directory and dashboard are open; the news page blocks it | Unclear for the data; ask the association |
| United Kingdom | Monthly CSV is offered for download | Not for commercial use without a licence; ask OBL |
| Australia | Register API is open; the performance page is read on request | Website is CC BY 3.0 AU; the API is not mentioned |
| New Zealand | Refused to servers; the page is read on request | CC BY 4.0 with credit |
| India | Sahamati's terms restrict it, so no reader here; RBI's press feed is open | Not without Sahamati's consent |

## Rules for every market

1. Never get around a block, a login or a term of use. Report it and move on.
2. Every figure keeps its source, its period and how it was seen: `collected`, `opened` or `search`.
   A figure seen only in a search result is a lead, not a fact to publish.
3. A failed source is reported as failed. Never present a saved figure as freshly read.
4. Never rank countries or compare their totals side by side. They count different things.
5. Publish nothing from this folder. A person decides what goes on the site.

## Adding a market

Add a `collect_*` function and an entry in `MARKETS`, a test for its parser, and a skill. Read the
source's terms and `robots.txt` first and write what they say in the skill.
