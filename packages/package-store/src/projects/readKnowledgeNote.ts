import type { KnowledgeNote } from "@work-os/domain/projects/ProjectKnowledge";
import { parseWithSchema } from "@work-os/protocol/common/parseWithSchema";
import { KnowledgeNoteFrontmatterSchema } from "@work-os/protocol/package/knowledgeNote.schema";
import { WorkOsError } from "@work-os/shared/WorkOsError";
import { basename, join } from "path";

import { FRONTMATTER_PATTERN } from "../files/files.constants.ts";
import { parseFrontmatter } from "../files/parseFrontmatter.ts";
import { readTextFile } from "../files/readTextFile.ts";

/** A note, or null when the file does not exist. A note whose frontmatter does not parse is shown whole, without sources. */
export const readKnowledgeNote = async (directory: string, path: string): Promise<KnowledgeNote | null> => {
  const text = await readTextFile(join(directory, path));
  if (text instanceof WorkOsError) return null;

  const name = basename(path, ".md");
  if (!FRONTMATTER_PATTERN.test(text)) return { path, name, markdown: text.trim(), sources: [], savedAt: null };

  const document = parseFrontmatter(text, path);
  if (document instanceof WorkOsError) return { path, name, markdown: text.trim(), sources: [], savedAt: null };
  const frontmatter = parseWithSchema(KnowledgeNoteFrontmatterSchema, document.attributes, path);
  if (frontmatter instanceof WorkOsError) return { path, name, markdown: document.body, sources: [], savedAt: null };

  return { path, name, markdown: document.body, sources: frontmatter.sources, savedAt: frontmatter.saved ?? null };
};
