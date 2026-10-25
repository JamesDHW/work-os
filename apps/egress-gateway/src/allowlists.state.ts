import { isHostAllowed } from "@work-os/domain/egress/isHostAllowed";
import type { MaskedEgress, ProtectedSecret } from "@work-os/domain/egress/SecretProtection";
import type { RunId } from "@work-os/domain/identifiers/Identifiers";

import { ALLOWED_PORTS, BLOCKED_REPORT_LIMIT, IPV4_MAPPED_PREFIX } from "./gateway.constants.ts";
import type { RunProtection } from "./maskSecrets.ts";

export type BlockedRequest = {
  readonly runId: RunId;
  readonly host: string;
};

export type EgressDecision = { readonly isAllowed: true } | { readonly isAllowed: false; readonly reason: string };

export type SecretsGrant = {
  readonly salt: string;
  readonly secrets: readonly ProtectedSecret[];
  readonly inspectTls: boolean;
};

export type Allowlists = {
  readonly set: (sourceIp: string, runId: RunId, hosts: readonly string[], secrets?: SecretsGrant) => void;
  readonly remove: (sourceIp: string) => void;
  readonly decide: (sourceIp: string, host: string, port: number) => EgressDecision;
  /** The container's protected secrets, or null when it has none. */
  readonly protectionFor: (sourceIp: string) => (RunProtection & { readonly runId: RunId }) | null;
  readonly recordMasked: (request: MaskedEgress) => void;
  readonly drainBlocked: () => readonly BlockedRequest[];
  readonly drainMasked: () => readonly MaskedEgress[];
  readonly countProtected: () => number;
};

type RunAllowlist = {
  readonly runId: RunId;
  readonly hosts: readonly string[];
  readonly protection: RunProtection | null;
};

const hasSecrets = (secrets: SecretsGrant | undefined): secrets is SecretsGrant => secrets !== undefined && secrets.secrets.length > 0;

const toProtection = (secrets: SecretsGrant | undefined): RunProtection | null => {
  if (!hasSecrets(secrets)) return null;

  return { salt: secrets.salt, origins: new Map(secrets.secrets.map((secret) => [secret.hash, secret.origin])), inspectTls: secrets.inspectTls };
};

export const createAllowlists = (allowedPorts: readonly number[] = ALLOWED_PORTS): Allowlists => {
  const allowlists = new Map<string, RunAllowlist>();
  const blocked: BlockedRequest[] = [];
  const masked: MaskedEgress[] = [];

  const keepLatest = <Entry>(entries: Entry[], entry: Entry): void => {
    entries.push(entry);
    entries.splice(0, Math.max(0, entries.length - BLOCKED_REPORT_LIMIT));
  };

  return {
    set: (sourceIp, runId, hosts, secrets) => {
      allowlists.set(normalizeIp(sourceIp), { runId, hosts, protection: toProtection(secrets) });
    },
    remove: (sourceIp) => {
      allowlists.delete(normalizeIp(sourceIp));
    },
    decide: (sourceIp, host, port) => {
      const allowlist = allowlists.get(normalizeIp(sourceIp));
      if (allowlist === undefined) return { isAllowed: false, reason: "This container is not registered with the gateway." };
      if (!allowedPorts.includes(port)) return { isAllowed: false, reason: `Port ${port} is not allowed.` };
      if (isHostAllowed(host, allowlist.hosts)) return { isAllowed: true };

      keepLatest(blocked, { runId: allowlist.runId, host });
      return { isAllowed: false, reason: `${host} is not on this run's egress allowlist.` };
    },
    protectionFor: (sourceIp) => {
      const allowlist = allowlists.get(normalizeIp(sourceIp));
      if (allowlist === undefined) return null;
      const { protection } = allowlist;
      return protection === null ? null : { ...protection, runId: allowlist.runId };
    },
    recordMasked: (request) => keepLatest(masked, request),
    drainBlocked: () => blocked.splice(0),
    drainMasked: () => masked.splice(0),
    countProtected: () => [...allowlists.values()].filter((allowlist) => allowlist.protection !== null).length,
  };
};

const normalizeIp = (sourceIp: string): string => (sourceIp.startsWith(IPV4_MAPPED_PREFIX) ? sourceIp.slice(IPV4_MAPPED_PREFIX.length) : sourceIp);
