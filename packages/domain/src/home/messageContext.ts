import { CONTEXT_BLOCK_PATTERN, CONTEXT_TAG } from "./home.constants.ts";

/** A message to the Home agent with what work-os adds for it (today's calendar), in a block the transcript hides. */
export const withMessageContext = (text: string, context: string): string => {
  if (context.length === 0) return text;

  return `${text}\n\n<${CONTEXT_TAG}>\n${context}\n</${CONTEXT_TAG}>`;
};

/** The message as the person wrote it. */
export const stripMessageContext = (text: string): string => text.replace(CONTEXT_BLOCK_PATTERN, "").trimEnd();
