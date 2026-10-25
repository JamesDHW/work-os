PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_observations` (
	`id` text PRIMARY KEY NOT NULL,
	`workspace_id` text NOT NULL,
	`run_id` text,
	`standard_id` text,
	`kind` text NOT NULL,
	`detail` text NOT NULL,
	`source` text DEFAULT '{"kind":"unknown"}' NOT NULL,
	`quote` text,
	`created_at` text NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_observations`("id", "workspace_id", "run_id", "standard_id", "kind", "detail", "source", "quote", "created_at") SELECT "id", "workspace_id", "run_id", (SELECT `runs`.`standard_id` FROM `runs` WHERE `runs`.`id` = `observations`.`run_id`), "kind", "detail", '{"kind":"unknown"}', NULL, "created_at" FROM `observations`;--> statement-breakpoint
DROP TABLE `observations`;--> statement-breakpoint
ALTER TABLE `__new_observations` RENAME TO `observations`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `observations_run_kind` ON `observations` (`run_id`,`kind`);--> statement-breakpoint
CREATE INDEX `observations_standard` ON `observations` (`workspace_id`,`standard_id`);