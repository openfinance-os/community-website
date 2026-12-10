#!/usr/bin/env python3
"""Reproduce nebras-open-finance.com/program/whats-live without a browser.

WHY THIS EXISTS
---------------
The What's Live page is a JS-rendered SPA: a static fetch returns only the
pre-hydration shell (zero counts). But the page computes everything in the
browser from four public feeds, and its rules are plain code in the hub's own
source (Nebras-Open-Finance/community-standards src/pages/program/whats-live.vue).
This script applies the same rules to the same feeds:

  feeds
    https://data.directory.openfinance.ae/participants     (production directory)
    https://nebras-open-finance.com/api/trust-framework.json (TPP go-live dates)
    https://nebras-open-finance.com/api/api-log-index.json   (+ monthly shards)
    https://nebras-open-finance.com/api/payments-log.json

  LFI tabs (Banks / Insurers)
    one card per directory AuthorisationServer that publishes at least one
    family in FAMILY_KEYS (any resource Status — the page does not filter it).
    LIVE  = the server holds a 'Commercial Go-Live Approval' certification,
            CertificationStatus 'Certified', start date (DD/MM/YYYY) not in the
            future and expiry not past. Earliest qualifying start = go-live date.
    SCHEDULED = approval exists but its start date is in the future.
    otherwise = "production testing".
    Bank = has a banking family; insurer = has the insurance family.

  TPP tab
    every tppname calling open-finance/<family>/... in the api log within a
    rolling 30-day window anchored on the LATEST LOG DATE (not today).
    LIVE  = trust-framework org with tppGoLiveDate <= today, matched on the
            upper-cased legalName OR name; otherwise "production testing".
    The Payment filter instead reads payments-log.json over the same window.

The headline counts on the page are the LIVE counts only.

USAGE
  python3 whats_live.py                      # human summary
  python3 whats_live.py --json               # full snapshot as JSON
  python3 whats_live.py --out snap.json      # write the snapshot
  python3 whats_live.py --diff prev.json     # changes vs an earlier snapshot
  python3 whats_live.py --today 2026-12-03   # pin "now" (go-live comparisons)
  offline: --participants F --trust F --api F --payments F (local copies; --api
  accepts a flat row array or one encoded shard)

Stdlib only; Python 3.9+. The same file ships in two places and must stay
identical: openfinance-os/community-website tools/watch/whats_live.py and the
open-finance-uae skill's scripts/whats_live.py (middleleap/ai-dlc).
"""
from __future__ import annotations

import argparse
import json
import sys
import urllib.request
from datetime import date, datetime, timedelta

PAGE_URL = "https://nebras-open-finance.com/program/whats-live"
SOURCE_URL = ("https://github.com/Nebras-Open-Finance/community-standards/blob/"
              "main/src/pages/program/whats-live.vue")
DIRECTORY_URL = "https://data.directory.openfinance.ae/participants"
HUB_API = "https://nebras-open-finance.com/api/"
TRUST_URL = HUB_API + "trust-framework.json"
API_INDEX_URL = HUB_API + "api-log-index.json"
PAYMENTS_URL = HUB_API + "payments-log.json"
UA = "of-whats-live/1.0 (+public open-finance monitor)"

GO_LIVE_PROFILE_TYPE = "Commercial Go-Live Approval"
DAYS_WINDOW = 30
FAMILY_KEYS = ["account-information", "payment", "confirmation", "product",
               "atm", "insurance"]
BANKING_FAMILIES = ["account-information", "payment", "confirmation", "product",
                    "atm"]
# api-log URL segment -> family key (only CoP differs)
URL_TO_FAMILY = {"account-information": "account-information",
                 "payment": "payment",
                 "confirmation-of-payee": "confirmation",
                 "product": "product", "atm": "atm", "insurance": "insurance"}


# ------------------------------------------------------------------ fetching
def _get(url: str):
    req = urllib.request.Request(url, headers={"User-Agent": UA,
                                               "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=90) as r:
        return json.loads(r.read())


def _decode_shard(payload):
    if isinstance(payload, list):
        return payload
    if isinstance(payload, dict) and "rows" in payload and "fields" in payload:
        fields, dicts = payload["fields"], payload.get("dicts") or {}
        out = []
        for tup in payload["rows"]:
            out.append({f: (dicts[f][tup[i]] if f in dicts else tup[i])
                        for i, f in enumerate(fields)})
        return out
    raise ValueError("unrecognised api-log shape")


def load_api_log(path: str | None = None):
    if path:
        return _decode_shard(json.load(open(path)))
    index = _get(API_INDEX_URL)
    rows = []
    for name in index.get("shards") or []:
        rows.extend(_decode_shard(_get(HUB_API + name)))
    return rows


def _load(path, url):
    return json.load(open(path)) if path else _get(url)


# ------------------------------------------------------------------ dates
def _dmy(s):
    try:
        d, m, y = str(s or "").split("/")
        return date(int(y), int(m), int(d))
    except Exception:
        return None


def _iso(s):
    try:
        return datetime.strptime(str(s or ""), "%Y-%m-%d").date()
    except Exception:
        return None


# ------------------------------------------------------------------ LFIs
def go_live_of(server, today):
    earliest = None
    for c in server.get("AuthorisationServerCertifications") or []:
        if c.get("ProfileType") != GO_LIVE_PROFILE_TYPE:
            continue
        if (c.get("CertificationStatus") or c.get("Status") or "") != "Certified":
            continue
        start = _dmy(c.get("CertificationStartDate"))
        if not start:
            continue
        exp = _dmy(c.get("CertificationExpirationDate"))
        if exp and exp < today:
            continue
        if earliest is None or start < earliest:
            earliest = start
    if earliest is None:
        return None
    return {"date": earliest.isoformat(), "scheduled": earliest > today}


def _payment_types(meta):
    meta = meta or {}
    out = []

    def modes(m):
        m = m or {}
        return [n for k, n in (("OpenBeneficiariesSupported", "Open"),
                               ("SingleBeneficiarySupported", "Single"),
                               ("MultipleBeneficiariesSupported", "Multiple"))
                if m.get(k)]
    if (meta.get("SingleInstantPayment") or {}).get("Supported"):
        out.append("Single Instant")
    if (meta.get("FixedOnDemand") or {}).get("Supported"):
        out.append("Fixed On-Demand")
    if (meta.get("FixedPeriodicSchedule") or {}).get("Supported"):
        out.append("Fixed Periodic")
    if (meta.get("FixedDefinedSchedule") or {}).get("Supported"):
        out.append("Fixed Defined Schedule")
    v = modes(meta.get("VariableOnDemand"))
    if v:
        out.append("Variable On-Demand · " + ", ".join(v))
    if (meta.get("VariablePeriodicSchedule") or {}).get("Supported"):
        out.append("Variable Periodic")
    if (meta.get("VariableDefinedSchedule") or {}).get("Supported"):
        out.append("Variable Defined Schedule")
    d = modes(meta.get("DelegatedAuthentication"))
    if d:
        out.append("Delegated SCA · " + ", ".join(d))
    return out


def process_lfis(participants, today):
    out = []
    for org in participants if isinstance(participants, list) else []:
        for srv in org.get("AuthorisationServers") or []:
            fams = {}
            pay_types = set()
            for res in srv.get("ApiResources") or []:
                fk = res.get("ApiFamilyType")
                if fk not in FAMILY_KEYS:
                    continue
                fams.setdefault(fk, set()).add(res.get("ApiVersion") or "")
                if fk == "payment":
                    pay_types.update(_payment_types(res.get("ApiMetadata")))
            if not fams:
                continue
            gl = go_live_of(srv, today)
            out.append({
                "org": org.get("OrganisationName") or "",
                "server": srv.get("CustomerFriendlyName") or org.get("OrganisationName") or "",
                "serverId": srv.get("AuthorisationServerId") or "",
                "sector": ("bank" if any(f in BANKING_FAMILIES for f in fams)
                           else "insurer"),
                "insurer": "insurance" in fams,
                "families": {f: sorted(v) for f, v in sorted(fams.items())},
                "paymentTypes": sorted(pay_types),
                "accountTypes": (srv.get("Flags") or {}).get("AccountType") or [],
                "goLiveDate": gl["date"] if gl else None,
                "scheduled": bool(gl and gl["scheduled"]),
                "live": bool(gl and not gl["scheduled"]),
            })
    out.sort(key=lambda s: (not s["live"], s["goLiveDate"] or "9999", s["server"]))
    return out


# ------------------------------------------------------------------ TPPs
def tpp_go_live(trust, today):
    m = {}
    for o in trust if isinstance(trust, list) else []:
        d = _iso(o.get("tppGoLiveDate"))
        if not d:
            continue
        for label in (o.get("legalName"), o.get("name")):
            k = str(label or "").strip().upper()
            if k:
                m[k] = {"date": d.isoformat(), "scheduled": d > today}
    return m


def _window(rows):
    dates = [r.get("date") for r in rows if r.get("date")]
    if not dates:
        return None, None
    latest = max(dates)[:10]
    cut = (datetime.strptime(latest, "%Y-%m-%d").date()
           - timedelta(days=DAYS_WINDOW - 1)).isoformat()
    return cut, latest


def process_tpps(api_rows, gl):
    cut, latest = _window(api_rows)
    acc = {}
    for r in api_rows:
        name = (r.get("tppname") or "").strip()
        if not name or not cut or (r.get("date") or "")[:10] < cut:
            continue
        parts = (r.get("url") or "").split("/")
        if parts[0] != "open-finance" or len(parts) < 2:
            continue
        fk = URL_TO_FAMILY.get(parts[1])
        if not fk:
            continue
        a = acc.setdefault(r["tppname"], {"lfis": set(), "requests": 0, "families": {},
                                          "pairs": {}})
        n = r.get("totalapicalls") or 0
        if r.get("lfinamekey"):
            a["lfis"].add(r["lfinamekey"])
            # Per-LFI call counts by family: the "who calls whom" breakdown.
            pf = a["pairs"].setdefault(r["lfinamekey"], {})
            pf[fk] = pf.get(fk, 0) + n
        a["requests"] += n
        ver = parts[2] if len(parts) > 2 else ""
        a["families"].setdefault(fk, {}).setdefault(ver, 0)
        a["families"][fk][ver] += n
    out = []
    for name, a in acc.items():
        g = gl.get(name.strip().upper())
        out.append({"name": name, "requests": int(a["requests"]),
                    "lfis": sorted(a["lfis"]),
                    "pairs": {k: {f: int(c) for f, c in sorted(v.items())}
                              for k, v in sorted(a["pairs"].items())},
                    "families": {f: dict(sorted(v.items())) for f, v in sorted(a["families"].items())},
                    "goLiveDate": g["date"] if g else None,
                    "scheduled": bool(g and g["scheduled"]),
                    "live": bool(g and not g["scheduled"])})
    out.sort(key=lambda t: -t["requests"])
    return out, {"from": cut, "to": latest, "days": DAYS_WINDOW}


def process_payment_tpps(pay_rows, gl):
    cut, latest = _window(pay_rows)
    acc = {}
    for r in pay_rows:
        name = (r.get("tppname") or "").strip()
        if not name or not cut or (r.get("date") or "")[:10] < cut:
            continue
        a = acc.setdefault(r["tppname"], {"lfis": set(), "payments": 0, "types": {}})
        if r.get("lfinamekey"):
            a["lfis"].add(r["lfinamekey"])
        try:
            c = float(r.get("count") or 0)
        except (TypeError, ValueError):
            c = 0
        a["payments"] += c
        t = r.get("paymentconsenttype") or "Unknown"
        a["types"][t] = a["types"].get(t, 0) + c
    out = []
    for name, a in acc.items():
        g = gl.get(name.strip().upper())
        out.append({"name": name, "payments": int(a["payments"]), "lfis": sorted(a["lfis"]),
                    "consentTypes": {k: int(v) for k, v in sorted(a["types"].items(), key=lambda kv: -kv[1])},
                    "goLiveDate": g["date"] if g else None,
                    "live": bool(g and not g["scheduled"])})
    out.sort(key=lambda t: -t["payments"])
    return out, {"from": cut, "to": latest, "days": DAYS_WINDOW}


# ------------------------------------------------------------------ snapshot
def snapshot(participants, trust, api_rows, pay_rows, today):
    lfis = process_lfis(participants, today)
    gl = tpp_go_live(trust, today)
    tpps, win = process_tpps(api_rows, gl)
    ptpps, pwin = process_payment_tpps(pay_rows, gl)
    banks = [s for s in lfis if s["sector"] == "bank"]
    ins = [s for s in lfis if s["insurer"]]
    return {
        "source": PAGE_URL, "rules": SOURCE_URL, "asOf": today.isoformat(),
        "counts": {
            "banksLive": sum(s["live"] for s in banks),
            "banksTesting": sum(not s["live"] for s in banks),
            "insurersLive": sum(s["live"] for s in ins),
            "insurersTesting": sum(not s["live"] for s in ins),
            "tppsLive": sum(t["live"] for t in tpps),
            "tppsTesting": sum(not t["live"] for t in tpps),
            "paymentTppsLive": sum(t["live"] for t in ptpps),
            "paymentTppsTesting": sum(not t["live"] for t in ptpps),
            "scheduled": sum(s["scheduled"] for s in lfis),
        },
        "tppWindow": win, "paymentWindow": pwin,
        "lfis": lfis, "tpps": tpps, "paymentTpps": ptpps,
    }


# ------------------------------------------------------------------ diff
def diff(prev, cur):
    """Human-readable change list between two snapshots (empty = no change)."""
    ch = []
    pc, cc = prev.get("counts", {}), cur.get("counts", {})
    for k in ("banksLive", "insurersLive", "tppsLive", "paymentTppsLive"):
        if pc.get(k) != cc.get(k):
            ch.append(f"count {k}: {pc.get(k)} -> {cc.get(k)}")
    key = lambda s: f"{s['org']} / {s['server']}"
    pl = {key(s): s for s in prev.get("lfis", [])}
    cl = {key(s): s for s in cur.get("lfis", [])}
    for k in sorted(set(cl) - set(pl)):
        ch.append(f"LFI server new on page: {k} ({'live' if cl[k]['live'] else 'testing'})")
    for k in sorted(set(pl) - set(cl)):
        ch.append(f"LFI server gone from page: {k}")
    for k in sorted(set(pl) & set(cl)):
        a, b = pl[k], cl[k]
        if a["live"] != b["live"] or a["goLiveDate"] != b["goLiveDate"]:
            ch.append(f"LFI go-live: {k} {a['goLiveDate'] or 'none'} -> "
                      f"{b['goLiveDate'] or 'none'} ({'live' if b['live'] else 'scheduled' if b['scheduled'] else 'testing'})")
        if a["families"] != b["families"]:
            ch.append(f"LFI services: {k} {a['families']} -> {b['families']}")
        if a.get("paymentTypes") != b.get("paymentTypes"):
            add = sorted(set(b.get("paymentTypes", [])) - set(a.get("paymentTypes", [])))
            rem = sorted(set(a.get("paymentTypes", [])) - set(b.get("paymentTypes", [])))
            ch.append(f"LFI payment types: {k} +{add} -{rem}")
    pt = {t["name"]: t for t in prev.get("tpps", [])}
    ct = {t["name"]: t for t in cur.get("tpps", [])}
    for n in sorted(set(ct) - set(pt)):
        ch.append(f"TPP enters 30-day window: {n} ({'live' if ct[n]['live'] else 'testing'})")
    for n in sorted(set(pt) - set(ct)):
        ch.append(f"TPP leaves 30-day window: {n}")
    for n in sorted(set(pt) & set(ct)):
        if pt[n]["live"] != ct[n]["live"] or pt[n]["goLiveDate"] != ct[n]["goLiveDate"]:
            ch.append(f"TPP go-live: {n} {pt[n]['goLiveDate'] or 'none'} -> {ct[n]['goLiveDate'] or 'none'}")
    return ch


def payload_block(s):
    """Compact, row-only block for the Watch page (payload.whatsLive)."""
    def fams(x):
        return ", ".join(f"{f} {'/'.join(v)}" for f, v in x["families"].items())
    w = s["tppWindow"]
    return {
        "asOf": s["asOf"], "source": s["source"], "rules": s["rules"],
        "counts": s["counts"],
        "tppWindow": f"{w['from']} to {w['to']}" if w.get("from") else "",
        "lfis": [[x["server"], x["org"],
                  "live" if x["live"] else ("scheduled" if x["scheduled"] else "testing"),
                  x["goLiveDate"], fams(x)] for x in s["lfis"]],
        "tpps": [[t["name"], "live" if t["live"] else "testing", t["goLiveDate"],
                  t["requests"], len(t["lfis"])] for t in s["tpps"]],
        # [tpp, lfi log key, calls, {family: calls}] for every TPP-LFI pair in the
        # same 30-day window; rows without an LFI key are left out, so a TPP's
        # pairs can add up to less than its total.
        "pairs": [[t["name"], k, sum(v.values()), v]
                  for t in s["tpps"] for k, v in
                  sorted(t.get("pairs", {}).items(), key=lambda kv: -sum(kv[1].values()))],
    }


def summary(s):
    c, w = s["counts"], s["tppWindow"]
    lines = [f"What's Live ({s['source']}) as of {s['asOf']}",
             f"  Banks live {c['banksLive']} (+{c['banksTesting']} in production testing) · "
             f"insurers live {c['insurersLive']} (+{c['insurersTesting']} testing) · "
             f"TPPs live {c['tppsLive']} (+{c['tppsTesting']} testing, {w['from']}..{w['to']})"]
    for x in s["lfis"]:
        st = "LIVE" if x["live"] else ("SCHEDULED" if x["scheduled"] else "testing")
        lines.append(f"  LFI  {st:9} {x['goLiveDate'] or '':10}  {x['server']} [{x['org']}]  "
                     + ", ".join(f"{f} {'/'.join(v)}" for f, v in x["families"].items()))
    for t in s["tpps"]:
        st = "LIVE" if t["live"] else "testing"
        lines.append(f"  TPP  {st:9} {t['goLiveDate'] or '':10}  {t['name']}  "
                     f"{t['requests']} calls, {len(t['lfis'])} LFIs")
    return "\n".join(lines)


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__,
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--participants"); ap.add_argument("--trust")
    ap.add_argument("--api"); ap.add_argument("--payments")
    ap.add_argument("--today", help="ISO date treated as now (default: today)")
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--out"); ap.add_argument("--diff", metavar="PREV_JSON")
    ap.add_argument("--state", help="Watch state.json: diff vs state.whatsLive, then store this snapshot there")
    ap.add_argument("--payload", help="Watch payload.json: write the compact whatsLive block into it")
    a = ap.parse_args(argv)
    today = _iso(a.today) if a.today else date.today()
    s = snapshot(_load(a.participants, DIRECTORY_URL), _load(a.trust, TRUST_URL),
                 load_api_log(a.api), _load(a.payments, PAYMENTS_URL), today)
    if a.out:
        json.dump(s, open(a.out, "w"), ensure_ascii=False, indent=1)
    if a.json:
        print(json.dumps(s, ensure_ascii=False, indent=1))
    else:
        print(summary(s))
    if a.diff:
        prev = json.load(open(a.diff))
        prev = prev.get("whatsLive", prev)  # accept a whole state.json
        changes = diff(prev, s)
        print("\nChanges vs previous snapshot:" if changes else "\nNo change vs previous snapshot.")
        for c in changes:
            print("  - " + c)
    if a.state:
        st = json.load(open(a.state))
        prev = st.get("whatsLive")
        changes = diff(prev, s) if prev else ["baseline (no previous whatsLive in state)"]
        print("\nChanges vs state.whatsLive:" if changes else "\nNo change vs state.whatsLive.")
        for c in changes:
            print("  - " + c)
        st["whatsLive"] = s
        with open(a.state, "w") as f:
            json.dump(st, f, ensure_ascii=False, indent=1)
            f.write("\n")
    if a.payload:
        pl = json.load(open(a.payload))
        pl["whatsLive"] = payload_block(s)
        with open(a.payload, "w") as f:
            json.dump(pl, f, ensure_ascii=False, indent=1)


if __name__ == "__main__":
    sys.exit(main())
