import { CapabilityError } from "@work-os/sdk/CapabilityError";
import { defineCapability } from "@work-os/sdk/defineCapability";
import { z } from "zod";

import { formatMemoryNote, withCallerSource } from "./formatMemoryNote.ts";
import { MEMORY_FOLDER, MEMORY_NAME_PATTERN, SEARCH_RESULT_LIMIT } from "./home.constants.ts";
import { memoryPath } from "./memoryPath.ts";

const MemoryNameSchema = z.string().regex(MEMORY_NAME_PATTERN, "Use lowercase words joined by hyphens, optionally one folder deep, such as people/james.");

export const readMemoryCapability = defineCapability({
  id: "workos.memory.read",
  connectionKind: "",
  description: "Read one memory note. Target: the note name, such as people/james.",
  effect: "read",
  executionSite: "server",
  editableFields: [],
  argumentsSchema: z.object({}),
  execute: async (context) => {
    const name = MemoryNameSchema.safeParse(context.target);
    if (!name.success) return new CapabilityError(name.error.message);

    return context.workspaceFiles.readFile(memoryPath(name.data));
  },
});

export const searchMemoryCapability = defineCapability({
  id: "workos.memory.search",
  connectionKind: "",
  description: "Find memory notes whose lines contain the words of a query (case-insensitive). An empty query lists every note. Target: empty.",
  effect: "read",
  executionSite: "server",
  editableFields: [],
  argumentsSchema: z.object({ query: z.string().default("") }),
  execute: async (context) => {
    const paths = await context.workspaceFiles.listFiles(MEMORY_FOLDER);
    if (paths instanceof CapabilityError) return paths;
    if (paths.length === 0) return "There are no memory notes yet.";

    const words = context.arguments.query.toLowerCase().split(/\s+/u).filter((word) => word.length > 0);
    if (words.length === 0) return paths.join("\n");

    const notes = await Promise.all(paths.map(async (path) => ({ path, text: await context.workspaceFiles.readFile(path) })));
    const matches = notes.flatMap((note) => matchingLines(note.path, note.text, words));
    if (matches.length === 0) return `No memory note mentions "${context.arguments.query}".`;
    return matches.slice(0, SEARCH_RESULT_LIMIT).join("\n");
  },
});

const matchingLines = (path: string, text: string | CapabilityError, words: readonly string[]): readonly string[] => {
  if (text instanceof CapabilityError) return [];

  const containsEveryWord = (line: string): boolean => words.every((word) => line.toLowerCase().includes(word));
  return text.split("\n").filter(containsEveryWord).map((line) => `${path}: ${line.trim()}`);
};

export const saveMemoryCapability = defineCapability({
  id: "workos.memory.save",
  connectionKind: "",
  description:
    "Save a memory note, replacing any note of that name. Target: the note name, such as people/james. Give the note in markdown, the line it rests on as quote, and any further sources (kind run, inboxItem or home, with an id).",
  effect: "reversible",
  executionSite: "server",
  editableFields: ["markdown"],
  argumentsSchema: z.object({
    markdown: z.string().min(1),
    quote: z.string().default(""),
    sources: z.array(z.object({ kind: z.string(), id: z.string(), quote: z.string().default("") })).default([]),
  }),
  execute: async (context) => {
    const name = MemoryNameSchema.safeParse(context.target);
    if (!name.success) return new CapabilityError(name.error.message);

    const sources = withCallerSource(context.arguments.sources, context.workos.caller, context.arguments.quote);
    const note = formatMemoryNote(context.arguments.markdown, sources, new Date().toISOString());
    const revision = await context.workspaceFiles.writeFiles({ [memoryPath(name.data)]: note }, `Remember ${name.data}`);
    if (revision instanceof CapabilityError) return revision;

    return `Saved memory note ${name.data} (revision ${revision}).`;
  },
});
