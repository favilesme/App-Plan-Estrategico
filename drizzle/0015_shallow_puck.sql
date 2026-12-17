CREATE TABLE `export_documents` (
	`id` text PRIMARY KEY NOT NULL,
	`organization_id` text NOT NULL,
	`cycle_id` text NOT NULL,
	`report_type` text NOT NULL,
	`source_id` text NOT NULL,
	`source_version` integer NOT NULL,
	`source_sha256` text NOT NULL,
	`baseline_id` text NOT NULL,
	`baseline_sha256` text NOT NULL,
	`source_manifest_json` text NOT NULL,
	`render_version` text NOT NULL,
	`r2_key` text NOT NULL,
	`pdf_sha256` text NOT NULL,
	`byte_size` integer NOT NULL,
	`created_by_member_id` text NOT NULL,
	`created_by_user_id` text NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`cycle_id`) REFERENCES `strategy_cycles`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`baseline_id`) REFERENCES `planning_baselines`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`created_by_member_id`) REFERENCES `members`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `ux_export_document_source` ON `export_documents` (`organization_id`,`cycle_id`,`report_type`,`source_id`);--> statement-breakpoint
CREATE INDEX `idx_export_document_cycle` ON `export_documents` (`organization_id`,`cycle_id`,`created_at`);
--> statement-breakpoint
CREATE TRIGGER `trg_export_document_valid` BEFORE INSERT ON `export_documents`
WHEN NEW.report_type NOT IN ('planning', 'followup')
  OR NEW.source_version < 1 OR NEW.byte_size < 100
  OR LENGTH(NEW.source_sha256) != 64 OR LENGTH(NEW.baseline_sha256) != 64
  OR LENGTH(NEW.pdf_sha256) != 64 OR NEW.render_version != 'sprint10-pdf-v1'
  OR NOT json_valid(NEW.source_manifest_json)
  OR NEW.r2_key NOT LIKE 'reports/' || NEW.organization_id || '/' || NEW.cycle_id || '/%'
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
CREATE TRIGGER `trg_export_document_no_update` BEFORE UPDATE ON `export_documents`
BEGIN SELECT RAISE(ABORT, 'export_document_immutable'); END;
--> statement-breakpoint
CREATE TRIGGER `trg_export_document_no_delete` BEFORE DELETE ON `export_documents`
BEGIN SELECT RAISE(ABORT, 'export_document_immutable'); END;
