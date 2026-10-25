import { CapabilityError } from "@work-os/sdk/CapabilityError";
import { defineCapability } from "@work-os/sdk/defineCapability";
import { z } from "zod";

import { callSlack } from "./callSlack.ts";
import { CHANNEL_PATTERN, READ_DEFAULT_LIMIT, READ_MAXIMUM_LIMIT, SLACK_CONNECTION_KIND } from "./slack.constants.ts";
import { MessagesSchema, PostedMessageSchema } from "./slackApi.schema.ts";
import { readingToken, slackCredential } from "./slackCredential.ts";

const requireChannel = (target: string): string | CapabilityError => {
  if (CHANNEL_PATTERN.test(target)) return target;

  return new CapabilityError(`Target must be a Slack channel id such as C0123ABCD, not "${target}".`);
};

export const readSlackMessagesCapability = defineCapability({
  id: "slack.message.read",
  connectionKind: SLACK_CONNECTION_KIND,
  description: "Read a channel's latest messages, or a thread when threadTs is given. Target: the channel id. Arguments: threadTs (optional), limit (default 20).",
  effect: "read",
  executionSite: "server",
  editableFields: [],
  argumentsSchema: z.object({ threadTs: z.string().optional(), limit: z.number().int().min(1).max(READ_MAXIMUM_LIMIT).default(READ_DEFAULT_LIMIT) }),
  execute: async (context) => {
    const channel = requireChannel(context.target);
    if (channel instanceof CapabilityError) return channel;
    const credential = await slackCredential(context.secret).readCredential();
    if (credential instanceof CapabilityError) return credential;

    const { threadTs, limit } = context.arguments;
    const method = threadTs === undefined ? "conversations.history" : "conversations.replies";
    const body = await callSlack(context.http, readingToken(credential), method, { channel, ts: threadTs, limit });
    if (body instanceof CapabilityError) return body;
    const messages = MessagesSchema.safeParse(body).data?.messages ?? [];
    if (messages.length === 0) return "There are no messages.";
    return messages.map((message) => `[${message.ts}] ${message.user ?? message.bot_id ?? "?"}: ${message.text}`).join("\n");
  },
});

export const draftSlackMessageCapability = defineCapability({
  id: "slack.message.draft",
  connectionKind: "",
  description: "Record a draft reply on the run without sending it, for a standard whose autonomy is observe or for a second opinion. Target: the channel id. Arguments: text, threadTs (optional).",
  effect: "read",
  executionSite: "server",
  editableFields: [],
  argumentsSchema: z.object({ text: z.string().min(1).max(40_000), threadTs: z.string().optional() }),
  execute: async (context) => {
    const where = context.arguments.threadTs === undefined ? context.target : `${context.target}, thread ${context.arguments.threadTs}`;
    return `Draft for ${where}:\n${context.arguments.text}`;
  },
});

export const sendSlackMessageCapability = defineCapability({
  id: "slack.message.send",
  connectionKind: SLACK_CONNECTION_KIND,
  description: "Send a message, as the user when a user token is connected and as the bot otherwise. Target: the channel id. Arguments: text, threadTs (to reply in a thread). The user approves, and may edit, the text.",
  effect: "reversible",
  executionSite: "server",
  editableFields: ["text"],
  argumentsSchema: z.object({ text: z.string().min(1).max(40_000), threadTs: z.string().optional() }),
  execute: async (context) => {
    const channel = requireChannel(context.target);
    if (channel instanceof CapabilityError) return channel;
    const credential = await slackCredential(context.secret).readCredential();
    if (credential instanceof CapabilityError) return credential;

    const body = await callSlack(context.http, readingToken(credential), "chat.postMessage", { channel, text: context.arguments.text, thread_ts: context.arguments.threadTs }, "POST");
    if (body instanceof CapabilityError) return body;
    const posted = PostedMessageSchema.safeParse(body);
    return posted.success ? `Sent to ${posted.data.channel} (ts ${posted.data.ts}).` : "Sent.";
  },
});

export const addSlackReactionCapability = defineCapability({
  id: "slack.reaction.add",
  connectionKind: SLACK_CONNECTION_KIND,
  description: "React to a message with an emoji. Target: the channel id. Arguments: timestamp (the message's ts), name (such as eyes or white_check_mark).",
  effect: "reversible",
  executionSite: "server",
  editableFields: ["name"],
  argumentsSchema: z.object({ timestamp: z.string().min(1), name: z.string().regex(/^[a-z0-9_+-]+$/u) }),
  execute: async (context) => {
    const channel = requireChannel(context.target);
    if (channel instanceof CapabilityError) return channel;
    const credential = await slackCredential(context.secret).readCredential();
    if (credential instanceof CapabilityError) return credential;

    const body = await callSlack(context.http, readingToken(credential), "reactions.add", { channel, timestamp: context.arguments.timestamp, name: context.arguments.name }, "POST");
    return body instanceof CapabilityError ? body : `Reacted with :${context.arguments.name}:.`;
  },
});
