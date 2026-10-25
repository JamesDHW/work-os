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
