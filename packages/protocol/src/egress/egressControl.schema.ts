import { z } from "zod";

import { RunIdSchema } from "../common/identifiers.schema.ts";
import { ProtectedSecretSchema } from "./secretProtection.schema.ts";

export const AllowlistRequestSchema = z.object({
  sourceIp: z.string().min(1),
  runId: RunIdSchema,
  hosts: z.array(z.string().min(1)),
  /** Absent from runners older than phase 2 §4: nothing is masked for that container. */
  secrets: z.object({ salt: z.string().min(1), secrets: z.array(ProtectedSecretSchema), inspectTls: z.boolean() }).optional(),
});

export const RevokeAllowlistRequestSchema = z.object({ sourceIp: z.string().min(1) });

export const BlockedEgressSchema = z.object({ runId: RunIdSchema, host: z.string() });

export const BlockedEgressReportSchema = z.object({ blocked: z.array(BlockedEgressSchema) });

export const MaskedEgressSchema = z.object({ runId: RunIdSchema, host: z.string(), origin: z.string() });

export const MaskedEgressReportSchema = z.object({ masked: z.array(MaskedEgressSchema) });

/** What the gateway can mask: always plain HTTP; HTTPS only when it can mint certificates (openssl) and a run allows it. */
export const GatewayHealthSchema = z.object({ ok: z.boolean(), masking: z.object({ canInspectTls: z.boolean(), reason: z.string().nullable(), protectedRuns: z.number().int() }).optional() });

export type AllowlistRequest = z.input<typeof AllowlistRequestSchema>;
