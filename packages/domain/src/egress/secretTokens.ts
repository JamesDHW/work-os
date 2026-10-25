import { MAXIMUM_SECRET_LENGTH, MINIMUM_SECRET_LENGTH, TOKEN_PATTERN, TOKEN_SEPARATORS } from "./secretBoundary.constants.ts";

const isSecretSized = (token: string): boolean => token.length >= MINIMUM_SECRET_LENGTH && token.length <= MAXIMUM_SECRET_LENGTH;

/**
 * The substrings of a text that could be a secret: each run of token characters of a secret's length, and the parts
 * of a run either side of `=` or `:` (so `token=abc…` also offers `abc…`). The gateway hashes each one.
 */
export const secretTokens = (text: string): readonly string[] => {
  const runs = text.match(TOKEN_PATTERN) ?? [];
  const parts = runs.flatMap((run) => [run, ...run.split(TOKEN_SEPARATORS)]);
  return [...new Set(parts.filter(isSecretSized))];
};

const characterClasses = (value: string): number => [/[a-z]/u, /[A-Z]/u, /[0-9]/u, /[^A-Za-z0-9]/u].filter((pattern) => pattern.test(value)).length;

/** A value from a file that looks like a key rather than a word or a setting: secret-sized, no spaces, mixed characters. */
export const isLikelySecret = (value: string): boolean => isSecretSized(value) && !/\s/u.test(value) && characterClasses(value) >= 2;
