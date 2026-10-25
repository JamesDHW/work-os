import { describe, expect, it } from "vitest";

import { InvalidRequestError } from "@work-os/shared/InvalidRequestError";

import { parseInboxAnswer } from "./parseInboxAnswer.ts";

describe("parseInboxAnswer", () => {
  it("reads each verb", () => {
    expect(parseInboxAnswer(["reply", "use", "main"])).toEqual({ kind: "reply", text: "use main" });
    expect(parseInboxAnswer(["approve"])).toEqual({ kind: "approve", duration: "once" });
    expect(parseInboxAnswer(["approve", "standard"])).toEqual({ kind: "approve", duration: "standard" });
    expect(parseInboxAnswer(["reject"])).toEqual({ kind: "reject" });
    expect(parseInboxAnswer(["reject", "wrong", "repo"])).toEqual({ kind: "reject", reason: "wrong repo" });
    expect(parseInboxAnswer(["revise", "shorter"])).toEqual({ kind: "requestRevision", comment: "shorter" });
    expect(parseInboxAnswer(["accept"])).toEqual({ kind: "accept" });
    expect(parseInboxAnswer(["acknowledge"])).toEqual({ kind: "acknowledge" });
  });

  it("refuses an unknown verb, a reply without text and an unknown duration", () => {
    expect(parseInboxAnswer(["maybe"])).toBeInstanceOf(InvalidRequestError);
    expect(parseInboxAnswer(["reply"])).toBeInstanceOf(InvalidRequestError);
    expect(parseInboxAnswer(["approve", "forever"])).toBeInstanceOf(InvalidRequestError);
  });
});
