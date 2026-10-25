import type { ProjectFile } from "./ProjectFile.ts";

/** A new project's PROJECT.md body until its first run completes. */
export const EMPTY_SUMMARY: ProjectFile["summary"] = { markdown: "", sources: [], savedAt: null };
