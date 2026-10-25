export const CALENDAR_CONNECTION_KIND = "calendar";
export const CALENDAR_SOURCE_ID = "calendar";
export const POLL_INTERVAL_SECONDS = 600;
export const EVENT_STARTING_KIND = "calendar.eventStarting";
export const EVENT_ADDED_KIND = "calendar.eventAdded";
/** An event is "starting" this long before it begins; polls every ten minutes catch each one once. */
export const STARTING_SOON_MINUTES = 15;
/** How far ahead the poller looks for new events and keeps the agenda. */
export const LOOKAHEAD_HOURS = 48;
export const LOOKBEHIND_HOURS = 12;
/** Recurring events are expanded at most this many times per poll. */
export const MAXIMUM_OCCURRENCES = 3000;
export const KNOWN_EVENT_LIMIT = 2000;
export const MINUTE_MILLISECONDS = 60_000;
export const HOUR_MILLISECONDS = 3_600_000;
export const READ_MAXIMUM_DAYS = 31;
/** A calendar line: an optional label and a pipe, then the private ICS address. */
export const CALENDAR_LINE_PATTERN = /^(?:(?<label>[^|]+)\|)?\s*(?<url>(?:https?|webcal):\/\/\S+)\s*$/u;
export const DAY_MILLISECONDS = 86_400_000;
