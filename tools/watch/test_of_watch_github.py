#!/usr/bin/env python3
"""Self-contained tests for of_watch_github — no network.

Run:  python3 tools/watch/test_of_watch_github.py
Drives snapshot() with a fake fetch that answers from an in-memory map of
GitHub REST paths, then checks validate() and diff() against a state.repos
basis: new repo, moved head, new branch, moved branch, new pull request.
"""
import of_watch_github as gh

ORG = "Nebras-Open-Finance"
A = "a" * 40
B = "b" * 40
C = "c" * 40
D = "d" * 40


def eq(name, got, want):
    assert got == want, f"{name}: got {got!r}, want {want!r}"
    print(f"  ok  {name} == {want!r}")


def repo(name):
    return {"name": name, "html_url": f"https://github.com/{ORG}/{name}",
            "description": name, "default_branch": "main",
            "pushed_at": "2026-12-16T09:54:53Z", "archived": False}


ROUTES = {
    f"/orgs/{ORG}/repos?type=public&sort=full_name&per_page=100&page=1":
        [repo("api-specs"), repo("brand-new")],
    f"/repos/{ORG}/api-specs/branches?per_page=100&page=1":
        [{"name": "main", "commit": {"sha": B}}, {"name": "rc", "commit": {"sha": C}},
         {"name": "fresh", "commit": {"sha": D}}],
    f"/repos/{ORG}/api-specs/commits?sha=main&per_page=30": [
        {"sha": B, "commit": {"message": "second\n\nbody",
                              "committer": {"date": "2026-12-16T13:54:53+04:00"}}},
        {"sha": A, "commit": {"message": "first",
                              "committer": {"date": "2026-12-14T10:33:27+04:00"}}},
    ],
    f"/repos/{ORG}/api-specs/compare/main...rc":
        {"ahead_by": 3, "behind_by": 1, "files": [{"filename": "z.yaml"}, {"filename": "a.yaml"}]},
    f"/repos/{ORG}/api-specs/pulls?state=open&sort=created&direction=desc&per_page=100&page=1": [
        {"number": 7, "title": "old", "head": {"ref": "rc"}, "draft": False,
         "html_url": f"https://github.com/{ORG}/api-specs/pull/7"},
        {"number": 9, "title": "new one", "head": {"ref": "fresh"}, "draft": True,
         "html_url": f"https://github.com/{ORG}/api-specs/pull/9"},
    ],
    f"/repos/{ORG}/api-specs/issues?state=all&sort=updated&direction=desc&per_page=20": [
        {"number": 9, "title": "pr", "state": "open", "pull_request": {},
         "html_url": f"https://github.com/{ORG}/api-specs/pull/9"},
        {"number": 4, "title": "issue", "state": "open",
         "html_url": f"https://github.com/{ORG}/api-specs/issues/4"},
    ],
    f"/repos/{ORG}/api-specs/tags?per_page=30": [{"name": "v2.1", "commit": {"sha": A}}],
    f"/repos/{ORG}/api-specs/releases?per_page=10": [],
    f"/repos/{ORG}/brand-new/branches?per_page=100&page=1": [{"name": "main", "commit": {"sha": A}}],
    f"/repos/{ORG}/brand-new/commits?sha=main&per_page=30": [
        {"sha": A, "commit": {"message": "init", "committer": {"date": "2026-12-20T00:00:00Z"}}}],
}


def fake_fetch(path):
    return ROUTES.get(path)  # unknown path -> None, like a 404


def main():
    print("snapshot")
    doc = gh.snapshot(fake_fetch, ORG)
    eq("repo names", sorted(doc["repos"]), ["api-specs", "brand-new"])
    s = doc["repos"]["api-specs"]
    eq("head sha", s["headSha"], B)
    eq("commit first line", s["commits"][0]["message"], "second")
    eq("commit url", s["commits"][0]["url"], f"https://github.com/{ORG}/api-specs/commit/{B}")
    eq("compare files sorted", s["compare"]["rc"]["files"], ["a.yaml", "z.yaml"])
    eq("compare ahead", s["compare"]["rc"]["aheadBy"], 3)
    eq("missing compare skipped", "fresh" in s["compare"], False)
    eq("issues exclude PRs", [i["number"] for i in s["issues"]], [4])
    eq("pulls sorted", [p["number"] for p in s["openPulls"]], [7, 9])
    eq("no timestamp in doc", "fetchedAt" in doc, False)

    print("validate")
    eq("valid", gh.validate(doc), [])
    bad = {**doc, "repos": {"x": {**s, "url": "https://evil.example/x",
                                  "branches": {"main": "nope"}}}}
    probs = gh.validate(bad)
    eq("bad url caught", any("evil.example" in p for p in probs), True)
    eq("bad sha caught", any("bad sha" in p for p in probs), True)

    print("diff")
    state = {"repos": {"api-specs": {"headSha": A, "headDate": "2026-12-14T10:33:27+04:00",
                                     "branches": {"main": A, "rc": A, "gone": A}}},
             "githubPulls": {"api-specs": [7]}}
    d = gh.diff(state, doc)
    eq("new repo", [r["name"] for r in d["newRepos"]], ["brand-new"])
    e = d["repos"]["api-specs"]
    eq("head moved", e["headMoved"], True)
    eq("only commits after headDate", [c["sha"] for c in e["newCommits"]], [B])
    eq("branch added", list(e["branchesAdded"]), ["fresh"])
    eq("branch removed", e["branchesRemoved"], ["gone"])
    eq("branch moved", list(e["branchesMoved"]), ["main", "rc"])
    eq("new pull", [p["number"] for p in e["newPulls"]], [9])
    eq("reposState shape", sorted(d["reposState"]["api-specs"]),
       ["branches", "headDate", "headSha", "pushedAt"])
    eq("pullsState", d["pullsState"]["api-specs"], [7, 9])

    same = {"repos": d["reposState"], "githubPulls": d["pullsState"]}
    d2 = gh.diff(same, doc)
    eq("no change on second run", [n for n, x in d2["repos"].items() if x["changed"]], [])
    eq("no commits on second run", d2["repos"]["api-specs"]["newCommits"], [])

    first = gh.diff({"repos": {"api-specs": state["repos"]["api-specs"]}}, doc)
    eq("first run with no pull basis reports none new", first["repos"]["api-specs"]["newPulls"], [])
    print("all of_watch_github tests passed")


if __name__ == "__main__":
    main()
