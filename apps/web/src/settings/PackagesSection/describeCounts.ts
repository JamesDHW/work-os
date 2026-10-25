import type { PackageSummary } from "#web/api/apiTypes.ts";

const countOf = (count: number, noun: string): string => `${String(count)} ${noun}${count === 1 ? "" : "s"}`;

export const describeCounts = (counts: PackageSummary["entryCounts"]): string =>
  [countOf(counts.standards, "standard"), countOf(counts.agents, "agent"), countOf(counts.skills, "skill"), countOf(counts.environments, "environment")].join(" · ");
