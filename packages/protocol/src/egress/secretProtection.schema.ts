import { z } from "zod";

export const ProtectedSecretSchema = z.object({ hash: z.string().regex(/^[0-9a-f]{64}$/u), origin: z.string().max(500) });

/** Salted hashes only: the values themselves never reach the runner or the gateway (D67). */
export const SecretProtectionSchema = z.object({
  salt: z.string().min(16).max(200),
  secrets: z.array(ProtectedSecretSchema).max(10_000),
  secretFiles: z.array(z.string().min(1).max(200)).max(100),
  inspectTls: z.boolean(),
});
