"""Exercise the action's actual philosophy SQL against concurrent SQLite writers."""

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
ANSWER_SQL = re.search(r"const answerWriteSql = `(.*?)`;", ACTION, re.S).group(1)
AUDIT_SQL = re.search(r"const auditWriteSql = `(.*?)`;", ACTION, re.S).group(1)
INVALIDATE_SQL = re.search(
    r'if \(prior\?\.answer !== answer\) writes\.push\(db\.prepare\("(UPDATE philosophy_statements.*?)"\)',
    ACTION, re.S).group(1)


class PhilosophyConcurrentWrites(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.path = str(pathlib.Path(self.temp.name) / "qa.sqlite")
        db = sqlite3.connect(self.path)
        db.execute("PRAGMA foreign_keys = ON")
        for migration in sorted((ROOT / "drizzle").glob("*.sql")):
            db.executescript(migration.read_text().replace("--> statement-breakpoint", ""))
        db.execute("INSERT INTO organizations (id,name,created_by_user_id) VALUES ('org','[SIMULADO PARA PRUEBA] Empresa','owner')")
        db.execute("INSERT INTO strategy_cycles (id,organization_id,name,start_date,end_date,methodology_version) VALUES ('cycle','org','[SIMULADO PARA PRUEBA] Ciclo','2026-01-01','2027-12-31','MDEP')")
        db.commit()
        db.close()

    def tearDown(self):
        self.temp.cleanup()

    def contender(self, label, expected, barrier):
        db = sqlite3.connect(self.path, timeout=10, isolation_level=None)
        db.execute("PRAGMA foreign_keys = ON")
        prior = db.execute("SELECT id,answer,version FROM philosophy_answers WHERE cycle_id='cycle' AND question_key='mission_who'").fetchone()
        barrier.wait(timeout=10)  # both sessions read the same version before either writes
        answer_id = prior[0] if prior else f"answer-{label}"
        text = f"[SIMULADO PARA PRUEBA] Respuesta {label}"
        audit_id = f"audit-{label}"
        db.execute("BEGIN IMMEDIATE")
        try:
            saved = db.execute(ANSWER_SQL, (answer_id, "cycle", "mission_who", text, label, expected)).rowcount
            audited = db.execute(AUDIT_SQL, (audit_id, "org", "cycle", label, f"{label}@example.invalid",
                "philosophy.answer_saved", "philosophy_answer", answer_id,
                json.dumps({"previous": prior, "answer": text}))).rowcount
            db.execute(INVALIDATE_SQL, ("cycle", "mission", audit_id))
            db.commit()
        except Exception:
            db.rollback()
            raise
        finally:
            db.close()
        return saved, audited

    def run_race(self, expected):
        barrier = threading.Barrier(2)
        with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
            futures = [pool.submit(self.contender, label, expected, barrier) for label in ("leader-a", "leader-b")]
            return [future.result(timeout=15) for future in futures]

    def test_two_initial_inserts_keep_one_author_and_one_audit(self):
        self.assertCountEqual(self.run_race(0), [(1, 1), (0, 0)])
        db = sqlite3.connect(self.path)
        self.assertEqual(db.execute("SELECT count(*),max(version) FROM philosophy_answers").fetchone(), (1, 1))
        self.assertEqual(db.execute("SELECT count(*) FROM audit_events WHERE event_type='philosophy.answer_saved'").fetchone()[0], 1)
        db.close()

    def test_two_updates_keep_one_version_and_one_statement_invalidation(self):
        db = sqlite3.connect(self.path)
        db.execute("INSERT INTO philosophy_answers (id,cycle_id,question_key,answer,updated_by_user_id) VALUES ('answer','cycle','mission_who','[SIMULADO PARA PRUEBA] Original','owner')")
        db.execute("INSERT INTO philosophy_statements (id,cycle_id,kind,statement,updated_by_user_id) VALUES ('statement','cycle','mission','[SIMULADO PARA PRUEBA] Misión en borrador','owner')")
        db.commit()
        db.close()
        self.assertCountEqual(self.run_race(1), [(1, 1), (0, 0)])
        db = sqlite3.connect(self.path)
        self.assertEqual(db.execute("SELECT version FROM philosophy_answers WHERE id='answer'").fetchone()[0], 2)
        self.assertEqual(db.execute("SELECT version FROM philosophy_statements WHERE id='statement'").fetchone()[0], 2)
        self.assertEqual(db.execute("SELECT count(*) FROM audit_events WHERE event_type='philosophy.answer_saved'").fetchone()[0], 1)
        db.close()


if __name__ == "__main__":
    unittest.main()
