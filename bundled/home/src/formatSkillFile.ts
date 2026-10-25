import { formatMemoryNote } from "./formatMemoryNote.ts";

export type SkillDraft = {
  readonly name: string;
  readonly description: string;
  readonly markdown: string;
  readonly notes: readonly string[];
};

/** SKILL.md with its provenance (D57): the project notes the procedure was promoted from. */
export const formatSkillFile = (draft: SkillDraft, savedAt: string): string => {
  const sources = draft.notes.map((path) => ({ kind: "note", id: path, quote: "" }));
  const header = [`name: ${JSON.stringify(draft.name)}`, `description: ${JSON.stringify(draft.description)}`];
  return formatMemoryNote(draft.markdown, sources, savedAt, header);
};
