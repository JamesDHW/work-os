export const SLACK_API_URL = "https://slack.com/api";
export const SLACK_CONNECTION_KIND = "slack";
export const SLACK_SOURCE_ID = "slack";
export const POLL_INTERVAL_SECONDS = 60;
/** Project setting naming the Slack channel (id or name) whose signals belong to the project. */
export const CHANNEL_SETTING = "slack.channel";
export const MENTIONED_KIND = "slack.mentioned";
export const DM_KIND = "slack.dm";
export const THREAD_REPLY_KIND = "slack.threadReply";
export const HISTORY_PAGE_SIZE = 100;
export const READ_DEFAULT_LIMIT = 20;
export const READ_MAXIMUM_LIMIT = 100;
/** Threads the user wrote in that the poller keeps reading replies of, newest first. */
export const TRACKED_THREAD_LIMIT = 20;
export const TEXT_LIMIT = 2000;
export const SUBJECT_LIMIT = 120;
export const CONVERSATION_TYPES = "public_channel,private_channel,mpim,im";
export const CHANNEL_PATTERN = /^[A-Z0-9]{2,}$/u;
