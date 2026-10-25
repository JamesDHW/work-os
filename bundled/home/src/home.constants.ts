export const MEMORY_FOLDER = "memory";

/** Memory note names: lowercase words joined by hyphens, optionally one folder deep, such as `people/james`. */
export const MEMORY_NAME_PATTERN = /^(?:[a-z0-9][a-z0-9-]*\/)?[a-z0-9][a-z0-9-]*$/u;

export const SEARCH_RESULT_LIMIT = 30;

export const RUN_LIST_LIMIT = 20;

export const OBSERVATION_LIST_LIMIT = 50;

export const FILTER_FIELDS = ["repository", "channel", "from", "subject", "labels", "isDirect", "mentionsMe"] as const;

export const FILTER_OPERATORS = ["equals", "contains", "matches"] as const;

export const ROUTING_FOLDER = "memory/routing";

/** One path segment: routing rules live directly in `memory/routing/`. */
export const ROUTING_NAME_PATTERN = /^[a-z0-9][a-z0-9-]*$/u;

export const SIGNAL_LIST_DEFAULT = 20;

export const SIGNAL_LIST_MAXIMUM = 100;

export const DAY_MILLISECONDS = 86_400_000;

/** A project note, `projects/<id>/notes/<topic>.md`; the topic is the first group. */
export const NOTE_PATH_PATTERN = /^projects\/[^/]+\/notes\/([a-z0-9][a-z0-9-]*)\.md$/u;
