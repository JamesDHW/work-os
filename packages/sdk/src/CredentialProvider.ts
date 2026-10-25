import { tryCatch } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";
import type { z } from "zod";

import { CapabilityError } from "./CapabilityError.ts";

/**
 * Where an adapter gets its connection's credential (D64). Today it is the pasted secret; an OAuth credential that
 * refreshes itself can replace it later without the adapter changing.
 */
export type CredentialProvider<Credential> = {
  readonly readCredential: () => Promise<Credential | CapabilityError>;
};

const parseJson = (secret: string): unknown => {
  // A single-field kind stores the bare value, which is not JSON; the schema then sees the string itself.
  if (!secret.trimStart().startsWith("{")) return secret;

  const parsed = tryCatch((): unknown => JSON.parse(secret));
  return parsed instanceof WorkOsError ? secret : parsed;
};

const describeIssue = (issue: z.core.$ZodIssue): string => (issue.path.length === 0 ? issue.message : `${issue.path.join(".")}: ${issue.message}`);

/** The credential a person pasted when adding the connection, parsed with the kind's schema. */
export const pastedCredential = <Credential>(secret: string | null, schema: z.ZodType<Credential>): CredentialProvider<Credential> => ({
  readCredential: async () => {
    if (secret === null) return new CapabilityError("This capability needs a connection, and none is set up.");

    const parsed = schema.safeParse(parseJson(secret));
    if (!parsed.success) return new CapabilityError(`The connection's credential is incomplete: ${parsed.error.issues.map(describeIssue).join(", ")}.`);
    return parsed.data;
  },
});
