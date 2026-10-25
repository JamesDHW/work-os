import { MASK_TEXT } from "@work-os/domain/egress/secretBoundary.constants";
import { secretTokens } from "@work-os/domain/egress/secretTokens";

import { hashSecret } from "./hashSecret.ts";

/** A run's protected secrets as the gateway holds them: hash → where the secret came from. */
export type RunProtection = {
  readonly salt: string;
  readonly origins: ReadonlyMap<string, string>;
  readonly inspectTls: boolean;
};

export type MaskedText = {
  readonly text: string;
  /** The origin of each secret found, once each. */
  readonly origins: readonly string[];
};

const escapeForPattern = (token: string): string => token.replaceAll(/[.*+?^${}()|[\]\\/]/gu, "\\$&");

/** Every token of the text whose salted hash is protected, replaced by [masked]. Values are never logged or kept. */
export const maskSecrets = (text: string, protection: RunProtection): MaskedText => {
  const found = secretTokens(text).flatMap((token) => {
    const origin = protection.origins.get(hashSecret(protection.salt, token));
    return origin === undefined ? [] : [{ token, origin }];
  });
  if (found.length === 0) return { text, origins: [] };

  // Longest first, so a secret inside a longer protected token is not left half-replaced.
  const ordered = found.toSorted((left, right) => right.token.length - left.token.length);
  const pattern = new RegExp(ordered.map((entry) => escapeForPattern(entry.token)).join("|"), "gu");
  return { text: text.replace(pattern, MASK_TEXT), origins: [...new Set(found.map((entry) => entry.origin))] };
};
