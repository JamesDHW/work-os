import { GROUP_PREFIX, WILDCARD_PREFIX } from "./environments.constants.ts";

/** Group name to hosts, as the server sends them and as an environment declares its own. */
export type HostGroupMap = Readonly<Record<string, readonly string[]>>;

export type PolicyTest = {
  readonly host: string;
  readonly expect: "allow" | "block";
};

export type PolicyTestResult = PolicyTest & {
  readonly actual: "allow" | "block";
  readonly isPassing: boolean;
};

// The editor checks tests as the text changes, before anything is saved, so it repeats the gateway's matching here
// (domain/egress/isHostAllowed.ts and expandHostGroups.ts on the server): exact hosts, and "*." for subdomains.

/** The hosts a group entry stands for, or the entry itself; an unknown group stands for nothing. */
export const expandEntry = (entry: string, groups: HostGroupMap): readonly string[] => {
  if (!entry.startsWith(GROUP_PREFIX)) return [entry];

  return groups[entry.slice(GROUP_PREFIX.length)] ?? [];
};

export const isGroupEntry = (entry: string): boolean => entry.startsWith(GROUP_PREFIX);

export const evaluateTests = (tests: readonly PolicyTest[], entries: readonly string[], groups: HostGroupMap): readonly PolicyTestResult[] => {
  const hosts = entries.flatMap((entry) => expandEntry(entry, groups));
  return tests.map((test) => {
    const actual = hosts.some((allowed) => isMatch(test.host.toLowerCase(), allowed.toLowerCase())) ? "allow" : "block";
    return { ...test, actual, isPassing: actual === test.expect };
  });
};

const isMatch = (host: string, allowed: string): boolean => {
  if (!allowed.startsWith(WILDCARD_PREFIX)) return host === allowed;

  return host.endsWith(`.${allowed.slice(WILDCARD_PREFIX.length)}`);
};
