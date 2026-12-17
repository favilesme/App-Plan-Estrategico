DROP INDEX `ux_annual_cut_source`;--> statement-breakpoint
CREATE UNIQUE INDEX `ux_annual_cut_source` ON `annual_cut_documents` (`organization_id`,`cycle_id`,`period_start`,`source_sha256`,`render_version`);--> statement-breakpoint
DROP INDEX `ux_export_document_source`;--> statement-breakpoint
CREATE UNIQUE INDEX `ux_export_document_source` ON `export_documents` (`organization_id`,`cycle_id`,`report_type`,`source_id`,`render_version`);
--> statement-breakpoint
DROP TRIGGER IF EXISTS `trg_export_document_valid`;
--> statement-breakpoint
CREATE TRIGGER `trg_export_document_valid` BEFORE INSERT ON `export_documents`
WHEN NEW.report_type NOT IN ('planning', 'followup')
  OR NEW.source_version < 1 OR NEW.byte_size < 100
  OR LENGTH(NEW.source_sha256) != 64 OR LENGTH(NEW.baseline_sha256) != 64
  OR LENGTH(NEW.pdf_sha256) != 64
  OR NEW.render_version NOT IN ('sprint10-pdf-v1', 'sprint10-pdf-v2', 'sprint10-pdf-v3')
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
--> statement-breakpoint
DROP TRIGGER IF EXISTS `trg_annual_cut_valid`;
--> statement-breakpoint
CREATE TRIGGER `trg_annual_cut_valid` BEFORE INSERT ON `annual_cut_documents`
WHEN NEW.revision < 1 OR NEW.byte_size < 100
  OR LENGTH(NEW.source_sha256) != 64 OR LENGTH(NEW.pdf_sha256) != 64
  OR NEW.render_version NOT IN ('sprint10-pdf-v2', 'sprint10-pdf-v3')
  OR LENGTH(TRIM(NEW.rationale)) < 20
  OR NOT json_valid(NEW.source_snapshot_json)
  OR NOT json_valid(NEW.source_manifest_json)
  OR json_array_length(json_extract(NEW.source_snapshot_json, '$.quarters')) IS NOT 4
  OR json_extract(NEW.source_snapshot_json, '$.organizationId') IS NOT NEW.organization_id
  OR json_extract(NEW.source_snapshot_json, '$.cycleId') IS NOT NEW.cycle_id
  OR json_extract(NEW.source_snapshot_json, '$.periodStart') IS NOT NEW.period_start
  OR json_extract(NEW.source_snapshot_json, '$.periodEnd') IS NOT NEW.period_end
  OR SUBSTR(NEW.r2_key, 1, LENGTH('reports/' || NEW.organization_id || '/' || NEW.cycle_id || '/annual/')) !=
    ('reports/' || NEW.organization_id || '/' || NEW.cycle_id || '/annual/')
  OR NEW.revision != (SELECT COALESCE(MAX(revision), 0) + 1 FROM annual_cut_documents
    WHERE organization_id = NEW.organization_id AND cycle_id = NEW.cycle_id AND period_start = NEW.period_start)
  OR NEW.prior_id IS NOT (SELECT id FROM annual_cut_documents
    WHERE organization_id = NEW.organization_id AND cycle_id = NEW.cycle_id AND period_start = NEW.period_start
    ORDER BY revision DESC LIMIT 1)
  OR NOT EXISTS (SELECT 1 FROM strategy_cycles c JOIN members m ON m.id = NEW.created_by_member_id
    WHERE c.id = NEW.cycle_id AND c.organization_id = NEW.organization_id
      AND c.start_date <= NEW.period_start AND c.end_date >= NEW.period_end
      AND m.organization_id = NEW.organization_id AND m.auth_user_id = NEW.created_by_user_id
      AND m.status = 'active' AND m.is_director = 1 AND m.is_leader = 1
      AND m.role IN ('owner', 'admin', 'leader'))
  OR EXISTS (SELECT 1 FROM json_each(NEW.source_snapshot_json, '$.quarters') q
    LEFT JOIN followup_period_events e ON e.id = json_extract(q.value, '$.eventId')
      AND e.organization_id = NEW.organization_id AND e.cycle_id = NEW.cycle_id
      AND e.quarter_key = json_extract(q.value, '$.quarterKey')
      AND e.revision = json_extract(q.value, '$.eventRevision')
      AND e.snapshot_sha256 = json_extract(q.value, '$.eventSha256') AND e.status = 'closed'
      AND e.revision = (SELECT MAX(revision) FROM followup_period_events
        WHERE organization_id = NEW.organization_id AND cycle_id = NEW.cycle_id
          AND quarter_key = json_extract(q.value, '$.quarterKey'))
    LEFT JOIN planning_baselines b ON b.id = json_extract(q.value, '$.baselineId')
      AND b.organization_id = NEW.organization_id AND b.cycle_id = NEW.cycle_id
      AND b.version = json_extract(q.value, '$.baselineVersion')
      AND b.snapshot_sha256 = json_extract(q.value, '$.baselineSha256')
      AND e.planning_baseline_id = b.id
    WHERE e.id IS NULL OR b.id IS NULL)
  OR (json_extract(NEW.source_snapshot_json, '$.approvedReview.id') IS NOT NULL
    AND NOT EXISTS (SELECT 1 FROM annual_reviews r WHERE r.id =
      json_extract(NEW.source_snapshot_json, '$.approvedReview.id')
      AND r.cycle_id = NEW.cycle_id AND r.period_start = NEW.period_start
      AND r.period_end = NEW.period_end AND r.status = 'approved'
      AND r.revision = (SELECT MAX(revision) FROM annual_reviews
        WHERE cycle_id = NEW.cycle_id AND period_start = NEW.period_start
          AND period_end = NEW.period_end)))
  OR (json_extract(NEW.source_snapshot_json, '$.approvedReview.id') IS NULL
    AND EXISTS (SELECT 1 FROM annual_reviews r WHERE r.cycle_id = NEW.cycle_id
      AND r.period_start = NEW.period_start AND r.period_end = NEW.period_end
      AND r.status = 'approved' AND r.revision = (SELECT MAX(revision) FROM annual_reviews
        WHERE cycle_id = NEW.cycle_id AND period_start = NEW.period_start
          AND period_end = NEW.period_end)))
BEGIN SELECT RAISE(ABORT, 'annual_cut_invalid'); END;
