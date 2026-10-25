import { z } from "zod";

export const AuthTestSchema = z.object({ user_id: z.string(), user: z.string().default(""), team: z.string().default(""), url: z.string().default("https://slack.com/") });

export const ConversationsSchema = z.object({
  channels: z.array(z.object({ id: z.string(), name: z.string().optional(), is_im: z.boolean().default(false), user: z.string().optional() })).default([]),
});

const MessageSchema = z.object({
  ts: z.string(),
  user: z.string().optional(),
  bot_id: z.string().optional(),
  text: z.string().default(""),
  thread_ts: z.string().optional(),
  subtype: z.string().optional(),
});

export type SlackMessage = z.infer<typeof MessageSchema>;

export const MessagesSchema = z.object({ messages: z.array(MessageSchema).default([]) });

export const UserInfoSchema = z.object({ user: z.object({ name: z.string(), real_name: z.string().optional(), profile: z.object({ display_name: z.string().optional() }).optional() }) });

export const PostedMessageSchema = z.object({ channel: z.string(), ts: z.string() });

/** What the poller keeps between polls. */
export const SlackPollStateSchema = z.object({
  me: z.object({ userId: z.string(), teamUrl: z.string() }).optional(),
  /** The newest message timestamp read per channel; channels start at the first poll, not their history. */
  cursors: z.record(z.string(), z.string()).default({}),
  threads: z.array(z.object({ channel: z.string(), threadTs: z.string(), latestTs: z.string() })).default([]),
  userNames: z.record(z.string(), z.string()).default({}),
});

export type SlackPollState = z.infer<typeof SlackPollStateSchema>;
export type TrackedThread = SlackPollState["threads"][number];
