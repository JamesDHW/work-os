export const WORK_OS_EXTENSION_NAME = "work-os";
export const DEFAULT_EXEC_TIMEOUT_SECONDS = 1800;
export const FILE_OPERATION_TIMEOUT_SECONDS = 120;
export const ACTIVITY_REPORT_INTERVAL_MILLISECONDS = 400;
export const EXIT_NOT_FOUND = 3;
export const EXIT_IS_DIRECTORY = 4;
export const EXIT_NOT_DIRECTORY = 5;
export const LM_STUDIO_NAME = "LM Studio";
export const LOCAL_MODEL_CONTEXT_WINDOW = 32_768;
export const LOCAL_MODEL_MAX_TOKENS = 8192;
export const SCRIPTED_PROVIDER_ID = "scripted";
export const SCRIPTED_MODEL_ID = "scripted";
export const SCRIPT_MISSING_TEXT = "The scripted model has no script for this message.";
export const SCRIPT_FINISHED_TEXT = "The scripted model has nothing more to say.";
export const HOME_EXTENSION_NAME = "work-os-home";
/**
 * In a scripted tool call's string arguments, `{{lastToolResult:<regex>}}` becomes the regex's first group in the
 * conversation's last tool result, so a script can pass on an id the app generated (e2e only).
 */
export const SCRIPT_PLACEHOLDER_PATTERN = /\{\{lastToolResult:(.+?)\}\}/gu;
