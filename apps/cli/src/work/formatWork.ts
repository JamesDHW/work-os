import type { components } from "@work-os/api-types/apiSchema";

import { PROMPT_PREVIEW_LENGTH } from "../cli.constants.ts";

type Schemas = components["schemas"];

const preview = (text: string): string => {
  const line = text.replaceAll(/\s+/gu, " ").trim();
  if (line.length <= PROMPT_PREVIEW_LENGTH) return line;
  return `${line.slice(0, PROMPT_PREVIEW_LENGTH - 1)}…`;
};

const describeState = (state: Schemas["RunState"]): string => {
  if (state.status === "waiting") return `waiting (${state.reason})`;
  return state.status;
};

/** One line per run: id, status, standard and what it was asked. */
export const formatRun = (run: Schemas["RunSummary"]): string => `${run.id}  ${describeState(run.state).padEnd(20)} ${run.standardId.padEnd(18)} ${preview(run.prompt)}`;

/** One line per item: id, question or approval (with what exactly), whether it blocks a run, and its title (D72). */
export const formatInboxItem = (inboxItem: Schemas["InboxItem"]): string =>
  `${inboxItem.id}  ${`${inboxItem.kind} (${inboxItem.payload.kind})`.padEnd(22)} ${inboxItem.isBlocking ? "blocking" : "        "} ${preview(inboxItem.title)}`;

const describeNext = (trigger: Schemas["Trigger"]): string => {
  if (!trigger.isEnabled) return "off";
  return trigger.nextFireAt === null ? "on" : `next ${trigger.nextFireAt}`;
};

export const formatTrigger = (trigger: Schemas["Trigger"]): string => `${trigger.id}  ${describeNext(trigger).padEnd(32)} ${trigger.name} — ${trigger.description}`;
