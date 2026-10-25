import type { Project } from "#web/api/apiTypes.ts";

/** How many projects bind each standard (D73). */
export const countBindings = (projects: readonly Project[]): ReadonlyMap<string, number> => {
  const standardIds = projects.flatMap((project) => project.standards.map((binding) => binding.standardId));
  return new Map([...new Set(standardIds)].map((standardId) => [standardId, standardIds.filter((boundId) => boundId === standardId).length]));
};
