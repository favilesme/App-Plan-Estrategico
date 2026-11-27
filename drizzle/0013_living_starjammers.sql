CREATE TABLE `planning_baselines` (
	`id` text PRIMARY KEY NOT NULL,
	`organization_id` text NOT NULL,
	`cycle_id` text NOT NULL,
	`version` integer NOT NULL,
	`prior_id` text,
	`snapshot_json` text NOT NULL,
	`snapshot_sha256` text NOT NULL,
	`manifest_json` text NOT NULL,
	`methodology_version` text NOT NULL,
	`approved_by_member_id` text NOT NULL,
	`approved_by_user_id` text NOT NULL,
	`rationale` text NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`cycle_id`) REFERENCES `strategy_cycles`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`approved_by_member_id`) REFERENCES `members`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `ux_planning_baselines_cycle_version` ON `planning_baselines` (`cycle_id`,`version`);--> statement-breakpoint
CREATE INDEX `idx_planning_baselines_org_cycle` ON `planning_baselines` (`organization_id`,`cycle_id`);
--> statement-breakpoint
CREATE TRIGGER `trg_planning_baseline_director` BEFORE INSERT ON `planning_baselines`
WHEN NEW.version < 1
  OR NEW.version != (SELECT COALESCE(MAX(version), 0) + 1 FROM planning_baselines WHERE cycle_id = NEW.cycle_id)
  OR NEW.prior_id IS NOT (SELECT id FROM planning_baselines WHERE cycle_id = NEW.cycle_id ORDER BY version DESC LIMIT 1)
  OR NOT EXISTS (
  SELECT 1 FROM strategy_cycles c JOIN members m ON m.id = NEW.approved_by_member_id
  WHERE c.id = NEW.cycle_id AND c.organization_id = NEW.organization_id
    AND m.organization_id = NEW.organization_id AND m.auth_user_id = NEW.approved_by_user_id
    AND m.status = 'active' AND m.is_director = 1 AND m.is_leader = 1
    AND m.role IN ('owner', 'admin', 'leader')
)
BEGIN SELECT RAISE(ABORT, 'planning_baseline_integrity_required'); END;
--> statement-breakpoint
CREATE TRIGGER `trg_planning_baseline_no_update` BEFORE UPDATE ON `planning_baselines`
BEGIN SELECT RAISE(ABORT, 'planning_baseline_immutable'); END;
--> statement-breakpoint
CREATE TRIGGER `trg_planning_baseline_no_delete` BEFORE DELETE ON `planning_baselines`
BEGIN SELECT RAISE(ABORT, 'planning_baseline_immutable'); END;
