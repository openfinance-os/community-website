# Ecosystem Watch

The **Ecosystem Watch** is an independent weekly monitor of the UAE Open
Finance ecosystem (Al Tareq / Nebras / CBUAE), served at
[`/observatory/watch/`](https://openfinance-os.org/observatory/watch/).
It reports API & payment volumes, standards/spec changes across all three
publication layers (GitHub / Confluence / website), and CBUAE release
compliance by tier — treating every institution as a neutral peer row.

It migrated here from a standalone Cloudflare Pages project
(`ecosystem-watcher.openfinance-os.org`, which now redirects to this page).

## How it works

```
weekly job ──▶ data/watch/payload.json   (the numbers + findings, recomputed each run)
              data/watch/state.json     (diff basis for the next run)
              data/watch/history.json   (week-over-week trend, ~26 entries)
                     │  git commit + push
                     ▼
Astro build ──▶ src/pages/observatory/watch/index.astro
              injects payload into tools/watch/watch.template.html (__DATA__)
                     ▼
Cloudflare Pages ──▶ openfinance-os.org/observatory/watch/
```

A scheduled Claude job runs every Monday morning (Dubai time). Each run it:

0. Runs `of_watch_metrics.py guard` first. If the source data has not advanced
   since the last run (same `asOfData`, no headline signal moved), it skips the
   heavy recompute and the `history.json` append (no duplicate history rows),
   but still checks standards, Confluence, the directory and news, and commits a
   small heartbeat (`payload.checked`) so readers can see the watch looked this
   week. Countdowns never need re-stamping: the page computes them in the browser.
1. Recomputes every figure from the freshly downloaded Nebras metrics logs
   and the production Trust Framework directory (never copies numbers
   forward). The log-derived block is produced by `of_watch_metrics.py compute`
   (money summed in integer fils, not float AED), and `of_watch_metrics.py
   verify` re-derives it from source and checks the payload to the digit before
   publishing — catching both internal-consistency failures **and** drift from
   the raw logs (an internally-consistent hand edit that no longer matches the
   source passes the old assertions but fails `verify`).
2. Diffs standards/specs (api-specs main **and** the website spec branch),
   release notes & errata, Confluence (OF space), GitHub org activity, and
   CBUAE news against `data/watch/state.json`.
3. Rebuilds `data/watch/payload.json`, appends to `history.json`, overwrites
   `state.json`, and commits the three files to this repo. The site rebuild
   does the rest.

The job's full prompt lives at [`routine-prompt.md`](./routine-prompt.md) — it is
the instruction set pasted into the scheduled Claude Code routine
(claude.ai/code/routines) that fires every Monday.

## Files

| Path | Purpose |
| --- | --- |
| `watch.template.html` | Self-contained dashboard template; consumes the payload via `var D=__DATA__` |
| `build_watch_page.py` | Standalone preview builder (the site build uses the Astro page instead) |
| `of_watch_metrics.py` | Deterministic recompute of the log-derived metrics (money in integer fils; includes the `reliability` block: per-bank daily 5xx share for the last full month (banks only; no response time, which stays "not published"), rendered as Operations › Daily server errors by bank. It is an observation from the public log, not uptime) + `verify` (source-fidelity self-check) + `guard` (early-exit when data hasn't advanced). Transparently decodes the sharded `api-log-index.json` format the feed moved to in Sep 2026 (see "API log format" below) |
| `of_watch_github.py` + `../../.github/workflows/nebras-github-sync.yml` | Daily snapshot of the public Nebras-Open-Finance GitHub org into `data/watch/nebras-github.json` (repos, branches, commits, compares, PRs, issues, tags, releases), and `diff` against `state.repos` for §3a. See "Nebras GitHub snapshot" |
| `of_watch_specdiff.py` | Field-level OpenAPI diff of the tracked spec surface via `raw.githubusercontent.com` — works with no GitHub API (see "Degraded GitHub scope") |
| `test_of_watch_*.py` | No-network unit tests (`for t in tools/watch/test_of_watch_*.py; do python3 $t; done`) |
| `of_watch_breaking.py` | Builds the `breaking` payload block from the api-specs breaking-changes registers; auto-routes registers on a not-yet-final standards line (rc/draft/beta, or simply newer than `--current-version`) into `pending` instead of requiring hand-classification |
| `of_watch_entities.py` + `../../data/watch/entities.json` | Who each log key / directory org is (name, bank or insurer, CBUAE tier). Every tool reads this; unknown identifiers are reported, never guessed |
| `of_watch_payload.py` | No-network payload linter: neutral field names, short reader text, typed status/since on every change, 5-line summary, heartbeat, and board due dates cross-checked against the OF Roadmap reference. Also run by `verify` |
| `../../scripts/build-standards-changes.ts` + `../../data/watch/standards-changes.json` | Builds the data for `/observatory/watch/changes/` from Nebras's community-standards registers (API Hub releases, errata, v2.1 → v2.2 changelog). `--check` reports drift, `--validate FILE` checks shape and links without running upstream code. Synced daily by `standards-changes-sync.yml` |
| `of_roadmap.py` + `../../data/watch/references/of-roadmap.json` | Reads the CBUAE LFI release deadlines from the public OF Confluence Roadmap (page 6259008), keeping the `<time datetime>` dates and merged cells a text read loses. `--check` reports drift, `--write` refreshes the reference file |
| `whats_live.py` | Recomputes nebras-open-finance.com/program/whats-live (a JS-only page) from its public feeds with the page's own rules: commercial go-live per LFI server, live/testing TPPs over the rolling 30-day window. `--state` diffs and stores `state.whatsLive`; `--payload` writes the `whatsLive` block the page renders under Adoption. Stdlib only; the same file ships as the open-finance-uae skill's `scripts/whats_live.py` (middleleap/ai-dlc) — keep the two identical |
| `../../.github/workflows/watch-automerge.yml` | Merges the routine's weekly PR when CI finishes green, only if its whole diff is `data/watch/{payload,state,history,entities}.json` and every check run on the head commit succeeded; anything else waits for a human |
| `of_watch_production.py` | Builds the production adoption grid from the Trust Framework directory + metrics logs; the "last two full months" traffic window is computed dynamically from the log itself, not a hardcoded month pair |
| `../../data/watch/payload.json` | Latest weekly payload (rendered by the page) |
| `../../data/watch/state.json` | Diff basis between runs |
| `../../data/watch/history.json` | Week-over-week history (~26 runs) |
| `../../data/watch/references/` | CBUAE market-adoption timeline (mandate dates used by the deadline radar) |

## Local preview

```bash
python3 tools/watch/build_watch_page.py \
  tools/watch/watch.template.html data/watch/payload.json /tmp/watch.html
open /tmp/watch.html
```

Or just `npm run build` — the page lands in `dist/observatory/watch/index.html`.

## Metrics recompute & verification

```bash
# recompute the log-derived block from the live feeds (money in integer fils)
python3 tools/watch/of_watch_metrics.py compute

# gate the current payload against a fresh recompute (exit 1 on any mismatch)
python3 tools/watch/of_watch_metrics.py verify --payload data/watch/payload.json

# did the source data advance since the last run?
#   exit 0 = advanced (full recompute + commit + history append)
#   exit 3 = unchanged, not stale (skip the heavy recompute/commit)
#   exit 4 = unchanged AND stale — asOfData hasn't advanced in --stale-days
#            days (default 10) since state["asOfDataSince"]; same skip
#            behaviour as exit 3, but treat it as its own §2 alert (the
#            upstream Nebras log feed may itself have stalled, not just
#            gone quiet for this one run)
python3 tools/watch/of_watch_metrics.py guard --state data/watch/state.json

# unit tests (no network)
python3 tools/watch/test_of_watch_metrics.py
python3 tools/watch/test_whats_live.py

# What's Live (commercial go-live) — diff vs state, refresh state + payload
python3 tools/watch/whats_live.py --state data/watch/state.json --payload data/watch/payload.json
```

`compute`/`verify`/`guard` fetch the live logs by default; pass `--api/--auth/--pay`
with local snapshots for offline runs.

On an ADVANCED run (exit 0), reset `state["asOfDataSince"]` to that run's date
when state.json is rewritten — it anchors the exit-4 staleness clock for future
runs. `guard` also accepts `--today` (default: today) and `--stale-days`
(default: 10) to override the clock/threshold, e.g. for testing.

## API log format

As of Sep 2026, `nebras-open-finance.com/api/api-log.json` itself 200s with
the site's HTML shell instead of the flat JSON array it used to serve — the
log moved to a sharded, dictionary-encoded format: `api-log-index.json`
lists per-quarter shard filenames under the same `/api/` path, and each shard
is `{v, fields, dicts, rows}` (see `of_watch_metrics.py`'s "API LOG FORMAT"
docstring for the exact decode). `of_watch_metrics._get_api_rows` and
`of_watch_production._fetch_log` both decode this transparently — every
caller (`compute`, `verify`, `guard`, the production grid) still sees the
same flat list-of-dicts shape as before, live or from a `--api` snapshot. If
Nebras changes the wire format again, `_rows_from_api_json` is the one place
to teach it a third shape; a mismatch it can't parse fails loudly there
rather than silently returning zero/garbage rows further downstream.

## Degraded GitHub scope

The spec/standards layer (§3a/§3b) reads the `Nebras-Open-Finance` org, which is
separate from this repo. If the routine's session is scoped only to
`openfinance-os/community-website`, the GitHub integration returns **403** for
`api.github.com`, `github.com`, and `codeload` — so org repo enumeration, branch
heads, commit/PR history, and compare diffs are unavailable.

- **Full fix:** widen the session's GitHub scope (on claude.ai/code, the
  environment's repository configuration — not the network egress list) to
  include the `Nebras-Open-Finance` public repos (`api-specs`,
  `community-standards`, `postman`, `.github`, `agentic-toolkit`). Requires the
  Claude Code GitHub App to be authorized on that org.
- **Partial fix (works with no config):** `raw.githubusercontent.com` stays
  reachable, and `state.specFiles` stores each tracked file's **git blob SHA-1**,
  so the field-level OpenAPI diff needs no API. `of_watch_specdiff.py` fetches
  every tracked path via raw, recomputes the blob SHA-1, and reports changed /
  missing files with version + endpoint-count deltas and blob URLs:

  ```bash
  python3 tools/watch/of_watch_specdiff.py --state data/watch/state.json --ref main
  ```

  `--probe` closes most of the new-file gap without the API: it checks
  convention-derived successor folders (next minor / major version, next errata —
  e.g. `v2.2.x`, `v2.1-errata4`) for the families already tracked, so a new
  version line appearing (e.g. the Dec-2026 V2.2 uplift) is caught early.

  **Residual gap, now closed by the daily snapshot:** a brand-new *family*
  filename or non-conventional path, new branches, and commit/PR history are
  not visible through raw. The `Nebras-Open-Finance` org cannot be added to the
  session's API scope without the Claude GitHub App on that org, so a GitHub
  Actions job reads it instead (below).

## Nebras GitHub snapshot

`.github/workflows/nebras-github-sync.yml` runs daily. Its `GITHUB_TOKEN` can
read public repos in any org, so it runs

```bash
python3 tools/watch/of_watch_github.py snapshot --out data/watch/nebras-github.json
```

and commits the file when the org changed: every public repo, its
default-branch commits, all branch heads, `compare default...<branch>`
(ahead/behind + files), open pull requests, recently updated issues, tags and
releases, each with its URL. It only makes GET calls and never runs upstream
code; the file carries no timestamp, so unchanged days make no commit.

The routine reads the file instead of the API (§3a):

```bash
python3 tools/watch/of_watch_github.py diff --state data/watch/state.json \
  --snapshot data/watch/nebras-github.json --out /tmp/github-diff.json
```

It prints new repos, moved heads with the commits since the last run, branch
moves with compare URLs, and pull requests not seen before; `reposState` and
`pullsState` in the JSON go to `state.repos` and `state.githubPulls`. If the
snapshot is missing or the sync fails, plain git still works from the session
(`git ls-remote`, a blob-less shallow clone) for branch heads and commits, but
not for the repo list, pull requests or issues.

## Page layout (reader-first)

The page answers five questions in its first screen — a "This week" summary
(Standards, Operations, Adoption, Deadlines, Alerts), then dated alerts
(New / Changed first, Standing collapsed). Below that: the hero charts with
week-over-week markers, the spec-change table, breaking changes as counts with
the full register one click away, a deadline timeline for both tiers, the
heatmaps, operations and economics. The job's long working notes live in
`payload.audit` and render only inside the collapsed "Run log" at the bottom.

The payload format is documented in `routine-prompt.md` → "PAYLOAD FORMAT" and
enforced by `of_watch_payload.py`.

## Editorial stance

The watch is ecosystem-neutral regulatory oversight. It singles out no
individual institution: every LFI and TPP appears only as a row in league
tables, adoption lists, and heatmaps, identical to its peers. This is enforced
in the schema: no payload field may be named after an institution, and headline
cards are chosen by rank rather than fixed to a name. Every change it
reports carries a clickable source URL (GitHub commit/compare, Nebras page,
Confluence page, CBUAE rulebook, or the production directory).

### Website presentation

The Astro page uses the shared site layout, navigation, local DM Sans fonts, search, theme persistence and founder footer. `src/lib/watch-document.ts` scopes the template CSS to the dashboard and embeds the saved payload safely, retaining the no-JavaScript briefing. Status counts use accessible theme colors separately from chart fills; numeric values and evidence semantics are unchanged. Watch retains its narrower explicit-navigation analytics configuration when using the shared shell.
