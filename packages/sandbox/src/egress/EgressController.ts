import type { MaskedEgress, ProtectedSecret } from "@work-os/domain/egress/SecretProtection";
import type { RunId } from "@work-os/domain/identifiers/Identifiers";
import type { WorkOsError } from "@work-os/shared/WorkOsError";

export type EgressGrant = {
  readonly runId: RunId;
  readonly containerId: string;
  readonly hosts: readonly string[];
  /** Salted hashes the gateway masks in this container's requests (D67); null when nothing is protected. */
  readonly secrets: { readonly salt: string; readonly secrets: readonly ProtectedSecret[]; readonly inspectTls: boolean } | null;
};

export type BlockedEgress = {
  readonly runId: RunId;
  readonly host: string;
};

export type EgressController = {
  readonly ensureReady: () => Promise<WorkOsError | undefined>;
  readonly allow: (grant: EgressGrant) => Promise<WorkOsError | undefined>;
  readonly revoke: (containerId: string) => Promise<WorkOsError | undefined>;
  readonly drainBlocked: () => Promise<readonly BlockedEgress[] | WorkOsError>;
  readonly drainMasked: () => Promise<readonly MaskedEgress[] | WorkOsError>;
  /** The certificate run containers trust when the gateway inspects HTTPS; null when it cannot. */
  readonly readCaCertificate: () => Promise<string | null | WorkOsError>;
};
