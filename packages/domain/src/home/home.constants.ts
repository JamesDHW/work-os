import { toAgentId, toStandardId } from "../identifiers/Identifiers.ts";

/** The agent preset of the Home conversation, from the bundled home package. */
export const HOME_AGENT_ID = toAgentId("home");

/** Grants given to the Home agent "for this standard" are scoped to this id; there is no STANDARD.md behind it. */
export const HOME_STANDARD_ID = toStandardId("home");

/** The Home agent may call only work-os's own capabilities; it never opens a project folder. */
export const HOME_CAPABILITY_PREFIX = "workos.";

/** The block work-os appends to a Home message for the agent, and removes when the transcript is shown. */
export const CONTEXT_TAG = "workos-context";

export const CONTEXT_BLOCK_PATTERN = /\n*<workos-context>[\s\S]*?<\/workos-context>\s*$/u;

/** How much of a scoped project's notes goes with a Home message (D75). */
export const PROJECT_CONTEXT_NOTES = 10;

export const PROJECT_CONTEXT_NOTE_CHARACTERS = 2_000;
