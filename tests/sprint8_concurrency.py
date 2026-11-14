"""Run the production append-only SQL against an isolated SQLite database."""

import pathlib
import re
import sqlite3
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[1]
SOURCE = (ROOT / "app/sprint8-actions.ts").read_text()
QUARTER_SQL, ANNUAL_SQL, OBSERVATION_SQL = re.findall(r"await insertCurrent\(ctx\.db, `([^`]+)`", SOURCE)


class VersionedWrites(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(":memory:")
        for migration in sorted((ROOT / "drizzle").glob("*.sql")):
            self.db.executescript(migration.read_text().replace("--> statement-breakpoint", ""))
        self.db.execute("INSERT INTO execution_plans (id, cycle_id, initiative_id, initiative_version, objective_id, objective_version, status, version, updated_by_user_id) VALUES ('plan', 'cycle', 'initiative', 1, 'objective', 1, 'approved', 2, 'owner')")

    def followup(self, id_, expected, prior=None):
        values = [id_, "cycle", "plan", "2027-Q1", expected + 1, prior, 2,
                  '{"end_date":"2027-12-31","milestones_json":"[]"}', None, None, "{}", "", "",
                  "[SIMULADO PARA PRUEBA] Avance de ensayo", "[]", "", "", "", "", "", "",
                  '[{"type":"note","note":"[SIMULADO PARA PRUEBA]"}]', "simulated", "motivo" if expected else "", "leader",
                  "cycle", "plan", "2027-Q1", expected, "plan", "cycle", 2, None, None, "cycle", None]
        assert len(values) == QUARTER_SQL.count("?"), (len(values), QUARTER_SQL.count("?"))
        return self.db.execute(QUARTER_SQL, values).rowcount

    def annual(self, id_, expected, prior=None, status="draft", expected_observations=None,
               expected_followups=None):
        values = [id_, "cycle", "2027-01-01", "2027-12-31", expected + 1, prior, status,
                  "[SIMULADO PARA PRUEBA] Balance anual", "", "Decisión propuesta", "", "[]", "[]",
                  "simulated", "motivo" if expected else "", "director", "cycle", "2027-01-01", expected,
                  expected_observations, prior, expected_observations,
                  expected_followups, "cycle", expected_followups]
        assert len(values) == ANNUAL_SQL.count("?")
        return self.db.execute(ANNUAL_SQL, values).rowcount

    def test_two_writers_and_explicit_reconciliation(self):
        self.assertEqual(self.followup("a", 0), 1)
        self.assertEqual(self.followup("b", 0), 0)
        self.assertEqual(self.followup("c", 1, "a"), 1)
        rows = self.db.execute("SELECT id, revision, prior_id FROM quarterly_followups ORDER BY revision").fetchall()
        self.assertEqual(rows, [("a", 1, None), ("c", 2, "a")])

    def test_annual_reopen_keeps_approved_version(self):
        self.assertEqual(self.annual("draft", 0), 1)
        self.assertEqual(self.annual("approved", 1, "draft", "approved", 0), 1)
        self.assertEqual(self.annual("stale", 1, "draft"), 0)
        self.assertEqual(self.annual("reopened", 2, "approved"), 1)
        rows = self.db.execute("SELECT id, revision, status, prior_id FROM annual_reviews ORDER BY revision").fetchall()
        self.assertEqual(rows, [("draft", 1, "draft", None), ("approved", 2, "approved", "draft"),
                                ("reopened", 3, "draft", "approved")])

    def test_new_observation_blocks_stale_director_decision(self):
        self.assertEqual(self.annual("draft", 0), 1)
        values = ["obs", "cycle", "draft", "consultant", "consultant", "Observación metodológica del ensayo",
                  "[]", "simulated", "draft", "cycle", 1, "cycle", "2027-01-01"]
        self.assertEqual(len(values), OBSERVATION_SQL.count("?"))
        self.assertEqual(self.db.execute(OBSERVATION_SQL, values).rowcount, 1)
        self.assertEqual(self.annual("stale", 1, "draft", "approved", 0), 0)
        self.assertEqual(self.annual("approved", 1, "draft", "approved", 1), 1)

    def test_new_quarterly_revision_blocks_stale_director_decision(self):
        self.assertEqual(self.followup("q1", 0), 1)
        self.assertEqual(self.annual("draft", 0), 1)
        self.assertEqual(self.followup("q2", 1, "q1"), 1)
        self.assertEqual(self.annual("stale", 1, "draft", "approved", 0, 1), 0)
        self.assertEqual(self.annual("approved", 1, "draft", "approved", 0, 2), 1)


if __name__ == "__main__":
    unittest.main()
