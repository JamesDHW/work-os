export const DEFAULT_SERVER_PORT = 4310;
export const DEFAULT_SERVER_HOST = "127.0.0.1";
export const DEFAULT_MODEL = "anthropic/claude-sonnet-5-5";
export const WORK_OS_FOLDER = ".work-os";
export const DEFAULT_PROFILE = "default";
export const DEV_PROFILE = "dev";
export const DEV_SERVER_PORT = 4311;
export const DEV_WEB_PORT = 5173;
export const PROFILE_NAME_PATTERN = /^[a-z0-9][a-z0-9-]{0,31}$/u;
export const SERVER_FOLDER = "server";
export const RUNNER_FOLDER = "runner";
export const APP_FOLDER = "app";
export const SIGN_IN_CODE_FILE = "sign-in-code.json";
/** The CLI's own session with the server, beside the profile's other files (mode 600). */
export const CLI_SESSION_FILE = "cli-session";
export const DEFAULT_SCHEDULER_TICK_SECONDS = 15;

/** The speech model's folder inside the server's data folder (D78). */
export const SPEECH_DIRECTORY = "models/speech";
