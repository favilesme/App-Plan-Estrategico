"""Exercise the actual baseline INSERT and immutable migration in isolated SQLite."""

import pathlib
import re
import sqlite3
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[1]
SOURCE = (ROOT / "app/sprint10-actions.ts").read_text()
INSERT = re.search(r"const insertSql = `([^`]+)`", SOURCE).group(1)


class BaselineWrites(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(":memory:")
        self.db.execute("PRAGMA foreign_keys = ON")
        for migration in sorted((ROOT / "drizzle").glob("*.sql")):
            self.db.executescript(migration.read_text().replace("--> statement-breakpoint", ""))
        self.db.execute("INSERT INTO organizations (id,name,created_by_user_id) VALUES ('org','[SIMULADO PARA PRUEBA]','owner'),('other','[SIMULADO PARA PRUEBA] otra','other')")
        self.db.execute("INSERT INTO strategy_cycles (id,organization_id,name,start_date,end_date,methodology_version) VALUES ('cycle','org','2027','2027-01-01','2027-12-31','MDEP'),('other-cycle','other','2027','2027-01-01','2027-12-31','MDEP')")
        self.db.execute("INSERT INTO members (id,organization_id,auth_user_id,email,display_name,role,is_leader,is_director) VALUES ('director','org','director-user','director@example.invalid','Dirección','leader',1,1),('consultant','org','consultant-user','consultant@example.invalid','Consultor','consultant',0,0),('other-director','other','other-user','other@example.invalid','Otra dirección','leader',1,1)")

    def insert(self, id_, version, expected, digest, prior=None, member="director", user="director-user", org="org", cycle="cycle"):
        values = [id_, org, cycle, version, prior, '{"[SIMULADO PARA PRUEBA]":true}', digest,
                  "[]", "MDEP", member, user, "[SIMULADO PARA PRUEBA] Razón de dirección", cycle,
                  expected]
        self.assertEqual(len(values), INSERT.count("?"))
        return self.db.execute(INSERT, values).rowcount

    def test_version_race_and_explicit_reapproval_of_older_snapshot(self):
        self.assertEqual(self.insert("lb1", 1, 0, "hash-1"), 1)
        self.assertEqual(self.insert("stale", 1, 0, "hash-2"), 0)
        self.assertEqual(self.insert("reapprove", 2, 1, "hash-1", "lb1"), 1)
        self.assertEqual(self.insert("lb2", 3, 2, "hash-2", "reapprove"), 1)
        self.assertEqual(self.db.execute("SELECT id,version,prior_id FROM planning_baselines ORDER BY version").fetchall(),
                          [("lb1", 1, None), ("reapprove", 2, "lb1"), ("lb2", 3, "reapprove")])

    def test_only_active_director_of_same_organization_can_approve(self):
        with self.assertRaises(sqlite3.IntegrityError):
            self.insert("wrong-role", 1, 0, "x", member="consultant", user="consultant-user")
        with self.assertRaises(sqlite3.IntegrityError):
            self.insert("wrong-org", 1, 0, "y", member="other-director", user="other-user")
        self.db.execute("UPDATE members SET status='inactive' WHERE id='director'")
        with self.assertRaises(sqlite3.IntegrityError):
            self.insert("inactive", 1, 0, "z")

    def test_database_rejects_skipped_version_or_wrong_predecessor(self):
        self.assertEqual(self.insert("lb1", 1, 0, "hash-1"), 1)
        with self.assertRaises(sqlite3.IntegrityError):
            self.insert("skipped", 3, 1, "hash-2", "lb1")
        with self.assertRaises(sqlite3.IntegrityError):
            self.insert("wrong-prior", 2, 1, "hash-2", None)

    def test_owner_identity_must_bind_before_nominal_approval(self):
        self.db.execute("INSERT INTO members (id,organization_id,auth_user_id,email,display_name,role,is_leader,is_director) VALUES ('owner-member','org',NULL,'owner@example.invalid','Propietario','owner',1,1)")
        with self.assertRaises(sqlite3.IntegrityError):
            self.insert("unbound", 1, 0, "owner-hash", member="owner-member", user="owner-user")
        self.assertEqual(self.db.execute("UPDATE members SET auth_user_id = ? WHERE id = ? AND auth_user_id IS NULL",
                                         ("owner-user", "owner-member")).rowcount, 1)
        self.assertEqual(self.db.execute("UPDATE members SET auth_user_id = ? WHERE id = ? AND auth_user_id IS NULL",
                                         ("another-user", "owner-member")).rowcount, 0)
        self.assertEqual(self.insert("bound", 1, 0, "owner-hash", member="owner-member", user="owner-user"), 1)
        with self.assertRaises(sqlite3.IntegrityError):
            self.insert("other-session", 2, 1, "next-hash", "bound", member="owner-member", user="another-user")

    def test_approved_snapshot_cannot_be_edited_or_deleted(self):
        self.assertEqual(self.insert("lb1", 1, 0, "hash-1"), 1)
        with self.assertRaises(sqlite3.IntegrityError):
            self.db.execute("UPDATE planning_baselines SET rationale='changed' WHERE id='lb1'")
        with self.assertRaises(sqlite3.IntegrityError):
            self.db.execute("DELETE FROM planning_baselines WHERE id='lb1'")
        self.assertEqual(self.db.execute("SELECT COUNT(*) FROM planning_baselines").fetchone()[0], 1)


if __name__ == "__main__":
    unittest.main()
