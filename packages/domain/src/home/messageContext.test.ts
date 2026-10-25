import { describe, expect, it } from "vitest";

import { stripMessageContext, withMessageContext } from "./messageContext.ts";

describe("messageContext", () => {
  it("adds a block the transcript removes again, and adds nothing for no context", () => {
    const sent = withMessageContext("What is next?", "Today's calendar:\n- 09:30 Standup");

    expect(sent).toContain("<workos-context>");
    expect(stripMessageContext(sent)).toBe("What is next?");
    expect(withMessageContext("Hi", "")).toBe("Hi");
    expect(stripMessageContext("No block <here>")).toBe("No block <here>");
  });
});
