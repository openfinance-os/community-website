"""No-network tests: python3 tools/markets/test_collect.py"""
import contextlib
import io
import json
import tempfile
import unittest
from pathlib import Path
from unittest import mock

import collect as c

BRAZIL = json.dumps(
    [
        {
            "OrganisationName": "BANCO A",
            "AuthorisationServers": [
                {"ApiResources": [{"ApiFamilyType": "payments-pix"}, {"ApiFamilyType": "accounts"}]},
                {"ApiResources": None},
            ],
        },
        {"OrganisationName": "BANCO B", "AuthorisationServers": None},
    ]
)
DASHBOARD = (
    r'x\"data\":[{\"other\":1}] y\"data\":[{\"value\":10,\"date\":\"$D2026-11-20T00:00:00.000Z\"},'
    r"{\"value\":12,\"date\":\"$D2026-11-27T00:00:00.000Z\"}],z"
)


def uk_csv(drop=None):
    rows = ["Values,202610,202611"]
    rows += [f'{label}," 1,234 ",99.5%' for label in c.UK_ROWS if label != drop]
    return "\n".join(rows)


def reading(registers=None, figures=(), versions=None):
    r = c.Reading()
    r.registers, r.figures, r.versions = registers or {}, list(figures), versions or {}
    r.read = ["https://example.test"]
    return r


class Parsing(unittest.TestCase):
    def test_brazil_directory(self):
        entries, servers = c.parse_brazil_directory(BRAZIL)
        self.assertEqual(entries, {"BANCO A": ["accounts", "payments-pix"], "BANCO B": []})
        self.assertEqual(servers, 2)

    def test_brazil_series(self):
        self.assertEqual(
            c.parse_brazil_series(DASHBOARD, "value"), [("2026-11-20", 10), ("2026-11-27", 12)]
        )
        with self.assertRaises(c.SourceError):
            c.parse_brazil_series("<html></html>", "value")

    def test_uk_csv(self):
        figures = c.parse_uk_csv(uk_csv(), "https://example.test/a.csv")
        calls = {f["period"]: f["value"] for f in figures if f["metric"] == "api_calls"}
        self.assertEqual(calls, {"2026-10": 1234, "2026-11": 99.5})

    def test_uk_csv_with_a_missing_row_is_refused(self):
        with self.assertRaisesRegex(c.SourceError, "Vol VRP"):
            c.parse_uk_csv(uk_csv(drop="Vol VRP Payment Succeeded"), "x")

    def test_australia_keeps_brands_that_share_a_name(self):
        raw = json.dumps(
            {
                "data": [
                    {"dataHolderBrandId": "1", "brandName": "Same", "industries": ["banking"]},
                    {"interimId": "2", "brandName": "Same", "industries": ["energy"]},
                ]
            }
        )
        self.assertEqual(len(c.parse_australia_register(raw)), 2)

    def test_rbi_feed_keeps_only_account_aggregator_items(self):
        feed = (
            "<rss><channel>"
            "<item><title>Repo auction</title><link>a</link></item>"
            "<item><title>Directions on NBFC - Account Aggregator</title><link>b</link></item>"
            "</channel></rss>"
        )
        self.assertEqual(list(c.parse_rbi_feed(feed)), ["b"])
        with self.assertRaises(c.SourceError):
            c.parse_rbi_feed("<html>")


class Comparing(unittest.TestCase):
    def setUp(self):
        self.state = c.empty_state("brazil")
        first = reading(
            {"institutions": {"A": ["x"], "B": ["x"], "C": []}},
            [c.figure("consents", "2026-11", 10, "consents", "s")],
            {"Standard": "1.0"},
        )
        self.assertEqual(len(c.merge(self.state, first, "2026-12-01")), 1)

    def test_no_change(self):
        same = reading({"institutions": {"A": ["x"], "B": ["x"], "C": []}})
        self.assertEqual(c.merge(self.state, same, "2026-12-08"), [])

    def test_changes_are_reported(self):
        after = reading(
            {"institutions": {"A": ["y"], "B": ["x"], "D": []}},
            [
                c.figure("consents", "2026-11", 11, "consents", "s"),
                c.figure("consents", "2026-12", 12, "consents", "s"),
                c.figure("brand_new_metric", "2020-01", 1, "x", "s"),
            ],
            {"Standard": "1.1"},
        )
        self.assertEqual(
            c.merge(self.state, after, "2026-12-08"),
            [
                "Added to institutions: D",
                "Removed from institutions: C",
                "Changed in institutions: A, now y; no longer x",
                "Standard moved from 1.0 to 1.1",
                "Revised by the source: consents 2026-11 from 10 to 11 consents",
                "New figure: consents 2026-12 = 12 consents",
            ],
        )
        self.assertEqual(self.state["figures"]["consents"]["2026-11"]["first_seen"], "2026-12-01")

    def test_a_register_that_collapses_is_not_believed(self):
        bad = reading({"institutions": {"A": ["x"]}})
        self.assertEqual(c.merge(self.state, bad, "2026-12-08"), [])
        self.assertEqual(len(self.state["registers"]["institutions"]), 3)
        self.assertEqual(len(bad.problems), 1)


class Running(unittest.TestCase):
    def test_refuses_to_save_inside_the_repository(self):
        for path in (c.REPO, c.REPO / "data" / "markets"):
            with self.assertRaises(SystemExit):
                c.private_folder(path)

    def test_one_failing_source_does_not_lose_the_others(self):
        def fake(url, headers=None, timeout=60):
            if url == c.AU_STANDARDS:
                raise c.SourceError("answered 503")
            if url == c.AU_RECIPIENTS:
                row = {"legalEntityName": "R", "status": "ACTIVE", "accreditationLevel": "U"}
                return json.dumps({"data": [row]})
            return json.dumps(
                {"data": [{"dataHolderBrandId": "1", "brandName": "B", "industries": ["energy"]}]}
            )

        with tempfile.TemporaryDirectory() as folder, mock.patch.object(c, "fetch", fake):
            with contextlib.redirect_stdout(io.StringIO()) as printed:
                self.assertTrue(c.run("australia", Path(folder), "2026-12-22"))
            self.assertIn("answered 503", printed.getvalue())
            self.assertEqual(c.load(Path(folder), "australia")["last_run"], "2026-12-22")

    def test_blocked_new_zealand_page_is_reported(self):
        page = '<script src="/_Incapsula_Resource?x"></script>'
        with tempfile.TemporaryDirectory() as folder:
            with mock.patch.object(c, "fetch", lambda *a, **k: page):
                with contextlib.redirect_stdout(io.StringIO()) as printed:
                    self.assertFalse(c.run("new-zealand", Path(folder), "2026-12-22"))
            self.assertIn("blocked", printed.getvalue())

    def test_record(self):
        command = "record --market new-zealand --metric payment_requests --period 2026-11"
        command += " --value 918900 --unit requests --source https://example.test --method opened"
        with tempfile.TemporaryDirectory() as folder:
            with contextlib.redirect_stdout(io.StringIO()) as printed:
                for _ in range(2):
                    c.main([*command.split(), "--out", folder])
            self.assertIn("Saved payment_requests 2026-11 = 918,900 requests", printed.getvalue())
            self.assertIn("Already saved", printed.getvalue())
            saved = c.load(Path(folder), "new-zealand")["figures"]["payment_requests"]["2026-11"]
            self.assertEqual((saved["value"], saved["method"]), (918900, "opened"))


if __name__ == "__main__":
    unittest.main()
