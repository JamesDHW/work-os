import { toConnectionId, toEnvironmentId, toProjectId, toRunnerId, toStandardId } from "@work-os/domain/identifiers/Identifiers";
import type { ProjectFile } from "@work-os/domain/projects/ProjectFile";
import type { StandardBinding } from "@work-os/domain/projects/StandardBinding";
import { parseWithSchema } from "@work-os/protocol/common/parseWithSchema";
import { ProjectFileFrontmatterSchema, type ProjectFileFrontmatter } from "@work-os/protocol/package/projectFile.schema";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import { parseFrontmatter } from "../files/parseFrontmatter.ts";

/** PROJECT.md read and validated (D74); the error names the file and the field that does not fit. */
export const parseProjectFile = (text: string, path: string): ProjectFile | WorkOsError => {
  const document = parseFrontmatter(text, path);
  if (document instanceof WorkOsError) return document;

  const frontmatter = parseWithSchema(ProjectFileFrontmatterSchema, document.attributes, path);
  if (frontmatter instanceof WorkOsError) return frontmatter;

  return toProjectFile(frontmatter, document.body);
};

const toProjectFile = (frontmatter: ProjectFileFrontmatter, body: string): ProjectFile => ({
  id: toProjectId(frontmatter.id),
  name: frontmatter.name,
  machine: toRunnerId(frontmatter.machine),
  folder: frontmatter.folder,
  environmentId: toEnvironmentId(frontmatter.environment),
  connections: Object.fromEntries(Object.entries(frontmatter.connections).map(([kind, connectionId]) => [kind, toConnectionId(connectionId)])),
  routing: frontmatter.routing,
  standards: frontmatter.standards.map(toBinding),
  summary: { markdown: body, sources: frontmatter.sources, savedAt: frontmatter.saved ?? null },
});

const toBinding = (entry: ProjectFileFrontmatter["standards"][number]): StandardBinding => ({
  standardId: toStandardId(entry.id),
  checks: entry.checks === undefined ? null : entry.checks.map((command) => ({ name: command, command })),
  egress: entry.egress,
  environmentId: entry.environment === undefined ? null : toEnvironmentId(entry.environment),
  criteria: entry.criteria ?? null,
});
