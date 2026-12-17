CREATE TABLE `annual_cut_documents` (
	`id` text PRIMARY KEY NOT NULL,
	`organization_id` text NOT NULL,
	`cycle_id` text NOT NULL,
	`period_start` text NOT NULL,
	`period_end` text NOT NULL,
	`revision` integer NOT NULL,
	`prior_id` text,
	`source_snapshot_json` text NOT NULL,
	`source_manifest_json` text NOT NULL,
	`source_sha256` text NOT NULL,
	`render_version` text NOT NULL,
	`r2_key` text NOT NULL,
	`pdf_sha256` text NOT NULL,
	`byte_size` integer NOT NULL,
	`rationale` text NOT NULL,
	`created_by_member_id` text NOT NULL,
	`created_by_user_id` text NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`cycle_id`) REFERENCES `strategy_cycles`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`created_by_member_id`) REFERENCES `members`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `ux_annual_cut_revision` ON `annual_cut_documents` (`organization_id`,`cycle_id`,`period_start`,`revision`);--> statement-breakpoint
CREATE UNIQUE INDEX `ux_annual_cut_source` ON `annual_cut_documents` (`organization_id`,`cycle_id`,`period_start`,`source_sha256`);--> statement-breakpoint
CREATE INDEX `idx_annual_cut_cycle_period` ON `annual_cut_documents` (`organization_id`,`cycle_id`,`period_start`);
--> statement-breakpoint
CREATE TRIGGER `trg_annual_cut_valid` BEFORE INSERT ON `annual_cut_documents`
WHEN NEW.revision < 1 OR NEW.byte_size < 100
  OR LENGTH(NEW.source_sha256) != 64 OR LENGTH(NEW.pdf_sha256) != 64
  OR NEW.render_version != 'sprint10-pdf-v2'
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
--> statement-breakpoint
CREATE TRIGGER `trg_annual_cut_no_update` BEFORE UPDATE ON `annual_cut_documents`
BEGIN SELECT RAISE(ABORT, 'annual_cut_immutable'); END;
--> statement-breakpoint
CREATE TRIGGER `trg_annual_cut_no_delete` BEFORE DELETE ON `annual_cut_documents`
BEGIN SELECT RAISE(ABORT, 'annual_cut_immutable'); END;
--> statement-breakpoint
CREATE TRIGGER `trg_annual_observation_draft_only` BEFORE INSERT ON `annual_review_observations`
WHEN NOT EXISTS (SELECT 1 FROM annual_reviews r WHERE r.id = NEW.review_id AND r.cycle_id = NEW.cycle_id
  AND r.status = 'draft' AND r.id = (SELECT id FROM annual_reviews
    WHERE cycle_id = NEW.cycle_id AND period_start = r.period_start ORDER BY revision DESC LIMIT 1))
BEGIN SELECT RAISE(ABORT, 'annual_observation_review_locked'); END;
