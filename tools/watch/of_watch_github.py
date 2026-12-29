#!/usr/bin/env python3
"""Snapshot of the public Nebras-Open-Finance GitHub org, for the Watch.

WHY THIS EXISTS
---------------
The weekly routine (tools/watch/routine-prompt.md §3a) has to list every
Nebras repo, branch head, open pull request, recent issue, tag and release.
The routine's Claude session is bound to this repository, so the GitHub API
answers 403 for the Nebras org. Git reads still work there, but they cannot
list repos, pull requests or issues.

A GitHub Actions job has no such limit: its token can read public repos in any
org. `.github/workflows/nebras-github-sync.yml` runs `snapshot` daily and
commits the result to `data/watch/nebras-github.json`. The routine reads that
file (and runs `diff` against state.json) instead of calling the API.

The script only reads the GitHub REST API (GET). It never runs upstream code.

USAGE
-----
    # build the snapshot (GITHUB_TOKEN from the env is used when set)
    python3 tools/watch/of_watch_github.py snapshot --out data/watch/nebras-github.json

    # check a snapshot's shape and links (no network)
    python3 tools/watch/of_watch_github.py validate data/watch/nebras-github.json

    # what changed vs state.repos (no network); prints a summary, writes JSON
    python3 tools/watch/of_watch_github.py diff --state data/watch/state.json \\
        --snapshot data/watch/nebras-github.json --out /tmp/github-diff.json

The diff JSON carries `reposState`, already in the state.repos shape
({headSha, headDate, pushedAt, branches}), for the routine to persist.
"""
import argparse
import json
import os
import re
import sys
import urllib.error
import urllib.request

ORG = "Nebras-Open-Finance"
API = "https://api.github.com"
WEB = "https://github.com"
SCHEMA = 1
MAX_PAGES = 10
COMMITS = 30
ISSUES = 20
TAGS = 30
RELEASES = 10
COMPARE_FILES = 100


# ---------------------------------------------------------------- fetching

def _http_get(url, token=None):
    req = urllib.request.Request(url, headers={
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "openfinance-os-watch",
    })
    if token:
        req.add_header("Authorization", f"Bearer {token}")
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode("utf-8"))


def make_fetch(token=None):
    """Return fetch(path) -> parsed JSON, or None on 404/409 (empty repo)."""
    def fetch(path):
        try:
            return _http_get(API + path, token)
        except urllib.error.HTTPError as e:
            if e.code in (404, 409):
                return None
            raise
    return fetch


def _paged(fetch, path, per_page=100):
    sep = "&" if "?" in path else "?"
    out = []
    for page in range(1, MAX_PAGES + 1):
        rows = fetch(f"{path}{sep}per_page={per_page}&page={page}")
        if not rows:
            break
        out.extend(rows)
        if len(rows) < per_page:
            break
    return out


def _first_line(msg):
    return (msg or "").strip().splitlines()[0][:200] if (msg or "").strip() else ""


def snapshot(fetch, org=ORG):
    repos_raw = _paged(fetch, f"/orgs/{org}/repos?type=public&sort=full_name")
    repos = {}
    for r in sorted(repos_raw, key=lambda x: x["name"].lower()):
        name = r["name"]
        base = f"/repos/{org}/{name}"
        default = r.get("default_branch") or "main"
        branches = {b["name"]: b["commit"]["sha"]
                    for b in _paged(fetch, f"{base}/branches")}
        commits = []
        for c in (fetch(f"{base}/commits?sha={default}&per_page={COMMITS}") or []):
            cm = c.get("commit") or {}
            commits.append({
                "sha": c["sha"],
                "date": ((cm.get("committer") or {}).get("date")
                         or (cm.get("author") or {}).get("date")),
                "message": _first_line(cm.get("message")),
                "url": f"{WEB}/{org}/{name}/commit/{c['sha']}",
            })
        compares = {}
        for br in sorted(branches):
            if br == default:
                continue
            cmp_ = fetch(f"{base}/compare/{default}...{br}")
            if not cmp_:
                continue
            compares[br] = {
                "aheadBy": cmp_.get("ahead_by"),
                "behindBy": cmp_.get("behind_by"),
                "files": sorted(f["filename"] for f in (cmp_.get("files") or []))[:COMPARE_FILES],
                "url": f"{WEB}/{org}/{name}/compare/{default}...{br}",
            }
        pulls = [{
            "number": p["number"],
            "title": p["title"],
            "head": (p.get("head") or {}).get("ref"),
            "draft": bool(p.get("draft")),
            "createdAt": p.get("created_at"),
            "updatedAt": p.get("updated_at"),
            "url": p["html_url"],
        } for p in _paged(fetch, f"{base}/pulls?state=open&sort=created&direction=desc")]
        issues = [{
            "number": i["number"],
            "title": i["title"],
            "state": i["state"],
            "updatedAt": i.get("updated_at"),
            "url": i["html_url"],
        } for i in (fetch(f"{base}/issues?state=all&sort=updated&direction=desc&per_page={ISSUES}") or [])
            if "pull_request" not in i]
        tags = [{"name": t["name"], "sha": t["commit"]["sha"]}
                for t in (fetch(f"{base}/tags?per_page={TAGS}") or [])]
        releases = [{
            "tag": rl.get("tag_name"),
            "name": rl.get("name"),
            "publishedAt": rl.get("published_at"),
            "prerelease": bool(rl.get("prerelease")),
            "url": rl.get("html_url"),
        } for rl in (fetch(f"{base}/releases?per_page={RELEASES}") or [])]
        head = commits[0] if commits else {}
        repos[name] = {
            "url": r["html_url"],
            "description": r.get("description") or "",
            "archived": bool(r.get("archived")),
            "defaultBranch": default,
            "pushedAt": r.get("pushed_at"),
            "headSha": head.get("sha") or branches.get(default),
            "headDate": head.get("date"),
            "branches": dict(sorted(branches.items())),
            "compare": compares,
            "commits": commits,
            "openPulls": sorted(pulls, key=lambda p: p["number"]),
            "issues": sorted(issues, key=lambda i: i["number"]),
            "tags": sorted(tags, key=lambda t: t["name"]),
            "releases": releases,
        }
    # No fetch timestamp: the file changes only when the org does, so the
    # daily job commits only on a real change. The commit date says when.
    return {"schema": SCHEMA, "org": org, "orgUrl": f"{WEB}/{org}", "repos": repos}


# --------------------------------------------------------------- validating

SHA_RE = re.compile(r"^[0-9a-f]{40}$")


def validate(doc):
    """Return a list of problems (empty = valid)."""
    out = []
    if not isinstance(doc, dict):
        return ["snapshot is not an object"]
    if doc.get("schema") != SCHEMA:
        out.append(f"schema is {doc.get('schema')!r}, want {SCHEMA}")
    org = doc.get("org")
    if not isinstance(org, str) or not org:
        return out + ["org missing"]
    prefix = f"{WEB}/{org}/"
    repos = doc.get("repos")
    if not isinstance(repos, dict) or not repos:
        return out + ["repos missing or empty"]

    def url_ok(where, u):
        if not isinstance(u, str) or not u.startswith(prefix):
            out.append(f"{where}: url {u!r} is not under {prefix}")

    for name, r in repos.items():
        w = f"repos.{name}"
        url_ok(w, r.get("url"))
        if not isinstance(r.get("branches"), dict):
            out.append(f"{w}.branches missing")
            continue
        for b, sha in r["branches"].items():
            if not SHA_RE.match(str(sha)):
                out.append(f"{w}.branches.{b}: bad sha {sha!r}")
        if r.get("headSha") is not None and not SHA_RE.match(str(r["headSha"])):
            out.append(f"{w}.headSha: bad sha {r['headSha']!r}")
        if r.get("defaultBranch") not in r["branches"] and r["branches"]:
            out.append(f"{w}: default branch {r.get('defaultBranch')!r} not among branches")
        for key in ("commits", "openPulls", "issues"):
            items = r.get(key)
            if not isinstance(items, list):
                out.append(f"{w}.{key} missing")
                continue
            for i, it in enumerate(items):
                url_ok(f"{w}.{key}[{i}]", it.get("url"))
        for b, c in (r.get("compare") or {}).items():
            url_ok(f"{w}.compare.{b}", c.get("url"))
        for i, rl in enumerate(r.get("releases") or []):
            if rl.get("url"):
                url_ok(f"{w}.releases[{i}]", rl["url"])
    return out


# ----------------------------------------------------------------- diffing

def repos_state(doc):
    """The state.repos shape the routine persists."""
    return {name: {"headSha": r.get("headSha"), "headDate": r.get("headDate"),
                   "pushedAt": r.get("pushedAt"), "branches": r.get("branches", {})}
            for name, r in doc["repos"].items()}


def diff(state, doc):
    prev = state.get("repos") or {}
    prev_pulls = state.get("githubPulls") or {}
    org = doc["org"]
    out = {"org": org, "orgUrl": doc.get("orgUrl"), "newRepos": [], "goneRepos": [],
           "repos": {}, "reposState": repos_state(doc),
           "pullsState": {n: sorted(p["number"] for p in r.get("openPulls", []))
                          for n, r in doc["repos"].items()}}
    for name in sorted(set(prev) - set(doc["repos"])):
        out["goneRepos"].append(name)
    for name, r in doc["repos"].items():
        if name not in prev:
            out["newRepos"].append({"name": name, "url": r["url"],
                                    "description": r.get("description", "")})
        p = prev.get(name) or {}
        pb = p.get("branches") or {}
        cb = r.get("branches") or {}
        since = p.get("headDate")
        commits = [c for c in r.get("commits", [])
                   if since is None or (c.get("date") and _ts(c["date"]) > _ts(since))]
        if p.get("headSha") and p.get("headSha") == r.get("headSha"):
            commits = []
        seen = set(prev_pulls.get(name) or [])
        entry = {
            "url": r["url"],
            "headMoved": bool(p) and p.get("headSha") != r.get("headSha"),
            "prevHead": p.get("headSha"),
            "head": r.get("headSha"),
            "newCommits": commits,
            "branchesAdded": {b: cb[b] for b in sorted(set(cb) - set(pb))},
            "branchesRemoved": sorted(set(pb) - set(cb)),
            "branchesMoved": {b: {"from": pb[b], "to": cb[b],
                                  "url": f"{WEB}/{org}/{name}/compare/{pb[b]}...{cb[b]}"}
                              for b in sorted(set(pb) & set(cb)) if pb[b] != cb[b]},
            "newPulls": [x for x in r.get("openPulls", []) if x["number"] not in seen]
                        if name in prev_pulls else [],
            "openPulls": r.get("openPulls", []),
            "compare": r.get("compare", {}),
        }
        entry["changed"] = bool(entry["headMoved"] or entry["branchesAdded"]
                                or entry["branchesRemoved"] or entry["branchesMoved"]
                                or entry["newPulls"] or name not in prev)
        out["repos"][name] = entry
    return out


def _ts(s):
    """Comparable UTC key for an ISO-8601 timestamp with Z or ±hh:mm."""
    from datetime import datetime, timezone
    s = s.replace("Z", "+00:00")
    return datetime.fromisoformat(s).astimezone(timezone.utc)


def summary(d):
    lines = [f"Nebras GitHub ({d['orgUrl']}): {len(d['repos'])} repos"]
    for r in d["newRepos"]:
        lines.append(f"  NEW REPO  {r['name']}  {r['url']}")
    for n in d["goneRepos"]:
        lines.append(f"  GONE      {n}")
    for name, e in d["repos"].items():
        if not e["changed"]:
            lines.append(f"  --        {name}: no change")
            continue
        if e["headMoved"] and e["prevHead"]:
            lines.append(f"  HEAD      {name}: {e['prevHead'][:7]} -> {(e['head'] or '')[:7]}")
        for c in e["newCommits"]:
            lines.append(f"            {c['sha'][:7]} {c['date']} {c['message']}  {c['url']}")
        for b, sha in e["branchesAdded"].items():
            lines.append(f"  +BRANCH   {name}/{b} {sha[:7]}")
        for b in e["branchesRemoved"]:
            lines.append(f"  -BRANCH   {name}/{b}")
        for b, m in e["branchesMoved"].items():
            lines.append(f"  BRANCH    {name}/{b} {m['from'][:7]} -> {m['to'][:7]}  {m['url']}")
        for p in e["newPulls"]:
            lines.append(f"  +PR       {name}#{p['number']} {p['title']}  {p['url']}")
    return "\n".join(lines)


# --------------------------------------------------------------------- CLI

def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__,
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("snapshot")
    s.add_argument("--org", default=ORG)
    s.add_argument("--out", required=True)
    v = sub.add_parser("validate")
    v.add_argument("file")
    d = sub.add_parser("diff")
    d.add_argument("--state", required=True)
    d.add_argument("--snapshot", required=True)
    d.add_argument("--out")
    a = ap.parse_args(argv)

    if a.cmd == "snapshot":
        doc = snapshot(make_fetch(os.environ.get("GITHUB_TOKEN")), a.org)
        problems = validate(doc)
        if problems:
            print("\n".join(problems), file=sys.stderr)
            return 1
        with open(a.out, "w", encoding="utf-8") as f:
            json.dump(doc, f, indent=1, ensure_ascii=False, sort_keys=False)
            f.write("\n")
        print(f"wrote {a.out}: {len(doc['repos'])} repos from {doc['orgUrl']}")
        return 0
    if a.cmd == "validate":
        with open(a.file, encoding="utf-8") as f:
            problems = validate(json.load(f))
        print("\n".join(problems) if problems else f"{a.file}: 0 problem(s)")
        return 1 if problems else 0
    with open(a.state, encoding="utf-8") as f:
        state = json.load(f)
    with open(a.snapshot, encoding="utf-8") as f:
        doc = json.load(f)
    problems = validate(doc)
    if problems:
        print("\n".join(problems), file=sys.stderr)
        return 1
    res = diff(state, doc)
    if a.out:
        with open(a.out, "w", encoding="utf-8") as f:
            json.dump(res, f, indent=1, ensure_ascii=False)
    print(summary(res))
    return 0


if __name__ == "__main__":
    sys.exit(main())
