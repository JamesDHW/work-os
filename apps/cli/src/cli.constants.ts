export const MINIMUM_NODE_MAJOR = 24;

export const RUNNER_CREDENTIALS_FILE = "credentials.json";

export const EGRESS_GATEWAY_IMAGE = "work-os/egress-gateway:local";
/** The container the runner starts the gateway as (packages/sandbox). */
export const EGRESS_GATEWAY_CONTAINER = "work-os-egress-gateway";

export const LAUNCH_AGENT_PREFIX = "com.work-os";

export const SYSTEMD_UNIT_PREFIX = "work-os";

export const LEGACY_LAUNCH_AGENT_LABELS = ["dev.work-os.server", "dev.work-os.runner"] as const;

export const LEGACY_SYSTEMD_UNITS = ["work-os-server.service", "work-os-runner.service"] as const;

export const SERVICE_NAMES = ["server", "runner"] as const;

export const SERVICE_DESCRIPTIONS = { server: "work-os server", runner: "work-os runner" } as const;

export const ACTION_PAST_TENSE = { start: "Started", stop: "Stopped", restart: "Restarted" } as const;

export const COMMAND_TIMEOUT_MILLISECONDS = 10_000;

export const BUILD_TIMEOUT_MILLISECONDS = 600_000;

export const ENVIRONMENT_FILE_MODE = 0o600;

export const PROFILE_FOLDER_MODE = 0o700;

export const SERVER_READY_TIMEOUT_MILLISECONDS = 30_000;

export const SERVER_POLL_INTERVAL_MILLISECONDS = 250;

export const LOG_TAIL_LINES = 50;

export const SIGN_IN_CODE_LIFETIME_MINUTES = 10;

export const DEFAULT_REPOSITORY = "https://github.com/JamesDHW/work-os.git";

export const LM_STUDIO_DEFAULT_URL = "http://localhost:1234/v1";

export const DOCTOR_MARKS = { ok: "✓", warn: "!", fail: "✗" } as const;

/** The server's session cookie (packages/api), read from the sign-in response. */
export const SESSION_COOKIE_PREFIX = "work_os_session=";

export const RUN_LIST_LIMIT = 20;

export const PROMPT_PREVIEW_LENGTH = 60;

export const APPROVAL_DURATIONS = ["once", "run", "standard"] as const;

export const INBOX_ANSWER_HELP = "Answer with: reply <text…>, approve [once|run|standard], reject [reason…], accept, revise <comment…> or acknowledge.";

export const SERVER_ENVIRONMENT_HEADER = `# work-os server settings for one profile. The server loads this file when it starts.
# It can hold API keys, so it is created readable only by you (mode 600).
# Model providers and the default model are set in the app (Settings > Models), not here.
`;

export const RUNNER_ENVIRONMENT_HEADER = `# work-os runner settings for one profile. The runner loads this file when it starts.
`;

export const USAGE = `Usage: work-os <command> [--profile <name>]

Everyday
  dev [--driver docker|unsafeHost] [--no-runner]   Run the server, web app and runner for development, signed in
  setup [--role all|server|runner] [--expose tailscale|none] [--origin <url>] [--server <url> --code <code>]
                                                   Install this profile as login services and start them
  start | stop | restart [server|runner]           Control the profile's services
  status                                           What is installed, running and reachable
  logs [server|runner] [-f]                        Show a service's log
  doctor [--server <url>]                          Check Node, Docker, the gateway image, pairing, the server,
                                                   each connection, the packages' files and the speech model

Work (signs in on its own when run on the server's machine; --workspace <id> picks one)
  runs list                                        Recent runs with their status
  runs start <standard> <project> <prompt…>        Start a run; the project is its name or id
  runs stop <run id>                               Stop a run
  inbox list                                       Open inbox items
  inbox answer <item id> reply <text…> | approve [once|run|standard] | reject [reason…]
                         | accept | revise <comment…> | acknowledge
  triggers list                                    Triggers, whether they are on, and when they fire next
  triggers fire <trigger id>                       Fire a trigger now
  models fetch-speech                              Have the server fetch the speech model (about 80 MB, resumable)

Occasionally
  pair <server URL> <code>                         Pair this machine as a runner (code from Settings > Machines)
  sign-in-code                                     A one-time code to sign in when no passkey works
  update [--repo <url>] [--skip-build]             Pull the app, install dependencies, rebuild and restart
  reset [-y]                                       Stop the profile's services and delete its data
  uninstall [-y]                                   Remove the profile's services (data is kept)

Profiles live in ~/.work-os/<name>/. "default" is used unless --profile or WORK_OS_PROFILE says otherwise; dev uses "dev".`;

export const SPEECH_POLL_MILLISECONDS = 1_000;

export const BYTES_PER_MEGABYTE = 1_048_576;

/** The label the runner puts on every run container (packages/sandbox, D79). */
export const RUN_CONTAINER_LABEL = "work-os.run";
