CREATE TABLE `model_usage` (
	`id` text PRIMARY KEY NOT NULL,
	`workspace_id` text NOT NULL,
	`run_id` text,
	`conversation_id` text NOT NULL,
	`provider` text NOT NULL,
	`model` text NOT NULL,
	`input_tokens` integer NOT NULL,
	`output_tokens` integer NOT NULL,
	`cache_read_tokens` integer NOT NULL,
	`cache_write_tokens` integer NOT NULL,
	`cost` real NOT NULL,
	`called_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `model_usage_run` ON `model_usage` (`run_id`);--> statement-breakpoint
CREATE INDEX `model_usage_workspace_called` ON `model_usage` (`workspace_id`,`called_at`);