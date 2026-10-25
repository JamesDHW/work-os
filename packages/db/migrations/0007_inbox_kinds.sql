-- D72: the inbox holds questions and approvals only. FYI items become signals on Home, withdrawn items are closed,
-- and open items of runs that already finished close with their run. Every statement only touches rows still in the old shape.
INSERT OR IGNORE INTO `signals` (`id`, `workspace_id`, `source`, `kind`, `external_id`, `title`, `url`, `project_id`, `payload`, `occurred_at`, `seen_at`)
SELECT 'fyi-' || `inbox_items`.`id`, `inbox_items`.`workspace_id`, 'workos',
  CASE json_extract(`inbox_items`.`origin`, '$.kind') WHEN 'triggerObserved' THEN 'workos.triggerObserved' ELSE 'workos.note' END,
  `inbox_items`.`id`, `inbox_items`.`title`, json_extract(`inbox_items`.`payload`, '$.url'),
  (SELECT `triggers`.`project_id` FROM `triggers` WHERE `triggers`.`id` = json_extract(`inbox_items`.`origin`, '$.triggerId')),
  json_object('text', json_extract(`inbox_items`.`payload`, '$.text')), `inbox_items`.`created_at`, `inbox_items`.`created_at`
FROM `inbox_items` WHERE json_extract(`inbox_items`.`payload`, '$.kind') = 'fyi';
--> statement-breakpoint
UPDATE `trigger_firings` SET `inbox_item_id` = NULL
WHERE `inbox_item_id` IN (SELECT `id` FROM `inbox_items` WHERE json_extract(`payload`, '$.kind') = 'fyi');
--> statement-breakpoint
DELETE FROM `inbox_items` WHERE json_extract(`payload`, '$.kind') = 'fyi';
--> statement-breakpoint
UPDATE `inbox_items` SET `status` = 'closed', `state` = json_object('status', 'closed', 'reason', 'runStopped', 'closedAt', `created_at`)
WHERE `status` = 'withdrawn';
--> statement-breakpoint
UPDATE `inbox_items` SET `status` = 'closed', `state` = json_object(
    'status', 'closed',
    'reason', CASE (SELECT `runs`.`status` FROM `runs` WHERE `runs`.`id` = `inbox_items`.`run_id`) WHEN 'failed' THEN 'runFailed' ELSE 'runStopped' END,
    'closedAt', (SELECT `runs`.`updated_at` FROM `runs` WHERE `runs`.`id` = `inbox_items`.`run_id`))
WHERE `status` = 'open' AND `run_id` IN (SELECT `id` FROM `runs` WHERE `status` IN ('completed', 'failed', 'stopped'));
