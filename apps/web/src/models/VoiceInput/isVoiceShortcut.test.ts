import { describe, expect, it } from "vitest";

import { isVoiceShortcut } from "./isVoiceShortcut.ts";

describe("isVoiceShortcut", () => {
  it("is ⌥Space and nothing else", () => {
    expect(isVoiceShortcut({ altKey: true, code: "Space", metaKey: false, ctrlKey: false })).toBe(true);
    expect(isVoiceShortcut({ altKey: false, code: "Space", metaKey: false, ctrlKey: false })).toBe(false);
    expect(isVoiceShortcut({ altKey: true, code: "Space", metaKey: true, ctrlKey: false })).toBe(false);
  });
});
