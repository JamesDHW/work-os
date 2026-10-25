import type { Project, Standard } from "#web/api/apiTypes.ts";

export type OrderedStandards = {
  /** Standards the project binds (D73), in the order they are bound. */
  readonly bound: readonly Standard[];
  readonly others: readonly Standard[];
};

/** A project's bound standards first, then the rest of the workspace's; without a project, every standard is "other". */
export const orderByBinding = (standards: readonly Standard[], project: Project | undefined): OrderedStandards => {
  const boundIds = project?.standards.map((binding) => binding.standardId) ?? [];
  return {
    bound: boundIds.flatMap((standardId) => standards.filter((standard) => standard.id === standardId)),
    others: standards.filter((standard) => !boundIds.includes(standard.id)),
  };
};
