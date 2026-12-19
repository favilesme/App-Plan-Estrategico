"""Check the one-organization-per-Site invariant under concurrent creation."""

import concurrent.futures
import pathlib
import sqlite3
import tempfile
import threading
import unittest


ROOT = pathlib.Path(__file__).resolve().parents[1]
MIGRATIONS = sorted((ROOT / "drizzle").glob("[0-9][0-9][0-9][0-9]_*.sql"))


class OrganizationSingletonTest(unittest.TestCase):
    def test_two_creators_cannot_create_two_organizations(self):
        self.assertEqual([int(path.name[:4]) for path in MIGRATIONS], list(range(len(MIGRATIONS))))
        with tempfile.TemporaryDirectory() as directory:
            path = pathlib.Path(directory) / "race.sqlite"
            with sqlite3.connect(path) as setup:
                setup.execute("PRAGMA foreign_keys = ON")
                for migration in MIGRATIONS:
                    setup.executescript(migration.read_text())

            barrier = threading.Barrier(2)

            def create(label):
                db = sqlite3.connect(path, timeout=10, isolation_level=None)
                db.execute("PRAGMA foreign_keys = ON")
                try:
                    self.assertIsNone(db.execute("SELECT id FROM organizations LIMIT 1").fetchone())
                    barrier.wait(timeout=10)
                    db.execute("BEGIN IMMEDIATE")
                    try:
                        db.execute(
                            "INSERT INTO organizations (id, name, created_by_user_id) VALUES (?, ?, ?)",
                            (label, f"[SIMULADO PARA PRUEBA] {label}", label),
                        )
                        db.execute(
                            "INSERT INTO site_organization_slot (slot, organization_id) VALUES (1, ?)",
                            (label,),
                        )
                        db.execute(
                            "INSERT INTO strategy_cycles (id, organization_id, name, start_date, end_date, methodology_version) "
                            "VALUES (?, ?, ?, '2025-01-01', '2025-12-31', 'MDEP')",
                            (f"cycle-{label}", label, f"[SIMULADO PARA PRUEBA] {label}"),
                        )
                        db.execute(
                            "INSERT INTO audit_events (id, organization_id, cycle_id, actor_user_id, actor_email, "
                            "event_type, subject_type, subject_id) VALUES (?, ?, ?, ?, ?, 'organization.created', 'organization', ?)",
                            (f"audit-{label}", label, f"cycle-{label}", label, f"{label}@example.invalid", label),
                        )
                        db.commit()
                        return "created"
                    except sqlite3.IntegrityError:
                        db.rollback()
                        return "duplicate"
                finally:
                    db.close()

            with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
                results = list(pool.map(create, ("owner-a", "owner-b")))
            self.assertCountEqual(results, ["created", "duplicate"])
            with sqlite3.connect(path) as db:
                for table in ("organizations", "site_organization_slot", "strategy_cycles", "audit_events"):
                    self.assertEqual(db.execute(f"SELECT count(*) FROM {table}").fetchone()[0], 1)
                self.assertEqual(db.execute("PRAGMA foreign_key_check").fetchall(), [])

    def test_migration_preserves_legacy_organizations_and_selects_one_slot(self):
        with sqlite3.connect(":memory:") as db:
            db.execute("PRAGMA foreign_keys = ON")
            slot_index = next(index for index, migration in enumerate(MIGRATIONS)
                              if migration.name.startswith("0024_"))
            for migration in MIGRATIONS[:slot_index]:
                db.executescript(migration.read_text())
            db.execute("INSERT INTO organizations (id, name, created_by_user_id) VALUES ('a', 'A', 'owner'), ('b', 'B', 'owner')")
            for migration in MIGRATIONS[slot_index:]:
                db.executescript(migration.read_text())
            self.assertEqual(db.execute("SELECT count(*) FROM organizations").fetchone()[0], 2)
            self.assertEqual(db.execute("SELECT slot, organization_id FROM site_organization_slot").fetchall(), [(1, "a")])


if __name__ == "__main__":
    unittest.main()
