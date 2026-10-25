import { FRONTMATTER_PATTERN } from "./inbox.constants.ts";

/** The body of a markdown file with YAML frontmatter, trimmed. */
export const stripFrontmatter = (markdown: string): string => (FRONTMATTER_PATTERN.exec(markdown)?.[1] ?? markdown).trim();
