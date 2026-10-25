import type { KnowledgeSource } from "@work-os/domain/projects/ProjectKnowledge";
import { stringify } from "yaml";

export const formatKnowledgeNote = (markdown: string, sources: readonly KnowledgeSource[], savedAt: string): string =>
  `---\n${stringify({ sources, saved: savedAt }).trim()}\n---\n${markdown.trim()}\n`;
