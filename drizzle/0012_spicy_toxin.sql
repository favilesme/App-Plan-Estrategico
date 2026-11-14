CREATE TABLE `annual_review_observations` (
	`id` text PRIMARY KEY NOT NULL,
	`cycle_id` text NOT NULL,
	`review_id` text NOT NULL,
	`actor_user_id` text NOT NULL,
	`actor_role` text NOT NULL,
	`observation` text NOT NULL,
	`evidence_json` text DEFAULT '[]' NOT NULL,
	`provenance` text NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`cycle_id`) REFERENCES `strategy_cycles`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`review_id`) REFERENCES `annual_reviews`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `idx_annual_observations_review` ON `annual_review_observations` (`review_id`,`created_at`);