import { describe, expect, it } from "vitest";

import { SCRIPT_FINISHED_TEXT, SCRIPT_MISSING_TEXT } from "../harness.constants.ts";
import { chooseScriptedResponse } from "./chooseScriptedResponse.ts";
import type { ScriptedTurn } from "./ScriptedResponse.ts";

const turns: readonly ScriptedTurn[] = [
  { match: "hello", responses: [{ text: "first", toolCalls: [] }, { text: "second", toolCalls: [] }] },
  { match: "bye", responses: [{ text: "farewell", toolCalls: [] }] },
];

type ConversationMessage = Parameters<typeof chooseScriptedResponse>[1][number];

const user = (content: string): ConversationMessage => ({ role: "user", content, timestamp: 0 });
const assistant = (text: string): ConversationMessage => ({
  role: "assistant",
  content: [{ type: "text", text }],
  api: "faux",
  provider: "scripted",
  model: "scripted",
  usage: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, totalTokens: 0, cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 } },
  stopReason: "stop",
  timestamp: 0,
});

describe("chooseScriptedResponse", () => {
  it("plays the script the latest user message matches, one step per assistant reply", () => {
    expect(chooseScriptedResponse(turns, [user("say hello")]).text).toBe("first");
    expect(chooseScriptedResponse(turns, [user("say hello"), assistant("first")]).text).toBe("second");
  });

  it("starts a new script when the user writes again", () => {
    const messages = [user("say hello"), assistant("first"), assistant("second"), user("bye now")];

    expect(chooseScriptedResponse(turns, messages).text).toBe("farewell");
  });

  it("says so when a script is used up or nothing matches", () => {
    expect(chooseScriptedResponse(turns, [user("bye"), assistant("farewell")]).text).toBe(SCRIPT_FINISHED_TEXT);
    expect(chooseScriptedResponse(turns, [user("something else")]).text).toBe(SCRIPT_MISSING_TEXT);
  });
});
