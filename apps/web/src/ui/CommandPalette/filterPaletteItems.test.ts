import { describe, expect, it } from "vitest";

import { filterPaletteItems } from "./filterPaletteItems.ts";
import type { PaletteItem } from "./PaletteItem.ts";

const items: readonly PaletteItem[] = [
  { id: "inbox", group: "Go to", label: "Inbox", icon: "inbox" },
  { id: "task", group: "Start a run", label: "task", keywords: "do something in a folder", icon: "play" },
  { id: "ask", group: "Ask", label: "Ask the Home agent", icon: "agent", isPinned: true },
];

describe("filterPaletteItems", () => {
  it("matches every word against the label, keywords and group", () => {
    expect(filterPaletteItems(items, "run folder").map((command) => command.id)).toEqual(["task", "ask"]);
  });

  it("lists everything for an empty query, pinned items last so Enter picks a match", () => {
    expect(filterPaletteItems(items, " ").map((command) => command.id)).toEqual(["inbox", "task", "ask"]);
  });
});
