import { describe, expect, it } from "vitest";

import { extractFileSecrets } from "./extractFileSecrets.ts";
import { matchesFileName } from "./matchesFileName.ts";
import { DEFAULT_SECRET_FILES } from "./secretBoundary.constants.ts";
import { isLikelySecret, secretTokens } from "./secretTokens.ts";

describe("secret boundary helpers", () => {
  it("offers whole tokens and their key=value halves", () => {
    expect(secretTokens('{"auth":"Bearer sk_live_abcdef0123456789"} token=ghp_ABCDEF0123456789xyz')).toEqual([
      "sk_live_abcdef0123456789",
      "token=ghp_ABCDEF0123456789xyz",
      "ghp_ABCDEF0123456789xyz",
    ]);
  });

  it("treats mixed, unbroken values of a key's length as secrets", () => {
    expect(isLikelySecret("sk_live_abcdef0123456789")).toBe(true);
    expect(isLikelySecret("development")).toBe(false);
    expect(isLikelySecret("averyveryverylongword")).toBe(false);
    expect(isLikelySecret("has spaces in it 12345")).toBe(false);
  });

  it("reads assignments, PEM lines and JSON strings from secret files", () => {
    const env = "# comment\nNODE_ENV=production\nexport STRIPE_KEY='sk_live_abcdef0123456789'\nDATABASE_URL=postgres://u:p4ssw0rdLongEnough@db/app\n";
    expect(extractFileSecrets(env)).toEqual(["sk_live_abcdef0123456789", "postgres://u:p4ssw0rdLongEnough@db/app"]);
    expect(extractFileSecrets("-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASC\n-----END PRIVATE KEY-----\n")).toEqual(["MIIEvQIBADANBgkqhkiG9w0BAQEFAASC"]);
    expect(extractFileSecrets('{"type":"service_account","private_key_id":"a1b2c3d4e5f6a7b8c9d0"}')).toEqual(["a1b2c3d4e5f6a7b8c9d0"]);
  });

  it("matches file names with wildcards", () => {
    expect(matchesFileName(".env.local", DEFAULT_SECRET_FILES)).toBe(true);
    expect(matchesFileName("server.pem", DEFAULT_SECRET_FILES)).toBe(true);
    expect(matchesFileName("environment.ts", DEFAULT_SECRET_FILES)).toBe(false);
  });
});
