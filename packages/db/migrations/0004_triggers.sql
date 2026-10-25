CREATE TABLE `signals` (
	`id` text PRIMARY KEY NOT NULL,
	`workspace_id` text NOT NULL,
	`source` text NOT NULL,
	`kind` text NOT NULL,
	`external_id` text NOT NULL,
	`title` text NOT NULL,
	`url` text,
	`project_id` text,
	`payload` text NOT NULL,
	`occurred_at` text NOT NULL,
	`seen_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `signals_source_external` ON `signals` (`workspace_id`,`source`,`external_id`);--> statement-breakpoint
CREATE INDEX `signals_workspace_seen` ON `signals` (`workspace_id`,`seen_at`);--> statement-breakpoint
CREATE TABLE `trigger_firings` (
	`id` text PRIMARY KEY NOT NULL,
	`trigger_id` text NOT NULL,
	`signal_id` text,
	`run_id` text,
	`inbox_item_id` text,
	`outcome` text NOT NULL,
	`message` text,
	`fired_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `trigger_firings_trigger` ON `trigger_firings` (`trigger_id`,`fired_at`);--> statement-breakpoint
CREATE TABLE `triggers` (
	`id` text PRIMARY KEY NOT NULL,
	`workspace_id` text NOT NULL,
	`name` text NOT NULL,
	`kind` text NOT NULL,
	`standard_id` text NOT NULL,
	`project_id` text NOT NULL,
	`autonomy` text NOT NULL,
	`prompt_template` text NOT NULL,
	`when` text NOT NULL,
	`is_enabled` integer NOT NULL,
	`created_by` text NOT NULL,
	`created_at` text NOT NULL,
	`last_fired_at` text
);
--> statement-breakpoint
CREATE INDEX `triggers_workspace` ON `triggers` (`workspace_id`);