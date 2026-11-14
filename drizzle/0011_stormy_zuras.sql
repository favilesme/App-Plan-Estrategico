CREATE TABLE `annual_reviews` (
	`id` text PRIMARY KEY NOT NULL,
	`cycle_id` text NOT NULL,
	`period_start` text NOT NULL,
	`period_end` text NOT NULL,
	`revision` integer NOT NULL,
	`prior_id` text,
	`status` text DEFAULT 'draft' NOT NULL,
	`summary` text DEFAULT '' NOT NULL,
	`context_changes` text DEFAULT '' NOT NULL,
	`proposed_decision` text DEFAULT '' NOT NULL,
	`measures` text DEFAULT '' NOT NULL,
	`evidence_json` text DEFAULT '[]' NOT NULL,
	`source_followups_json` text DEFAULT '[]' NOT NULL,
	`provenance` text NOT NULL,
	`correction_reason` text DEFAULT '' NOT NULL,
	`actor_user_id` text NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`cycle_id`) REFERENCES `strategy_cycles`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `ux_annual_revision` ON `annual_reviews` (`cycle_id`,`period_start`,`revision`);--> statement-breakpoint
CREATE INDEX `idx_annual_cycle_period` ON `annual_reviews` (`cycle_id`,`period_start`);--> statement-breakpoint
CREATE TABLE `quarterly_followups` (
	`id` text PRIMARY KEY NOT NULL,
	`cycle_id` text NOT NULL,
	`plan_id` text NOT NULL,
	`quarter_key` text NOT NULL,
	`revision` integer NOT NULL,
	`prior_id` text,
	`plan_version` integer NOT NULL,
	`plan_snapshot_json` text NOT NULL,
	`kpi_id` text,
	`kpi_version` integer,
	`kpi_rule_json` text DEFAULT '{}' NOT NULL,
	`measurement` text DEFAULT '' NOT NULL,
	`measured_denominator` text DEFAULT '' NOT NULL,
	`progress_note` text DEFAULT '' NOT NULL,
	`milestone_checks_json` text DEFAULT '[]' NOT NULL,
	`deviations` text DEFAULT '' NOT NULL,
	`blockers` text DEFAULT '' NOT NULL,
	`external_changes` text DEFAULT '' NOT NULL,
	`proposed_decision` text DEFAULT '' NOT NULL,
	`corrective_action` text DEFAULT '' NOT NULL,
	`corrective_objective` text DEFAULT '' NOT NULL,
	`evidence_json` text DEFAULT '[]' NOT NULL,
	`provenance` text NOT NULL,
	`correction_reason` text DEFAULT '' NOT NULL,
	`actor_user_id` text NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`cycle_id`) REFERENCES `strategy_cycles`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`plan_id`) REFERENCES `execution_plans`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`kpi_id`) REFERENCES `kpi_specs`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `ux_followup_revision` ON `quarterly_followups` (`cycle_id`,`plan_id`,`quarter_key`,`revision`);--> statement-breakpoint
CREATE INDEX `idx_followup_cycle_quarter` ON `quarterly_followups` (`cycle_id`,`quarter_key`);