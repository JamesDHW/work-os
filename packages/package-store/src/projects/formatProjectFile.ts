import type { ProjectFile } from "@work-os/domain/projects/ProjectFile";
import type { StandardBinding } from "@work-os/domain/projects/StandardBinding";
import { stringify } from "yaml";

/** PROJECT.md as written to the workspace package: configuration first, the summary's provenance last, then the summary. */
export const formatProjectFile = (file: ProjectFile): string => {
  const frontmatter = {
    id: file.id,
    name: file.name,
    machine: file.machine,
    folder: file.folder,
    environment: file.environmentId,
    connections: file.connections,
    routing: file.routing,
    standards: file.standards.map(toBindingEntry),
    sources: file.summary.sources,
    ...(file.summary.savedAt === null ? {} : { saved: file.summary.savedAt }),
  };
  return `---\n${stringify(frontmatter).trim()}\n---\n${file.summary.markdown.trim()}\n`;
};

const toBindingEntry = (binding: StandardBinding) => ({
  id: binding.standardId,
  ...(binding.checks === null ? {} : { checks: binding.checks.map((check) => check.command) }),
  ...(binding.egress.length === 0 ? {} : { egress: binding.egress }),
  ...(binding.environmentId === null ? {} : { environment: binding.environmentId }),
  ...(binding.criteria === null ? {} : { criteria: binding.criteria }),
});
