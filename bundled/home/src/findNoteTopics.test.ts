import { describe, expect, it } from "vitest";

import { findNoteTopics } from "./findNoteTopics.ts";

describe("findNoteTopics", () => {
  it("groups project notes by name, the most widespread first, and ignores other files", () => {
    const topics = findNoteTopics([
      "projects/a/PROJECT.md",
      "projects/a/notes/release-process.md",
      "projects/b/notes/release-process.md",
      "projects/b/notes/database.md",
      "memory/release-process.md",
    ]);

    expect(topics).toEqual([
      { topic: "release-process", notePaths: ["projects/a/notes/release-process.md", "projects/b/notes/release-process.md"] },
      { topic: "database", notePaths: ["projects/b/notes/database.md"] },
    ]);
  });
});
