"""Exercise a point-in-time SQLite backup of the real Sprint 10 schema.

This verifies database constraints after a local restore. It does not exercise
the Sites-managed D1 backup service or R2 object recovery.
"""

import sqlite3
import tempfile
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
MIGRATIONS = sorted((ROOT / "drizzle").glob("[0-9][0-9][0-9][0-9]_*.sql"))


class RecoveryTest(unittest.TestCase):
    def test_snapshot_restores_approved_baseline_and_constraints(self):
        self.assertEqual([int(path.name[:4]) for path in MIGRATIONS], list(range(len(MIGRATIONS))))
        with tempfile.TemporaryDirectory() as directory:
            source_path = Path(directory) / "source.sqlite"
            backup_path = Path(directory) / "backup.sqlite"
            restored_path = Path(directory) / "restored.sqlite"

            source = sqlite3.connect(source_path)
            source.execute("PRAGMA foreign_keys = ON")
            for migration in MIGRATIONS:
                source.executescript(migration.read_text())

            source.execute(
                "INSERT INTO organizations (id, name, created_by_user_id) VALUES (?, ?, ?)",
                ("org", "[SIMULADO PARA PRUEBA] Recuperación", "owner"),
            )
            source.execute(
                "INSERT INTO strategy_cycles (id, organization_id, name, start_date, end_date, methodology_version) "
                "VALUES (?, ?, ?, ?, ?, ?)",
                ("cycle", "org", "[SIMULADO PARA PRUEBA] Ciclo", "2025-01-01", "2025-12-31", "AP-PE-2026.09-MDEP-1.1"),
            )
            source.execute(
                "INSERT INTO members (id, organization_id, auth_user_id, email, display_name, role, is_leader, is_director) "
                "VALUES (?, ?, ?, ?, ?, 'owner', 1, 1)",
                ("director", "org", "owner", "owner@example.invalid", "[SIMULADO PARA PRUEBA] Dirección"),
            )
            source.execute(
                "INSERT INTO planning_baselines (id, organization_id, cycle_id, version, snapshot_json, snapshot_sha256, "
                "manifest_json, methodology_version, approved_by_member_id, approved_by_user_id, rationale) "
                "VALUES (?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?)",
                ("baseline", "org", "cycle", "{}", "a" * 64, "[]", "AP-PE-2026.09-MDEP-1.1", "director", "owner", "[SIMULADO PARA PRUEBA] Aprobación"),
            )
            source.execute(
                "INSERT INTO audit_events (id, organization_id, cycle_id, actor_user_id, actor_email, event_type, subject_type, subject_id) "
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                ("approval", "org", "cycle", "owner", "owner@example.invalid", "sprint10.planning_baseline.approved", "planning_baseline", "baseline"),
            )
            source.commit()

            with sqlite3.connect(backup_path) as backup:
                source.backup(backup)
            source.execute("UPDATE organizations SET name = ? WHERE id = 'org'", ("[SIMULADO PARA PRUEBA] Cambio posterior",))
            source.commit()
            source.close()

            with sqlite3.connect(backup_path) as backup, sqlite3.connect(restored_path) as restored:
                backup.backup(restored)
                restored.execute("PRAGMA foreign_keys = ON")
                self.assertEqual(restored.execute("PRAGMA integrity_check").fetchone()[0], "ok")
                self.assertEqual(restored.execute("PRAGMA foreign_key_check").fetchall(), [])
                self.assertEqual(restored.execute("SELECT name FROM organizations WHERE id = 'org'").fetchone()[0], "[SIMULADO PARA PRUEBA] Recuperación")
                self.assertEqual(restored.execute("SELECT snapshot_sha256 FROM planning_baselines WHERE id = 'baseline'").fetchone()[0], "a" * 64)
                self.assertEqual(restored.execute("SELECT event_type FROM audit_events WHERE id = 'approval'").fetchone()[0], "sprint10.planning_baseline.approved")
                with self.assertRaises(sqlite3.IntegrityError):
                    restored.execute("UPDATE planning_baselines SET rationale = ? WHERE id = 'baseline'", ("alterado",))


if __name__ == "__main__":
    unittest.main()
