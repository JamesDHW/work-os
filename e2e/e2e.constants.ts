export const E2E_PORT = 4399;

export const E2E_SETUP_CODE = "E2E-SETUP-CODE";

export const E2E_SERVER_URL = `http://localhost:${E2E_PORT}`;

export const RUN_TIMEOUT_MS = 60_000;

export const SCREENSHOT_SECTIONS = [
  { link: "Home", file: "home" },
  { link: "Inbox", file: "inbox" },
  { link: "Runs", file: "runs" },
  { link: "Standards", file: "standards" },
  { link: "Projects", file: "projects" },
  { link: "Triggers", file: "triggers" },
  { link: "Settings", file: "settings" },
] as const;

export const SETTINGS_SCREENSHOT_SECTIONS = [
  { link: "Models", file: "settings-models" },
  { link: "Machines", file: "settings-machines" },
] as const;

export const GITHUB_STUB_PORT = 4501;

export const GITHUB_STUB_COMMENT_ROUTE = "POST /repos/ada/app/issues/7/comments";

export const SLACK_STUB_PORT = 4502;

export const CALENDAR_STUB_PORT = 4503;

export const CALENDAR_EVENT_STARTS_IN_MILLISECONDS = 10 * 60_000;

export const CALENDAR_EVENT_LASTS_MILLISECONDS = 30 * 60_000;
