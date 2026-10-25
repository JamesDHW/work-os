import type { StandardId } from "../identifiers/Identifiers.ts";
import type { Project } from "./Project.ts";
import type { StandardBinding } from "./StandardBinding.ts";

export const findBinding = (project: Project, standardId: StandardId): StandardBinding | null =>
  project.standards.find((binding) => binding.standardId === standardId) ?? null;
