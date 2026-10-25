import { createHash } from "crypto";

/** The same salted hash the server computes for connection secrets: sha256 of `salt:value`, hex. */
export const hashSecret = (salt: string, value: string): string => createHash("sha256").update(`${salt}:${value}`).digest("hex");
