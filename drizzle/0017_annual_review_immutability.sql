CREATE TRIGGER `trg_annual_review_no_update` BEFORE UPDATE ON `annual_reviews`
BEGIN SELECT RAISE(ABORT, 'annual_review_immutable'); END;
--> statement-breakpoint
CREATE TRIGGER `trg_annual_review_no_delete` BEFORE DELETE ON `annual_reviews`
BEGIN SELECT RAISE(ABORT, 'annual_review_immutable'); END;
--> statement-breakpoint
CREATE TRIGGER `trg_annual_observation_no_update` BEFORE UPDATE ON `annual_review_observations`
BEGIN SELECT RAISE(ABORT, 'annual_observation_immutable'); END;
--> statement-breakpoint
CREATE TRIGGER `trg_annual_observation_no_delete` BEFORE DELETE ON `annual_review_observations`
BEGIN SELECT RAISE(ABORT, 'annual_observation_immutable'); END;
