import type { z } from "@hono/zod-openapi";
import type { Project } from "@work-os/domain/projects/Project";
import type { StandardBinding } from "@work-os/domain/projects/StandardBinding";
import type { ProjectSchema } from "@work-os/protocol/api/projects.schema";

export type ProjectBody = z.output<typeof ProjectSchema>;

export const toProjectBody = (project: Project): ProjectBody => ({
  ...project,
  connectionIds: [...project.connectionIds],
  settings: { ...project.settings },
  standards: project.standards.map(toBindingBody),
});

const toBindingBody = (binding: StandardBinding) => ({
  ...binding,
  checks: binding.checks === null ? null : binding.checks.map((check) => ({ ...check })),
  egress: [...binding.egress],
});
