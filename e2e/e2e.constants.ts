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
  { link: "Agents", file: "agents" },
  { link: "Skills", file: "skills" },
  { link: "Settings", file: "settings" },
] as const;

export const SCREENSHOT_THEMES = ["dark", "light"] as const;

/** Phone screenshots go by URL: the side rail is a menu at that width. */
export const PHONE_SCREENSHOT_SECTIONS = [
  { file: "home", path: (workspaceId: string): string => `/w/${workspaceId}` },
  { file: "inbox", path: (workspaceId: string): string => `/w/${workspaceId}/inbox` },
] as const;

export const SETTINGS_SCREENSHOT_SECTIONS = [
  { link: "General", file: "settings-general" },
  { link: "Models", file: "settings-models" },
  { link: "Machines", file: "settings-machines" },
  { link: "Connectors", file: "settings-connections" },
  { link: "Environments", file: "settings-environments" },
  { link: "Packages", file: "settings-packages" },
  { link: "Approvals", file: "settings-approvals" },
  { link: "Notifications", file: "settings-notifications" },
  { link: "Passkeys", file: "settings-passkeys" },
] as const;

export const GITHUB_STUB_PORT = 4501;

export const GITHUB_STUB_COMMENT_ROUTE = "POST /repos/ada/app/issues/7/comments";

export const SLACK_STUB_PORT = 4502;

export const CALENDAR_STUB_PORT = 4503;

export const CALENDAR_EVENT_STARTS_IN_MILLISECONDS = 10 * 60_000;

export const CALENDAR_EVENT_LASTS_MILLISECONDS = 30 * 60_000;

export const MAIL_STUB_IMAP_PORT = 4504;

export const MAIL_STUB_SMTP_PORT = 4505;

/** The one message the mail stub's INBOX receives. */
export const MAIL_STUB_INCOMING = [
  "From: Bob Smith <bob@acme.test>",
  "To: Ada <ada@example.test>",
  "Subject: Can we move Thursday's review?",
  "Message-ID: <review-1@acme.test>",
  "Date: Sun, 25 Oct 2026 08:00:00 +0000",
  "Content-Type: text/plain; charset=utf-8",
  "",
  "Hi Ada, could we do Friday at ten instead?",
  "",
].join("\r\n");

/** D78: Chromium's fake microphone (a tone) and no permission prompt, so the composer's voice input runs for real. */
export const FAKE_MICROPHONE = ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"];
