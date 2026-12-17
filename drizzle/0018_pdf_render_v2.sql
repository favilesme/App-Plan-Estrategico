DROP TRIGGER IF EXISTS `trg_export_document_valid`;
--> statement-breakpoint
CREATE TRIGGER `trg_export_document_valid` BEFORE INSERT ON `export_documents`
WHEN NEW.report_type NOT IN ('planning', 'followup')
  OR NEW.source_version < 1 OR NEW.byte_size < 100
  OR LENGTH(NEW.source_sha256) != 64 OR LENGTH(NEW.baseline_sha256) != 64
  OR LENGTH(NEW.pdf_sha256) != 64
  OR NEW.render_version NOT IN ('sprint10-pdf-v1', 'sprint10-pdf-v2')
  OR NOT json_valid(NEW.source_manifest_json)
  OR SUBSTR(NEW.r2_key, 1, LENGTH('reports/' || NEW.organization_id || '/' || NEW.cycle_id || '/')) != ('reports/' || NEW.organization_id || '/' || NEW.cycle_id || '/')
  OR NOT EXISTS (SELECT 1 FROM strategy_cycles c JOIN members m ON m.id = NEW.created_by_member_id
    WHERE c.id = NEW.cycle_id AND c.organization_id = NEW.organization_id
      AND m.organization_id = NEW.organization_id AND m.auth_user_id = NEW.created_by_user_id
      AND m.status = 'active' AND m.is_director = 1 AND m.is_leader = 1
      AND m.role IN ('owner', 'admin', 'leader'))
  OR NOT EXISTS (SELECT 1 FROM planning_baselines b WHERE b.id = NEW.baseline_id
    AND b.organization_id = NEW.organization_id AND b.cycle_id = NEW.cycle_id
    AND b.snapshot_sha256 = NEW.baseline_sha256)
  OR (NEW.report_type = 'planning' AND (
    NEW.source_id != NEW.baseline_id OR NEW.source_sha256 != NEW.baseline_sha256
    OR NOT EXISTS (SELECT 1 FROM planning_baselines b JOIN audit_events a
      ON a.subject_id = b.id AND a.organization_id = b.organization_id AND a.cycle_id = b.cycle_id
      WHERE b.id = NEW.source_id AND b.version = NEW.source_version
        AND a.event_type = 'sprint10.planning_baseline.approved'
        AND a.subject_type = 'planning_baseline' AND a.actor_user_id = b.approved_by_user_id)))
  OR (NEW.report_type = 'followup' AND NOT EXISTS (
    SELECT 1 FROM followup_period_events e JOIN audit_events a
      ON a.subject_id = e.id AND a.organization_id = e.organization_id AND a.cycle_id = e.cycle_id
    WHERE e.id = NEW.source_id AND e.organization_id = NEW.organization_id
      AND e.cycle_id = NEW.cycle_id AND e.status = 'closed'
      AND e.revision = NEW.source_version AND e.snapshot_sha256 = NEW.source_sha256
      AND e.planning_baseline_id = NEW.baseline_id
      AND a.event_type = 'sprint10.followup_period.closed'
      AND a.subject_type = 'followup_period' AND a.actor_user_id = e.decided_by_user_id))
BEGIN SELECT RAISE(ABORT, 'export_document_invalid'); END;
