"""Exercise the actual migration and append-only report constraints with SQLite."""

import sqlite3
from pathlib import Path


root = Path(__file__).resolve().parents[1]
db = sqlite3.connect(":memory:")
db.execute("PRAGMA foreign_keys = ON")
for migration in sorted((root / "drizzle").glob("[0-9][0-9][0-9][0-9]_*.sql")):
    db.executescript(migration.read_text())


def rejected(sql, values=()):
    try:
        db.execute(sql, values)
    except sqlite3.IntegrityError:
        return
    raise AssertionError("Expected SQLite to reject an invalid archive mutation")


db.execute("INSERT INTO organizations (id, name, sector, created_by_user_id) VALUES ('org', '[SIMULADO PARA PRUEBA] QA', 'ensayo', 'director')")
db.execute("INSERT INTO strategy_cycles (id, organization_id, name, start_date, end_date, methodology_version) VALUES ('cycle', 'org', '2025', '2025-01-01', '2025-12-31', 'AP-PE-2026.09-MDEP-1.1')")
db.execute("INSERT INTO members (id, organization_id, auth_user_id, email, display_name, role, is_leader, is_director) VALUES ('m', 'org', 'director', 'director@example.invalid', 'Dirección QA', 'owner', 1, 1)")
db.execute("INSERT INTO planning_baselines (id, organization_id, cycle_id, version, snapshot_json, snapshot_sha256, manifest_json, methodology_version, approved_by_member_id, approved_by_user_id, rationale) VALUES ('lb', 'org', 'cycle', 1, '{}', ?, '[]', 'AP-PE-2026.09-MDEP-1.1', 'm', 'director', '[SIMULADO PARA PRUEBA] Decisión de ensayo')", ('a' * 64,))

insert = """INSERT INTO export_documents (id, organization_id, cycle_id, report_type, source_id,
 source_version, source_sha256, baseline_id, baseline_sha256, source_manifest_json,
 render_version, r2_key, pdf_sha256, byte_size, created_by_member_id, created_by_user_id)
 VALUES (?, 'org', 'cycle', 'planning', 'lb', 1, ?, 'lb', ?, '[]', 'sprint10-pdf-v1',
 'reports/org/cycle/planning/lb/report.pdf', ?, 300, 'm', 'director')"""
args = ('report', 'a' * 64, 'a' * 64, 'b' * 64)
rejected(insert, args)  # A stored baseline without the nominal audit is ineligible.
db.execute("INSERT INTO audit_events (id, organization_id, cycle_id, actor_user_id, actor_email, event_type, subject_type, subject_id) VALUES ('a1', 'org', 'cycle', 'director', 'director@example.invalid', 'sprint10.planning_baseline.approved', 'planning_baseline', 'lb')")
db.execute(insert, args)
rejected(insert, ('duplicate', 'a' * 64, 'a' * 64, 'b' * 64))
rejected("UPDATE export_documents SET byte_size = 301 WHERE id = 'report'")
rejected("DELETE FROM export_documents WHERE id = 'report'")
rejected(insert.replace("'m', 'director')", "'m', 'intruder')"), ('wrong-actor', 'a' * 64, 'a' * 64, 'b' * 64))
db.execute("INSERT INTO planning_baselines (id, organization_id, cycle_id, version, prior_id, snapshot_json, snapshot_sha256, manifest_json, methodology_version, approved_by_member_id, approved_by_user_id, rationale) VALUES ('lb2', 'org', 'cycle', 2, 'lb', '{}', ?, '[]', 'AP-PE-2026.09-MDEP-1.1', 'm', 'director', '[SIMULADO PARA PRUEBA] Segunda captura')", ('c' * 64,))
db.execute("INSERT INTO audit_events (id, organization_id, cycle_id, actor_user_id, actor_email, event_type, subject_type, subject_id) VALUES ('a2', 'org', 'cycle', 'director', 'director@example.invalid', 'sprint10.planning_baseline.approved', 'planning_baseline', 'lb2')")
insert2 = """INSERT INTO export_documents (id, organization_id, cycle_id, report_type, source_id,
 source_version, source_sha256, baseline_id, baseline_sha256, source_manifest_json,
 render_version, r2_key, pdf_sha256, byte_size, created_by_member_id, created_by_user_id)
 VALUES ('report2', 'org', 'cycle', 'planning', 'lb2', 2, ?, 'lb2', ?, '[]',
 'sprint10-pdf-v2', ?, ?, 300, 'm', 'director')"""
rejected(insert2, ('c' * 64, 'c' * 64, 'reports/other/cycle/planning/lb2/report2.pdf', 'd' * 64))
rejected(insert2.replace("'sprint10-pdf-v2'", "'sprint10-pdf-v9'"),
         ('c' * 64, 'c' * 64, 'reports/org/cycle/planning/lb2/report2.pdf', 'd' * 64))
db.execute(insert2, ('c' * 64, 'c' * 64, 'reports/org/cycle/planning/lb2/report2.pdf', 'd' * 64))
assert db.execute("SELECT COUNT(*) FROM export_documents").fetchone()[0] == 2
db.execute("""INSERT INTO annual_reviews (id, cycle_id, period_start, period_end, revision,
 status, provenance, actor_user_id) VALUES ('annual', 'cycle', '2025-01-01', '2025-12-31',
 1, 'draft', 'simulated', 'director')""")
db.execute("""INSERT INTO annual_review_observations (id, cycle_id, review_id,
 actor_user_id, actor_role, observation, provenance) VALUES ('observation', 'cycle',
 'annual', 'director', 'owner', '[SIMULADO PARA PRUEBA] Observación', 'simulated')""")
rejected("UPDATE annual_reviews SET summary = 'editado' WHERE id = 'annual'")
rejected("DELETE FROM annual_reviews WHERE id = 'annual'")
rejected("UPDATE annual_review_observations SET observation = 'editado' WHERE id = 'observation'")
rejected("DELETE FROM annual_review_observations WHERE id = 'observation'")
assert db.execute("SELECT summary FROM annual_reviews WHERE id = 'annual'").fetchone()[0] == ""
print("migrations 0000-0018: nominal gate, R2 prefix, render versions, unique source, role and immutable exports/annual reviews passed")
