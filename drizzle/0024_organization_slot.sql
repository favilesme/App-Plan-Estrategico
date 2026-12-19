-- The Site UI creates one primary organization. Claiming this slot inside
-- the same D1 batch prevents concurrent requests from creating two.
CREATE TABLE `site_organization_slot` (
  `slot` integer PRIMARY KEY NOT NULL CONSTRAINT `ck_site_organization_slot` CHECK (`slot` = 1),
  `organization_id` text NOT NULL,
  FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `site_organization_slot` (`slot`, `organization_id`)
  SELECT 1, `id` FROM `organizations` ORDER BY `created_at`, `id` LIMIT 1;
