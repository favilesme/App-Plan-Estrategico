CREATE TABLE `followup_period_events` (
	`id` text PRIMARY KEY NOT NULL,
	`organization_id` text NOT NULL,
	`cycle_id` text NOT NULL,
	`quarter_key` text NOT NULL,
	`revision` integer NOT NULL,
	`prior_id` text,
	`status` text NOT NULL,
	`planning_baseline_id` text,
	`source_followups_json` text DEFAULT '[]' NOT NULL,
	`snapshot_json` text DEFAULT '{}' NOT NULL,
	`snapshot_sha256` text DEFAULT '' NOT NULL,
	`rationale` text NOT NULL,
	`decided_by_member_id` text NOT NULL,
	`decided_by_user_id` text NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`cycle_id`) REFERENCES `strategy_cycles`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`planning_baseline_id`) REFERENCES `planning_baselines`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`decided_by_member_id`) REFERENCES `members`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `ux_followup_period_revision` ON `followup_period_events` (`cycle_id`,`quarter_key`,`revision`);--> statement-breakpoint
CREATE INDEX `idx_followup_period_org_cycle` ON `followup_period_events` (`organization_id`,`cycle_id`,`quarter_key`);
--> statement-breakpoint
CREATE TRIGGER `trg_followup_period_valid` BEFORE INSERT ON `followup_period_events`
WHEN NEW.status NOT IN ('closed', 'reopened')
  OR NEW.quarter_key NOT GLOB '[0-9][0-9][0-9][0-9]-Q[1-4]'
  OR LENGTH(TRIM(NEW.rationale)) < 20
  OR NEW.revision != (SELECT COALESCE(MAX(revision), 0) + 1 FROM followup_period_events WHERE cycle_id = NEW.cycle_id AND quarter_key = NEW.quarter_key)
  OR NEW.prior_id IS NOT (SELECT id FROM followup_period_events WHERE cycle_id = NEW.cycle_id AND quarter_key = NEW.quarter_key ORDER BY revision DESC LIMIT 1)
  OR NOT EXISTS (SELECT 1 FROM strategy_cycles c JOIN members m ON m.id = NEW.decided_by_member_id
    WHERE c.id = NEW.cycle_id AND c.organization_id = NEW.organization_id
      AND m.organization_id = NEW.organization_id AND m.auth_user_id = NEW.decided_by_user_id
      AND m.status = 'active' AND m.is_director = 1 AND m.is_leader = 1
      AND m.role IN ('owner', 'admin', 'leader'))
  OR (NEW.status = 'closed' AND (
    (SELECT status FROM followup_period_events WHERE cycle_id = NEW.cycle_id AND quarter_key = NEW.quarter_key ORDER BY revision DESC LIMIT 1) IS 'closed'
    OR NEW.planning_baseline_id IS NULL OR NEW.snapshot_sha256 = ''
    OR NEW.snapshot_json = '{}' OR NEW.source_followups_json = '[]'
    OR NOT EXISTS (SELECT 1 FROM planning_baselines b WHERE b.id = NEW.planning_baseline_id
      AND b.organization_id = NEW.organization_id AND b.cycle_id = NEW.cycle_id)))
  OR (NEW.status = 'reopened' AND (
    (SELECT status FROM followup_period_events WHERE cycle_id = NEW.cycle_id AND quarter_key = NEW.quarter_key ORDER BY revision DESC LIMIT 1) IS NOT 'closed'
    OR NEW.planning_baseline_id IS NOT NULL OR NEW.snapshot_json != '{}'
    OR NEW.source_followups_json != '[]' OR NEW.snapshot_sha256 != ''))
BEGIN SELECT RAISE(ABORT, 'followup_period_event_invalid'); END;
--> statement-breakpoint
CREATE TRIGGER `trg_followup_period_no_update` BEFORE UPDATE ON `followup_period_events`
BEGIN SELECT RAISE(ABORT, 'followup_period_event_immutable'); END;
--> statement-breakpoint
CREATE TRIGGER `trg_followup_period_no_delete` BEFORE DELETE ON `followup_period_events`
BEGIN SELECT RAISE(ABORT, 'followup_period_event_immutable'); END;
--> statement-breakpoint
CREATE TRIGGER `trg_followup_locked` BEFORE INSERT ON `quarterly_followups`
WHEN (SELECT status FROM followup_period_events WHERE cycle_id = NEW.cycle_id AND quarter_key = NEW.quarter_key
  ORDER BY revision DESC LIMIT 1) IS 'closed'
BEGIN SELECT RAISE(ABORT, 'followup_period_closed'); END;
--> statement-breakpoint
CREATE TRIGGER `trg_followup_no_update` BEFORE UPDATE ON `quarterly_followups`
BEGIN SELECT RAISE(ABORT, 'quarterly_followup_immutable'); END;
--> statement-breakpoint
CREATE TRIGGER `trg_followup_no_delete` BEFORE DELETE ON `quarterly_followups`
BEGIN SELECT RAISE(ABORT, 'quarterly_followup_immutable'); END;
