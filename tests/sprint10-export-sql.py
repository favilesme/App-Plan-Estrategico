"""Exercise the actual migration and append-only report constraints with SQLite."""

import sqlite3
import json
from pathlib import Path


root = Path(__file__).resolve().parents[1]
db = sqlite3.connect(":memory:")
db.execute("PRAGMA foreign_keys = ON")
for migration in sorted((root / "drizzle").glob("[0-9][0-9][0-9][0-9]_*.sql")):
    db.executescript(migration.read_text())


def rejected(sql, values=(), reason=None):
    try:
        db.execute(sql, values)
    except sqlite3.IntegrityError as error:
        if reason is not None:
            assert reason in str(error), f"Expected {reason}, got {error}"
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

# Valid IDs from a second organization must not be composable into the first
# organization's planning, period-close or export records.
db.execute("INSERT INTO organizations (id, name, sector, created_by_user_id) VALUES ('org2', '[SIMULADO PARA PRUEBA] QA 2', 'ensayo', 'director2')")
db.execute("INSERT INTO strategy_cycles (id, organization_id, name, start_date, end_date, methodology_version) VALUES ('cycle2', 'org2', '2025', '2025-01-01', '2025-12-31', 'AP-PE-2026.09-MDEP-1.1')")
db.execute("INSERT INTO strategy_cycles (id, organization_id, name, start_date, end_date, methodology_version) VALUES ('cycle-alt', 'org', '2026', '2026-01-01', '2026-12-31', 'AP-PE-2026.09-MDEP-1.1')")
db.execute("INSERT INTO members (id, organization_id, auth_user_id, email, display_name, role, is_leader, is_director) VALUES ('m2', 'org2', 'director2', 'director2@example.invalid', 'Dirección QA 2', 'owner', 1, 1)")
rejected("""INSERT INTO planning_baselines (id, organization_id, cycle_id, version,
  snapshot_json, snapshot_sha256, manifest_json, methodology_version,
  approved_by_member_id, approved_by_user_id, rationale)
  VALUES ('cross-baseline', 'org', 'cycle2', 1, '{}', ?, '[]',
  'AP-PE-2026.09-MDEP-1.1', 'm', 'director', '[SIMULADO PARA PRUEBA] Cruce')""",
  ('a' * 64,), 'planning_baseline_integrity_required')
rejected("""INSERT INTO followup_period_events (id, organization_id, cycle_id,
  quarter_key, revision, status, planning_baseline_id, source_followups_json,
  snapshot_json, snapshot_sha256, rationale, decided_by_member_id, decided_by_user_id)
  VALUES ('cross-close', 'org2', 'cycle2', '2025-Q1', 1, 'closed', 'lb',
  '["f"]', '{"x":1}', ?, '[SIMULADO PARA PRUEBA] Cierre cruzado rechazado',
  'm2', 'director2')""", ('1' * 64,), 'followup_period_event_invalid')
rejected("""INSERT INTO followup_period_events (id, organization_id, cycle_id,
  quarter_key, revision, status, planning_baseline_id, source_followups_json,
  snapshot_json, snapshot_sha256, rationale, decided_by_member_id, decided_by_user_id)
  VALUES ('cross-cycle-close', 'org', 'cycle-alt', '2026-Q1', 1, 'closed', 'lb',
  '["f"]', '{"x":1}', ?, '[SIMULADO PARA PRUEBA] Cierre de ciclo cruzado rechazado',
  'm', 'director')""", ('1' * 64,), 'followup_period_event_invalid')
rejected("""INSERT INTO export_documents (id, organization_id, cycle_id,
  report_type, source_id, source_version, source_sha256, baseline_id,
  baseline_sha256, source_manifest_json, render_version, r2_key, pdf_sha256,
  byte_size, created_by_member_id, created_by_user_id)
  VALUES ('cross-export', 'org2', 'cycle2', 'planning', 'lb', 1, ?, 'lb', ?,
  '[]', 'sprint10-pdf-v5', 'reports/org2/cycle2/planning/lb/cross-export.pdf',
  ?, 300, 'm2', 'director2')""", ('a' * 64, 'a' * 64, 'b' * 64), 'export_document_invalid')
assert db.execute("SELECT COUNT(*) FROM planning_baselines WHERE id = 'cross-baseline'").fetchone()[0] == 0
assert db.execute("SELECT COUNT(*) FROM followup_period_events WHERE id = 'cross-close'").fetchone()[0] == 0
assert db.execute("SELECT COUNT(*) FROM followup_period_events WHERE id = 'cross-cycle-close'").fetchone()[0] == 0
assert db.execute("SELECT COUNT(*) FROM export_documents WHERE id = 'cross-export'").fetchone()[0] == 0

db.execute(insert, args)
rejected(insert, ('duplicate', 'a' * 64, 'a' * 64, 'b' * 64))
db.execute(insert.replace("'sprint10-pdf-v1'", "'sprint10-pdf-v3'")
           .replace("/report.pdf", "/report-v3.pdf"),
           ('report-v3', 'a' * 64, 'a' * 64, 'e' * 64))
db.execute(insert.replace("'sprint10-pdf-v1'", "'sprint10-pdf-v4'")
           .replace("/report.pdf", "/report-v4.pdf"),
           ('report-v4', 'a' * 64, 'a' * 64, 'f' * 64))
db.execute(insert.replace("'sprint10-pdf-v1'", "'sprint10-pdf-v5'")
           .replace("/report.pdf", "/report-v5.pdf"),
           ('report-v5', 'a' * 64, 'a' * 64, 'g' * 64))
db.execute(insert.replace("'sprint10-pdf-v1'", "'sprint10-pdf-v6'")
           .replace("/report.pdf", "/report-v6.pdf"),
           ('report-v6', 'a' * 64, 'a' * 64, 'h' * 64))
db.execute(insert.replace("'sprint10-pdf-v1'", "'sprint10-pdf-v7'")
           .replace("/report.pdf", "/report-v7.pdf"),
           ('report-v7', 'a' * 64, 'a' * 64, 'i' * 64))
db.execute(insert.replace("'sprint10-pdf-v1'", "'sprint10-pdf-v8'")
           .replace("/report.pdf", "/report-v8.pdf"),
           ('report-v8', 'a' * 64, 'a' * 64, 'j' * 64))
rejected(insert.replace("'sprint10-pdf-v1'", "'sprint10-pdf-v3'")
         .replace("/report.pdf", "/duplicate-v3.pdf"),
         ('duplicate-v3', 'a' * 64, 'a' * 64, 'e' * 64))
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
assert db.execute("SELECT COUNT(*) FROM export_documents").fetchone()[0] == 8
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
quarters = []
for index in range(1, 5):
    key = f"2025-Q{index}"
    event_id = f"close-{index}"
    db.execute("""INSERT INTO followup_period_events (id, organization_id, cycle_id,
      quarter_key, revision, status, planning_baseline_id, source_followups_json,
      snapshot_json, snapshot_sha256, rationale, decided_by_member_id, decided_by_user_id)
      VALUES (?, 'org', 'cycle', ?, 1, 'closed', 'lb', '[\"f\"]', '{\"x\":1}', ?,
      '[SIMULADO PARA PRUEBA] Cierre nominal de ensayo', 'm', 'director')""",
      (event_id, key, str(index) * 64))
    quarters.append({"quarterKey": key, "eventId": event_id, "eventRevision": 1,
      "eventSha256": str(index) * 64, "baselineId": "lb", "baselineVersion": 1,
      "baselineSha256": "a" * 64})
snapshot = json.dumps({"organizationId": "org", "cycleId": "cycle", "periodStart":
  "2025-01-01", "periodEnd": "2025-12-31", "quarters": quarters,
  "approvedReview": None, "observations": []}, separators=(",", ":"))
annual_insert = """INSERT INTO annual_cut_documents (id, organization_id, cycle_id,
  period_start, period_end, revision, prior_id, source_snapshot_json,
  source_manifest_json, source_sha256, render_version, r2_key, pdf_sha256,
  byte_size, rationale, created_by_member_id, created_by_user_id)
  VALUES (?, 'org', 'cycle', '2025-01-01', '2025-12-31', ?, ?, ?, '[]', ?,
  'sprint10-pdf-v2', ?, ?, 400, '[SIMULADO PARA PRUEBA] Emisión anual de ensayo',
  'm', 'director')"""
annual_args = ('annual-pdf', 1, None, snapshot, 'e' * 64,
  'reports/org/cycle/annual/2025-01-01/annual-pdf.pdf', 'f' * 64)
db.execute(annual_insert, annual_args)
annual_v3 = annual_insert.replace("'sprint10-pdf-v2'", "'sprint10-pdf-v3'")
db.execute(annual_v3, ('annual-pdf-v3', 2, 'annual-pdf', snapshot, 'e' * 64,
  'reports/org/cycle/annual/2025-01-01/annual-pdf-v3.pdf', 'd' * 64))
annual_v4 = annual_insert.replace("'sprint10-pdf-v2'", "'sprint10-pdf-v4'")
db.execute(annual_v4, ('annual-pdf-v4', 3, 'annual-pdf-v3', snapshot, 'e' * 64,
  'reports/org/cycle/annual/2025-01-01/annual-pdf-v4.pdf', 'c' * 64))
annual_v5 = annual_insert.replace("'sprint10-pdf-v2'", "'sprint10-pdf-v5'")
db.execute(annual_v5, ('annual-pdf-v5', 4, 'annual-pdf-v4', snapshot, 'e' * 64,
  'reports/org/cycle/annual/2025-01-01/annual-pdf-v5.pdf', 'b' * 64))
annual_v6 = annual_insert.replace("'sprint10-pdf-v2'", "'sprint10-pdf-v6'")
db.execute(annual_v6, ('annual-pdf-v6', 5, 'annual-pdf-v5', snapshot, 'e' * 64,
  'reports/org/cycle/annual/2025-01-01/annual-pdf-v6.pdf', 'a' * 64))
annual_v7 = annual_insert.replace("'sprint10-pdf-v2'", "'sprint10-pdf-v7'")
db.execute(annual_v7, ('annual-pdf-v7', 6, 'annual-pdf-v6', snapshot, 'e' * 64,
  'reports/org/cycle/annual/2025-01-01/annual-pdf-v7.pdf', 'z' * 64))
annual_v8 = annual_insert.replace("'sprint10-pdf-v2'", "'sprint10-pdf-v8'")
db.execute(annual_v8, ('annual-pdf-v8', 7, 'annual-pdf-v7', snapshot, 'e' * 64,
  'reports/org/cycle/annual/2025-01-01/annual-pdf-v8.pdf', 'y' * 64))
rejected("UPDATE annual_cut_documents SET byte_size = 401 WHERE id = 'annual-pdf'")
rejected("DELETE FROM annual_cut_documents WHERE id = 'annual-pdf'")
rejected(annual_insert, ('dup', 8, 'annual-pdf-v8', snapshot, 'e' * 64,
  'reports/org/cycle/annual/2025-01-01/dup.pdf', 'f' * 64))
db.execute("""INSERT INTO followup_period_events (id, organization_id, cycle_id,
  quarter_key, revision, prior_id, status, rationale, decided_by_member_id,
  decided_by_user_id) VALUES ('reopen-4', 'org', 'cycle', '2025-Q4', 2, 'close-4',
  'reopened', '[SIMULADO PARA PRUEBA] Reapertura de ensayo', 'm', 'director')""")
rejected(annual_v8, ('stale', 8, 'annual-pdf-v8', snapshot, 'g' * 64,
  'reports/org/cycle/annual/2025-01-01/stale.pdf', 'h' * 64), 'annual_cut_invalid')
assert db.execute("SELECT COUNT(*) FROM annual_cut_documents").fetchone()[0] == 7
latest_migration = max(path.name[:4] for path in (root / "drizzle").glob("[0-9][0-9][0-9][0-9]_*.sql"))
print(f"migrations 0000-{latest_migration}: nominal gates, cross-organization rejection, immutable archives, render v8 alongside prior bytes, annual source-currentness passed")
