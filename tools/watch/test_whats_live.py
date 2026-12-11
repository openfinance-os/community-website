#!/usr/bin/env python3
"""No-network tests for whats_live.py — the rules mirror whats-live.vue."""
import os
import sys
from datetime import date

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import whats_live as wl  # noqa: E402

FAILED = []


def check(label, got, want):
    ok = got == want
    print(("  ok  " if ok else "  FAIL") + f"  {label} == {got!r}" + ("" if ok else f" (want {want!r})"))
    if not ok:
        FAILED.append(label)


def cert(start, exp="01/01/2126", status="Certified", ptype=wl.GO_LIVE_PROFILE_TYPE):
    return {"ProfileType": ptype, "CertificationStatus": status,
            "CertificationStartDate": start, "CertificationExpirationDate": exp}


def res(fam, ver="2.1", meta=None):
    return {"ApiFamilyType": fam, "ApiVersion": ver, "Status": "Active", "ApiMetadata": meta or {}}


TODAY = date(2026, 12, 3)
PARTICIPANTS = [
    {"OrganisationName": "Bank A", "AuthorisationServers": [
        {"CustomerFriendlyName": "A Retail", "AuthorisationServerCertifications": [cert("22/12/2025")],
         "ApiResources": [res("account-information"),
                          res("payment", meta={"SingleInstantPayment": {"Supported": True},
                                               "VariableOnDemand": {"OpenBeneficiariesSupported": True,
                                                                    "SingleBeneficiarySupported": True}})]},
        {"CustomerFriendlyName": "A SME", "ApiResources": [res("account-information", "2.0")]},
    ]},
    {"OrganisationName": "Bank B", "AuthorisationServers": [
        {"CustomerFriendlyName": "B", "AuthorisationServerCertifications": [cert("15/12/2026")],
         "ApiResources": [res("confirmation")]}]},
    {"OrganisationName": "Bank C", "AuthorisationServers": [
        {"CustomerFriendlyName": "C", "AuthorisationServerCertifications": [cert("01/01/2026", exp="01/06/2026")],
         "ApiResources": [res("product")]}]},
    {"OrganisationName": "Bank D", "AuthorisationServers": [
        {"CustomerFriendlyName": "D", "AuthorisationServerCertifications": [cert("01/01/2026", status="Pending")],
         "ApiResources": [res("atm")]}]},
    {"OrganisationName": "Insurer E", "AuthorisationServers": [
        {"CustomerFriendlyName": "E", "ApiResources": [res("insurance")]}]},
    {"OrganisationName": "Empty F", "AuthorisationServers": [{"CustomerFriendlyName": "F", "ApiResources": []}]},
]
TRUST = [{"name": "TPP ONE", "legalName": "Tpp One Ltd", "tppGoLiveDate": "2026-01-01"},
         {"name": "TPP FUTURE", "legalName": "Future Ltd", "tppGoLiveDate": "2027-01-01"}]
API = [
    {"date": "2026-11-29", "tppname": "TPP ONE LTD", "lfinamekey": "k1", "url": "open-finance/payment/v2.1/payments", "totalapicalls": 5},
    {"date": "2026-11-01", "tppname": "Tpp One Ltd", "lfinamekey": "k2", "url": "open-finance/confirmation-of-payee/v2.1/confirmation", "totalapicalls": 2},
    {"date": "2026-10-30", "tppname": "OLD TPP", "lfinamekey": "k1", "url": "open-finance/payment/v2.1/payments", "totalapicalls": 9},
    {"date": "2026-11-20", "tppname": "FUTURE LTD", "lfinamekey": "k1", "url": "open-finance/account-information/v2.1/accounts", "totalapicalls": 1},
    {"date": "2026-11-20", "tppname": None, "lfinamekey": "k1", "url": "open-finance/payment/v2.1/payments", "totalapicalls": 7},
    {"date": "2026-11-28", "tppname": "TPP ONE LTD", "lfinamekey": "k2", "url": "open-finance/account-information/v2.1/accounts", "totalapicalls": 4},
    {"date": "2026-11-28", "tppname": "TPP ONE LTD", "lfinamekey": "k1", "url": "open-finance/account-information/v2.1/balances", "totalapicalls": 2},
    {"date": "2026-11-28", "tppname": "TPP ONE LTD", "lfinamekey": None, "url": "open-finance/payment/v2.1/payments", "totalapicalls": 1},
    {"date": "2026-11-20", "tppname": "AUTH ONLY", "lfinamekey": "k1", "url": "auth/x/doConfirm", "totalapicalls": 3},
]
PAY = [{"date": "2026-11-29", "tppname": "TPP ONE LTD", "lfinamekey": "k1", "paymentconsenttype": "SingleInstantPayment", "count": 4}]

s = wl.snapshot(PARTICIPANTS, TRUST, API, PAY, TODAY)
by = {x["server"]: x for x in s["lfis"]}
check("server without families is not a card", "F" in by, False)
check("certified, unexpired approval -> live", by["A Retail"]["live"], True)
check("go-live date = approval start", by["A Retail"]["goLiveDate"], "2025-12-22")
check("second server of same org without approval -> testing", by["A SME"]["live"], False)
check("future approval -> scheduled, not live", (by["B"]["scheduled"], by["B"]["live"]), (True, False))
check("expired approval -> testing", by["C"]["live"], False)
check("non-Certified approval ignored", by["D"]["live"], False)
check("insurer classified", (by["E"]["sector"], by["E"]["insurer"]), ("insurer", True))
check("payment types from ApiMetadata", by["A Retail"]["paymentTypes"],
      ["Single Instant", "Variable On-Demand · Open, Single"])
check("counts", {k: s["counts"][k] for k in ("banksLive", "banksTesting", "insurersLive", "insurersTesting", "scheduled")},
      {"banksLive": 1, "banksTesting": 4, "insurersLive": 0, "insurersTesting": 1, "scheduled": 1})
check("TPP window anchored on latest log date", s["tppWindow"], {"from": "2026-10-31", "to": "2026-11-29", "days": 30})
names = [t["name"] for t in s["tpps"]]
check("out-of-window, null and non-open-finance rows dropped", sorted(names), ["FUTURE LTD", "TPP ONE LTD", "Tpp One Ltd"])
t = {x["name"]: x for x in s["tpps"]}
check("TPP live via upper-cased legalName match", (t["TPP ONE LTD"]["live"], t["TPP ONE LTD"]["goLiveDate"]), (True, "2026-01-01"))
check("future tppGoLiveDate -> not live", t["FUTURE LTD"]["live"], False)
check("CoP url maps to confirmation family", list(t["Tpp One Ltd"]["families"]), ["confirmation"])
check("tpp counts", (s["counts"]["tppsLive"], s["counts"]["tppsTesting"]), (2, 1))
check("payments tab", [(p["name"], p["payments"], p["live"]) for p in s["paymentTpps"]], [("TPP ONE LTD", 4, True)])

prev = wl.snapshot(PARTICIPANTS[:1], TRUST, API[:1], PAY, TODAY)
d = wl.diff(prev, s)
check("diff flags a newly listed server", any(c.startswith("LFI server new on page: Bank B / B") for c in d), True)
check("diff flags a TPP entering the window", any(c.startswith("TPP enters 30-day window: FUTURE LTD") for c in d), True)
check("no diff against itself", wl.diff(s, s), [])
blk = wl.payload_block(s)
check("payload block row shape", blk["lfis"][0][:4], ["A Retail", "Bank A", "live", "2025-12-22"])
check("per-LFI pairs by family, keyless rows left out", t["TPP ONE LTD"]["pairs"],
      {"k1": {"account-information": 2, "payment": 5}, "k2": {"account-information": 4}})
check("TPP total still counts keyless rows", t["TPP ONE LTD"]["requests"], 12)
check("payload pairs rows, largest first per TPP",
      [r for r in blk["pairs"] if r[0] == "TPP ONE LTD"],
      [["TPP ONE LTD", "k1", 7, {"account-information": 2, "payment": 5}],
       ["TPP ONE LTD", "k2", 4, {"account-information": 4}]])

if FAILED:
    print(f"\n{len(FAILED)} whats_live test(s) FAILED")
    sys.exit(1)
print("\nall whats_live tests passed")
