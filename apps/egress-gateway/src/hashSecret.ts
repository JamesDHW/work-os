import { createHash } from "crypto";

/** The salted hash the server and the runner compute: sha256 of `salt:value`, hex (D67). */
export const hashSecret = (salt: string, value: string): string => createHash("sha256").update(`${salt}:${value}`).digest("hex");
