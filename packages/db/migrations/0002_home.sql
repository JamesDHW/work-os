CREATE TABLE `home_conversations` (
	`workspace_id` text PRIMARY KEY NOT NULL,
	`conversation_id` text NOT NULL,
	`last_user_id` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_capability_calls` (
	`id` text PRIMARY KEY NOT NULL,
	`workspace_id` text NOT NULL,
	`run_id` text,
	`capability_id` text NOT NULL,
	`target` text NOT NULL,
	`arguments` text NOT NULL,
	`status` text NOT NULL,
	`result` text,
	`created_at` text NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_capability_calls`("id", "workspace_id", "run_id", "capability_id", "target", "arguments", "status", "result", "created_at") SELECT "id", "workspace_id", "run_id", "capability_id", "target", "arguments", "status", "result", "created_at" FROM `capability_calls`;--> statement-breakpoint
DROP TABLE `capability_calls`;--> statement-breakpoint
ALTER TABLE `__new_capability_calls` RENAME TO `capability_calls`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `capability_calls_run` ON `capability_calls` (`run_id`);