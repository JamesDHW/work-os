export const EMAIL_CONNECTION_KIND = "email";
export const EMAIL_SOURCE_ID = "email";
export const RECEIVED_KIND = "email.received";
export const POLL_INTERVAL_SECONDS = 120;
export const INBOX = "INBOX";
/** The fallback when the server marks no folder as \Drafts. */
export const DRAFTS_FALLBACK = "Drafts";
export const ARCHIVE_FALLBACK = "Archive";
/** How much of each new message the poller reads: headers and the start of the text, never whole attachments. */
export const POLL_FETCH_BYTES = 16_384;
export const READ_FETCH_BYTES = 262_144;
export const SIGNAL_TEXT_LIMIT = 2048;
/** New messages reported per poll; more wait for the next one. */
export const POLL_MESSAGE_LIMIT = 50;
export const IMAP_TLS_PORT = 993;
export const SMTP_TLS_PORT = 465;
export const CONNECTION_TIMEOUT_MILLISECONDS = 20_000;
export const UID_PATTERN = /^\d+$/u;
