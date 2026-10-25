export const PROJECT_TABLE_COLUMNS = [
  { id: "name", label: "Project" },
  { id: "machine", label: "Machine" },
  { id: "path", label: "Folder" },
  { id: "environment", label: "Environment" },
  { id: "runs", label: "Runs" },
  { id: "lastRun", label: "Last run" },
] as const;

export const RECENT_RUNS_SHOWN = 10;
export const GITHUB_REPOSITORY_SETTING = "github.repository";
export const SLACK_CHANNEL_SETTING = "slack.channel";
/** The connection picker's value for "use the workspace's first connection of this kind". */
export const WORKSPACE_DEFAULT_CONNECTION = "";

/** The project page's configuration (D74): a form, or PROJECT.md itself. */
export const PROJECT_TABS = [
  { id: "form", label: "Configuration" },
  { id: "file", label: "PROJECT.md" },
] as const;

export type ProjectTab = (typeof PROJECT_TABS)[number]["id"];
