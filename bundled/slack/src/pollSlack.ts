import { CapabilityError } from "@work-os/sdk/CapabilityError";
import type { SignalDraft, TriggerSourcePoll, TriggerSourcePollResult } from "@work-os/sdk/defineTriggerSource";
import type { HttpClient } from "@work-os/sdk/HostServices";

import { callSlack } from "./callSlack.ts";
import { CHANNEL_SETTING, CONVERSATION_TYPES, DM_KIND, HISTORY_PAGE_SIZE, MENTIONED_KIND, SUBJECT_LIMIT, TEXT_LIMIT, THREAD_REPLY_KIND, TRACKED_THREAD_LIMIT } from "./slack.constants.ts";
import { AuthTestSchema, ConversationsSchema, MessagesSchema, SlackPollStateSchema, UserInfoSchema, type SlackMessage, type SlackPollState, type TrackedThread } from "./slackApi.schema.ts";
import { readingToken, slackCredential } from "./slackCredential.ts";
import { isNewerTs, newestTs, slackTsToIso, toSlackTs } from "./slackTime.ts";

type Channel = { readonly id: string; readonly name: string; readonly isIm: boolean };
type Me = NonNullable<SlackPollState["me"]>;
type Seen = { readonly channel: Channel; readonly message: SlackMessage; readonly kind: string };
type Reader = { readonly http: HttpClient; readonly token: string; readonly me: Me; readonly nowTs: string };

// Mentions of the user, direct messages, and replies in threads the user wrote in, from every conversation the token
// can read. A channel starts at the first poll, so connecting Slack does not replay its history.
export const pollSlack = async (poll: TriggerSourcePoll): Promise<TriggerSourcePollResult | CapabilityError> => {
  const credential = await slackCredential(poll.secret).readCredential();
  if (credential instanceof CapabilityError) return credential;
  const token = readingToken(credential);
  const state = readState(poll);
  const me = await knownMe(poll.http, token, state);
  if (me instanceof CapabilityError) return me;

  const channels = await listChannels(poll.http, token);
  if (channels instanceof CapabilityError) return channels;
  const reader = { http: poll.http, token, me, nowTs: toSlackTs(poll.now) };
  const [channelReads, threadReads] = await Promise.all([
    Promise.all(channels.map((channel) => readChannel(reader, state, channel))),
    Promise.all(state.threads.map((thread) => readThread(reader, channels, thread))),
  ]);
  const failure = [...channelReads, ...threadReads].find((read) => read instanceof CapabilityError);
  if (failure !== undefined) return failure;

  const reads = [...channelReads, ...threadReads].filter((read): read is ConversationRead => !(read instanceof CapabilityError));
  const seen = uniqueByMessage(reads.flatMap((read) => read.seen));
  const userNames = { ...state.userNames, ...(await readUserNames(reader, state.userNames, seen)) };
  const signals = seen.map((entry) => toSignal(entry, me, userNames, poll));
  const nextState = {
    me,
    cursors: { ...state.cursors, ...Object.fromEntries(reads.flatMap((read) => read.cursor)) },
    threads: mergeThreads(reads.flatMap((read) => read.threads)),
    userNames,
  };
  return { signals, state: nextState };
};

const readState = (poll: TriggerSourcePoll): SlackPollState => {
  const parsed = SlackPollStateSchema.safeParse(poll.state);
  return parsed.success ? parsed.data : SlackPollStateSchema.parse({});
};

const knownMe = async (http: HttpClient, token: string, state: SlackPollState): Promise<Me | CapabilityError> => {
  if (state.me !== undefined) return state.me;

  return readMe(http, token);
};

const readMe = async (http: HttpClient, token: string): Promise<Me | CapabilityError> => {
  const body = await callSlack(http, token, "auth.test", {});
  if (body instanceof CapabilityError) return body;

  const auth = AuthTestSchema.safeParse(body);
  if (!auth.success) return new CapabilityError("Slack's auth.test answer had no user id.");
  return { userId: auth.data.user_id, teamUrl: auth.data.url };
};

const listChannels = async (http: HttpClient, token: string): Promise<readonly Channel[] | CapabilityError> => {
  const body = await callSlack(http, token, "users.conversations", { types: CONVERSATION_TYPES, exclude_archived: "true", limit: 200 });
  if (body instanceof CapabilityError) return body;

  const parsed = ConversationsSchema.safeParse(body);
  if (!parsed.success) return new CapabilityError("Slack's users.conversations answer did not parse.");
  return parsed.data.channels.map((channel) => ({ id: channel.id, name: channel.name ?? (channel.is_im ? "direct message" : channel.id), isIm: channel.is_im }));
};

type ConversationRead = {
  readonly seen: readonly Seen[];
  readonly cursor: readonly (readonly [string, string])[];
  readonly threads: readonly TrackedThread[];
};

const isFromMe = (message: SlackMessage, me: Me): boolean => message.user === me.userId;

/** Ordinary messages, thread broadcasts and file shares; joins, topic changes and bot posts are not signals. */
const isPersonMessage = (message: SlackMessage): boolean => message.user !== undefined && (message.subtype === undefined || message.subtype === "thread_broadcast" || message.subtype === "file_share");

const readChannel = async (reader: Reader, state: SlackPollState, channel: Channel): Promise<ConversationRead | CapabilityError> => {
  const cursor = state.cursors[channel.id];
  if (cursor === undefined) return { seen: [], cursor: [[channel.id, reader.nowTs]], threads: [] };

  const body = await callSlack(reader.http, reader.token, "conversations.history", { channel: channel.id, oldest: cursor, limit: HISTORY_PAGE_SIZE });
  if (body instanceof CapabilityError) return body;
  const messages = (MessagesSchema.safeParse(body).data?.messages ?? []).filter((message) => isPersonMessage(message) && isNewerTs(message.ts, cursor));

  const threads = messages.filter((message) => isFromMe(message, reader.me)).map((message) => ({ channel: channel.id, threadTs: message.thread_ts ?? message.ts, latestTs: message.ts }));
  const seen = messages.filter((message) => !isFromMe(message, reader.me)).flatMap((message) => classify(channel, message, reader.me, null));
  return { seen, cursor: [[channel.id, newestTs(messages.map((message) => message.ts), cursor)]], threads };
};

const readThread = async (reader: Reader, channels: readonly Channel[], thread: TrackedThread): Promise<ConversationRead | CapabilityError> => {
  const channel = channels.find((candidate) => candidate.id === thread.channel);
  if (channel === undefined) return { seen: [], cursor: [], threads: [] };

  const body = await callSlack(reader.http, reader.token, "conversations.replies", { channel: thread.channel, ts: thread.threadTs, oldest: thread.latestTs, limit: HISTORY_PAGE_SIZE });
  if (body instanceof CapabilityError) return body;
  const replies = (MessagesSchema.safeParse(body).data?.messages ?? []).filter((message) => isPersonMessage(message) && isNewerTs(message.ts, thread.latestTs));

  const seen = replies.filter((message) => !isFromMe(message, reader.me)).flatMap((message) => classify(channel, message, reader.me, THREAD_REPLY_KIND));
  return { seen, cursor: [], threads: [{ ...thread, latestTs: newestTs(replies.map((message) => message.ts), thread.latestTs) }] };
};

const classify = (channel: Channel, message: SlackMessage, me: Me, fallbackKind: string | null): readonly Seen[] => {
  if (message.text.includes(`<@${me.userId}>`)) return [{ channel, message, kind: MENTIONED_KIND }];
  if (channel.isIm) return [{ channel, message, kind: DM_KIND }];

  return fallbackKind === null ? [] : [{ channel, message, kind: fallbackKind }];
};

const uniqueByMessage = (seen: readonly Seen[]): readonly Seen[] => [...new Map(seen.map((entry) => [`${entry.channel.id}:${entry.message.ts}`, entry])).values()];

const mergeThreads = (threads: readonly TrackedThread[]): readonly TrackedThread[] => {
  const byThread = Map.groupBy(threads, (thread) => `${thread.channel}:${thread.threadTs}`);
  const merged = [...byThread.values()].flatMap((group) => {
    const [first] = group;
    return first === undefined ? [] : [{ ...first, latestTs: newestTs(group.map((thread) => thread.latestTs), first.latestTs) }];
  });
  return merged.toSorted((left, right) => Number(right.latestTs) - Number(left.latestTs)).slice(0, TRACKED_THREAD_LIMIT);
};

const readUserNames = async (reader: Reader, known: Readonly<Record<string, string>>, seen: readonly Seen[]): Promise<Readonly<Record<string, string>>> => {
  const unknown = [...new Set(seen.flatMap((entry) => (entry.message.user === undefined ? [] : [entry.message.user])))].filter((userId) => known[userId] === undefined);
  const names = await Promise.all(
    unknown.map(async (userId) => {
      const body = await callSlack(reader.http, reader.token, "users.info", { user: userId });
      if (body instanceof CapabilityError) return [];
      const info = UserInfoSchema.safeParse(body).data;
      return info === undefined ? [] : [[userId, displayName(info.user)] as const];
    }),
  );
  return Object.fromEntries(names.flat());
};

const isBlank = (text: string | undefined): text is undefined | "" => text === undefined || text.length === 0;

const nonEmpty = (text: string | undefined): readonly string[] => (isBlank(text) ? [] : [text]);

const displayName = (user: NonNullable<ReturnType<typeof UserInfoSchema.safeParse>["data"]>["user"]): string =>
  [...nonEmpty(user.profile?.display_name), ...nonEmpty(user.real_name), user.name][0] ?? user.name;

const isThreadReply = (message: SlackMessage): boolean => message.thread_ts !== undefined && message.thread_ts !== message.ts;

const firstLine = (text: string): string => (text.split("\n")[0] ?? "").slice(0, SUBJECT_LIMIT);

const permalink = (me: Me, channel: Channel, message: SlackMessage): string => {
  const base = `${me.teamUrl.replace(/\/?$/u, "/")}archives/${channel.id}/p${message.ts.replace(".", "")}`;
  return isThreadReply(message) ? `${base}?thread_ts=${message.thread_ts ?? ""}&cid=${channel.id}` : base;
};

const describe = (kind: string, author: string, channel: Channel, subject: string): string => {
  switch (kind) {
    case DM_KIND:
      return `${author} sent you a message: ${subject}`;
    case MENTIONED_KIND:
      return `${author} mentioned you in #${channel.name}: ${subject}`;
    default:
      return `${author} replied in a thread in #${channel.name}: ${subject}`;
  }
};

const projectFor = (poll: TriggerSourcePoll, channel: Channel): string | null => {
  const wanted = [channel.id, channel.name, `#${channel.name}`];
  return poll.projects.find((project) => wanted.includes(project.settings[CHANNEL_SETTING] ?? ""))?.id ?? null;
};

const toSignal = (entry: Seen, me: Me, userNames: Readonly<Record<string, string>>, poll: TriggerSourcePoll): SignalDraft => {
  const { channel, message, kind } = entry;
  const author = message.user === undefined ? "Someone" : (userNames[message.user] ?? message.user);
  const subject = firstLine(message.text);
  const url = permalink(me, channel, message);
  return {
    kind,
    externalId: `${channel.id}:${message.ts}`,
    title: describe(kind, author, channel, subject),
    url,
    projectId: projectFor(poll, channel),
    payload: {
      channel: channel.id,
      channelName: channel.name,
      ts: message.ts,
      threadTs: message.thread_ts ?? message.ts,
      author: message.user ?? "",
      from: author,
      subject,
      text: message.text.slice(0, TEXT_LIMIT),
      isDirect: channel.isIm,
      mentionsMe: kind === MENTIONED_KIND,
      permalink: url,
    },
    occurredAt: slackTsToIso(message.ts),
  };
};
