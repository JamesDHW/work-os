import { isLikelySecret } from "./secretTokens.ts";

const unquote = (value: string): string => value.trim().replace(/^(['"])(.*)\1$/u, "$2");

/** `KEY=value` lines (.env, .npmrc's `_authToken=…`, `export KEY=value`). */
const assignmentValues = (text: string): readonly string[] =>
  text.split(/\r?\n/u).flatMap((line) => {
    const match = /^\s*(?:export\s+)?[A-Za-z0-9_.:/\-@]+\s*[=:]\s*(.+?)\s*$/u.exec(line);
    return match?.[1] === undefined ? [] : [unquote(match[1])];
  });

/** The base64 lines of a PEM block, each of which would show up whole in a leaked copy. */
const pemLines = (text: string): readonly string[] => (text.includes("-----BEGIN") ? text.split(/\r?\n/u).map((line) => line.trim()) : []);

/** String values in a JSON file (credentials.json, service-account keys). */
const jsonStrings = (text: string): readonly string[] => text.match(/"(?:[^"\\]|\\.)*"/gu)?.map((quoted) => quoted.slice(1, -1)) ?? [];

/** Every value in a secret file that looks like a key, once each. */
export const extractFileSecrets = (text: string): readonly string[] => [...new Set([...assignmentValues(text), ...pemLines(text), ...jsonStrings(text)].filter(isLikelySecret))];
