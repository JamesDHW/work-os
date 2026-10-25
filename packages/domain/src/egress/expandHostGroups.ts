import type { HostGroups } from "./HostGroups.ts";
import { GROUP_PREFIX } from "./hostGroups.constants.ts";

export type ExpandedHosts = {
  /** Every host the entries allow, groups replaced by their hosts, sorted and without repeats. */
  readonly hosts: readonly string[];
  /** `group:<name>` entries that name no group; they allow nothing. */
  readonly unknownGroups: readonly string[];
};

/** Replaces each `group:<name>` with the group's hosts (D77). Groups hold hosts, not other groups. */
export const expandHostGroups = (entries: readonly string[], groups: HostGroups): ExpandedHosts => {
  const expanded = entries.map((entry) => expandEntry(entry, groups));
  return {
    hosts: [...new Set(expanded.flatMap((entry) => entry.hosts))].toSorted(),
    unknownGroups: expanded.flatMap((entry) => entry.unknownGroups),
  };
};

const expandEntry = (entry: string, groups: HostGroups): ExpandedHosts => {
  if (!entry.startsWith(GROUP_PREFIX)) return { hosts: [entry], unknownGroups: [] };

  const group = groups[entry.slice(GROUP_PREFIX.length)];
  if (group === undefined) return { hosts: [], unknownGroups: [entry] };
  return { hosts: group.filter((host) => !host.startsWith(GROUP_PREFIX)), unknownGroups: [] };
};
