"""Exercise Sprint 10 quarter event transitions and D1 guards in isolated SQLite."""

import pathlib
import json
import re
import sqlite3
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[1]
RATIONALE = "[SIMULADO PARA PRUEBA] Confirmación con evidencia revisada"
ACTION = (ROOT / "app/sprint10-actions.ts").read_text()
CLOSE_SQL = "INSERT INTO followup_period_events" + re.search(
    r"const sql = `INSERT INTO followup_period_events(.*?)`;", ACTION, re.S).group(1)


class PeriodDecisions(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(":memory:")
        self.db.execute("PRAGMA foreign_keys = ON")
        for migration in sorted((ROOT / "drizzle").glob("*.sql")):
            self.db.executescript(migration.read_text().replace("--> statement-breakpoint", ""))
        self.db.execute("INSERT INTO organizations (id,name,created_by_user_id) VALUES ('org','[SIMULADO PARA PRUEBA] Empresa','owner'),('other','[SIMULADO PARA PRUEBA] Otra','other')")
        self.db.execute("INSERT INTO strategy_cycles (id,organization_id,name,start_date,end_date,methodology_version) VALUES ('cycle','org','2027','2027-01-01','2027-12-31','MDEP'),('other-cycle','other','2027','2027-01-01','2027-12-31','MDEP')")
        self.db.execute("INSERT INTO members (id,organization_id,auth_user_id,email,display_name,role,is_leader,is_director) VALUES ('director','org','director-user','director@example.invalid','Dirección','leader',1,1),('leader','org','leader-user','leader@example.invalid','Líder','leader',1,0),('other-director','other','other-user','other@example.invalid','Otra dirección','leader',1,1)")
        self.db.execute("INSERT INTO planning_baselines (id,organization_id,cycle_id,version,snapshot_json,snapshot_sha256,manifest_json,methodology_version,approved_by_member_id,approved_by_user_id,rationale) VALUES ('baseline','org','cycle',1,'{}','hash','[]','MDEP','director','director-user',?)", (RATIONALE,))

    def event(self, id_, revision, prior, status, member="director", user="director-user",
              org="org", cycle="cycle", baseline=None):
        if baseline is None and status == "closed":
            baseline = "baseline"
        sources = '["followup"]' if status == "closed" else "[]"
        snapshot = '{"[SIMULADO PARA PRUEBA]":true}' if status == "closed" else "{}"
        digest = "hash-period" if status == "closed" else ""
        return self.db.execute("INSERT INTO followup_period_events (id,organization_id,cycle_id,quarter_key,revision,prior_id,status,planning_baseline_id,source_followups_json,snapshot_json,snapshot_sha256,rationale,decided_by_member_id,decided_by_user_id) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
                               (id_, org, cycle, "2027-Q1", revision, prior, status, baseline,
                                sources, snapshot, digest, RATIONALE, member, user)).rowcount

    def test_close_reopen_close_keeps_each_decision_immutable(self):
        self.assertEqual(self.event("closed-1", 1, None, "closed"), 1)
        self.assertEqual(self.event("reopened-2", 2, "closed-1", "reopened"), 1)
        self.assertEqual(self.event("closed-3", 3, "reopened-2", "closed"), 1)
        self.assertEqual(self.db.execute("SELECT id,status,prior_id FROM followup_period_events ORDER BY revision").fetchall(),
                         [("closed-1", "closed", None), ("reopened-2", "reopened", "closed-1"),
                          ("closed-3", "closed", "reopened-2")])
        with self.assertRaisesRegex(sqlite3.IntegrityError, "immutable"):
            self.db.execute("UPDATE followup_period_events SET rationale='changed' WHERE id='closed-1'")
        with self.assertRaisesRegex(sqlite3.IntegrityError, "immutable"):
            self.db.execute("DELETE FROM followup_period_events WHERE id='closed-1'")

    def test_invalid_transition_role_and_predecessor_are_rejected(self):
        with self.assertRaisesRegex(sqlite3.IntegrityError, "followup_period_event_invalid"):
            self.event("reopen-first", 1, None, "reopened")
        with self.assertRaisesRegex(sqlite3.IntegrityError, "followup_period_event_invalid"):
            self.event("leader-close", 1, None, "closed", member="leader", user="leader-user")
        with self.assertRaisesRegex(sqlite3.IntegrityError, "followup_period_event_invalid"):
            self.event("other-org", 1, None, "closed", member="other-director", user="other-user")
        self.assertEqual(self.event("closed-1", 1, None, "closed"), 1)
        with self.assertRaisesRegex(sqlite3.IntegrityError, "followup_period_event_invalid"):
            self.event("double-close", 2, "closed-1", "closed")
        with self.assertRaisesRegex(sqlite3.IntegrityError, "followup_period_event_invalid"):
            self.event("wrong-prior", 2, None, "reopened")

    def test_followup_insert_locked_until_director_reopens(self):
        sql = "INSERT INTO quarterly_followups (id,cycle_id,plan_id,quarter_key,revision,plan_version,plan_snapshot_json,provenance,actor_user_id) VALUES (?,?,?,?,1,1,'{}','simulated','leader-user')"
        with self.assertRaisesRegex(sqlite3.IntegrityError, "FOREIGN KEY"):
            self.db.execute(sql, ("before", "cycle", "nonexistent", "2027-Q1"))
        self.event("closed-1", 1, None, "closed")
        with self.assertRaisesRegex(sqlite3.IntegrityError, "followup_period_closed"):
            self.db.execute(sql, ("during", "cycle", "nonexistent", "2027-Q1"))
        self.event("reopened-2", 2, "closed-1", "reopened")
        with self.assertRaisesRegex(sqlite3.IntegrityError, "FOREIGN KEY"):
            self.db.execute(sql, ("after", "cycle", "nonexistent", "2027-Q1"))

    def test_actual_close_sql_rejects_stale_followup_revision(self):
        # This fixture isolates the action's SQL guard; upstream planning FKs
        # are covered by the existing Sprint 7 tests and the app's policy.
        self.db.commit()
        self.db.execute("PRAGMA foreign_keys = OFF")
        self.db.execute("INSERT INTO execution_plans (id,cycle_id,initiative_id,initiative_version,objective_id,objective_version,start_date,end_date,status,updated_by_user_id) VALUES ('plan','cycle','initiative',1,'objective',1,'2027-01-01','2027-12-31','approved','leader-user')")
        self.db.execute("INSERT INTO kpi_specs (id,cycle_id,objective_id,objective_version,status,updated_by_user_id) VALUES ('kpi','cycle','objective',1,'approved','leader-user')")
        self.db.commit()
        self.db.execute("PRAGMA foreign_keys = ON")
        self.db.execute("INSERT INTO quarterly_followups (id,cycle_id,plan_id,quarter_key,revision,plan_version,plan_snapshot_json,kpi_id,kpi_version,provenance,actor_user_id) VALUES ('f1','cycle','plan','2027-Q1',1,1,'{}','kpi',1,'simulated','leader-user')")

        def close(id_, revision, prior, expected, followup):
            source_ids = json.dumps([followup])
            values = [id_, "org", "cycle", "2027-Q1", revision, prior, "baseline", source_ids,
                      '{"[SIMULADO PARA PRUEBA]":true}', "hash-period", RATIONALE,
                      "director", "director-user", "cycle", "2027-Q1", expected, "cycle", "baseline",
                      "cycle", "2027-03-31", "2027-01-01", 1,
                      json.dumps([{"id": "plan", "version": 1}]), "cycle",
                      json.dumps([{"id": "kpi", "version": 1}]), "cycle",
                      "cycle", "2027-Q1", source_ids, 1]
            self.assertEqual(len(values), CLOSE_SQL.count("?"))
            return self.db.execute(CLOSE_SQL, values).rowcount

        self.assertEqual(close("closed-1", 1, None, 0, "f1"), 1)
        self.assertEqual(close("stale-event", 1, None, 0, "f1"), 0)
        self.event("reopened-2", 2, "closed-1", "reopened")
        self.db.execute("INSERT INTO quarterly_followups (id,cycle_id,plan_id,quarter_key,revision,prior_id,plan_version,plan_snapshot_json,kpi_id,kpi_version,provenance,actor_user_id) VALUES ('f2','cycle','plan','2027-Q1',2,'f1',1,'{}','kpi',1,'simulated','leader-user')")
        self.assertEqual(close("stale-followup", 3, "reopened-2", 2, "f1"), 0)
        self.assertEqual(close("closed-3", 3, "reopened-2", 2, "f2"), 1)


if __name__ == "__main__":
    unittest.main()
