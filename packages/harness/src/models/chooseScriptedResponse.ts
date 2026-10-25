import type { Message } from "@earendil-works/pi-ai";

import { SCRIPT_FINISHED_TEXT, SCRIPT_MISSING_TEXT } from "../harness.constants.ts";
import { messageText } from "../runs/messageText.ts";
import { fillScriptPlaceholders } from "./fillScriptPlaceholders.ts";
import type { ScriptedResponse, ScriptedTurn } from "./ScriptedResponse.ts";

/** The next response for a conversation: the script its latest user message matches, at the step this turn has reached. */
export const chooseScriptedResponse = (turns: readonly ScriptedTurn[], messages: readonly Message[]): ScriptedResponse => {
  const lastUserIndex = messages.findLastIndex((message) => message.role === "user");
  const userMessage = messages[lastUserIndex];
  if (userMessage === undefined) return { text: SCRIPT_MISSING_TEXT, toolCalls: [] };

  const userText = messageText(userMessage);
  const turn = turns.find((candidate) => userText.includes(candidate.match));
  if (turn === undefined) return { text: SCRIPT_MISSING_TEXT, toolCalls: [] };

  const step = messages.slice(lastUserIndex + 1).filter((message) => message.role === "assistant").length;
  const response = turn.responses[step];
  if (response === undefined) return { text: SCRIPT_FINISHED_TEXT, toolCalls: [] };
  return fillScriptPlaceholders(response, messages);
};
