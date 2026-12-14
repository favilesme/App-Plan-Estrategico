"""Race the actual value and diagnostic UPDATE statements after a shared read."""

import concurrent.futures
import json
import pathlib
import re
import sqlite3
import tempfile
import threading
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[1]
ACTION = (ROOT / "app/sprint2-actions.ts").read_text()
VALUE_SQL = re.search(r'db\.prepare\("(UPDATE value_behaviors.*?)"\)', ACTION).group(1)
DIAGNOSTIC_SQL = re.search(r'db\.prepare\("(UPDATE diagnostic_inputs.*?)"\)', ACTION).group(1)
AUDIT_SQL = re.search(r'function auditChangedStatement.*?db\.prepare\("(INSERT INTO audit_events.*?)"\)', ACTION, re.S).group(1)


class VersionedConcurrentWrites(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.path = str(pathlib.Path(self.temp.name) / "qa.sqlite")
        db = sqlite3.connect(self.path)
        db.execute("PRAGMA foreign_keys = ON")
        for migration in sorted((ROOT / "drizzle").glob("*.sql")):
            db.executescript(migration.read_text().replace("--> statement-breakpoint", ""))
        db.execute("INSERT INTO organizations (id,name,created_by_user_id) VALUES ('org','[SIMULADO PARA PRUEBA] Empresa','owner')")
        db.execute("INSERT INTO strategy_cycles (id,organization_id,name,start_date,end_date,methodology_version) VALUES ('cycle','org','[SIMULADO PARA PRUEBA] Ciclo','2026-01-01','2027-12-31','MDEP')")
        db.execute("INSERT INTO value_behaviors (id,cycle_id,value_name,behavior,mission_link,updated_by_user_id) VALUES ('value','cycle','[SIMULADO PARA PRUEBA] Valor','Conducta inicial sintética','Misión','owner')")
        db.execute("INSERT INTO diagnostic_inputs (id,cycle_id,area,classification,statement,source_type,source_detail,period,created_by_user_id,updated_by_user_id) VALUES ('diagnostic','cycle','operativa','dato','[SIMULADO PARA PRUEBA] Antecedente inicial','documento','Ficha sintética','2026-Q3','owner','owner')")
        db.commit()
        db.close()

    def tearDown(self):
        self.temp.cleanup()

    def contender(self, kind, label, barrier):
        db = sqlite3.connect(self.path, timeout=10, isolation_level=None)
        db.execute("PRAGMA foreign_keys = ON")
        table, row_id = ("value_behaviors", "value") if kind == "value" else ("diagnostic_inputs", "diagnostic")
        prior = db.execute(f"SELECT version FROM {table} WHERE id = ?", (row_id,)).fetchone()[0]
        barrier.wait(timeout=10)
        db.execute("BEGIN IMMEDIATE")
        try:
            if kind == "value":
                saved = db.execute(VALUE_SQL, (f"[SIMULADO PARA PRUEBA] {label}", f"Conducta sintética {label}", "Misión", None, label, row_id, "cycle", prior)).rowcount
            else:
                saved = db.execute(DIAGNOSTIC_SQL, ("operativa", "dato", f"[SIMULADO PARA PRUEBA] {label}", "documento", "Ficha sintética", "2026-Q3", label, row_id, "cycle", prior)).rowcount
            audited = db.execute(AUDIT_SQL, (f"audit-{kind}-{label}", "org", "cycle", label, f"{label}@example.invalid", f"{kind}.saved", kind, row_id, json.dumps({"expected_version": prior}))).rowcount
            db.commit()
            return saved, audited
        except Exception:
            db.rollback()
            raise
        finally:
            db.close()

    def test_two_value_edits_keep_one_winner_and_one_audit(self):
        self.assert_race("value", "value_behaviors")

    def test_two_diagnostic_edits_keep_one_winner_and_one_audit(self):
        self.assert_race("diagnostic", "diagnostic_inputs")

    def assert_race(self, kind, table):
        barrier = threading.Barrier(2)
        with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
            futures = [pool.submit(self.contender, kind, label, barrier) for label in ("leader-a", "leader-b")]
            self.assertCountEqual([future.result(timeout=15) for future in futures], [(1, 1), (0, 0)])
        db = sqlite3.connect(self.path)
        row_id = "value" if kind == "value" else "diagnostic"
        self.assertEqual(db.execute(f"SELECT version FROM {table} WHERE id = ?", (row_id,)).fetchone()[0], 2)
        self.assertEqual(db.execute("SELECT count(*) FROM audit_events WHERE event_type = ?", (f"{kind}.saved",)).fetchone()[0], 1)
        db.close()


if __name__ == "__main__":
    unittest.main()
