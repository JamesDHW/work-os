import { describe, expect, it } from "vitest";

import { vercelDark } from "@work-os/design-tokens/vercelDark";
import { vercelLight } from "@work-os/design-tokens/vercelLight";
import type { Tokens } from "@work-os/design-tokens/Tokens";

const channel = (value: number): number => (value <= 0.039_28 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);

const luminance = (hex: string): number => {
  const [red = 0, green = 0, blue = 0] = [1, 3, 5].map((start) => channel(Number.parseInt(hex.slice(start, start + 2), 16) / 255));
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

/** WCAG 2 contrast ratio of two #rrggbb colours. */
const contrast = (first: string, second: string): number => {
  const [lighter = 0, darker = 0] = [luminance(first), luminance(second)].toSorted((left, right) => right - left);
  return (lighter + 0.05) / (darker + 0.05);
};

// Every text colour on every background it is drawn on: page text, meta text, chips and status text (phase 3 §9).
const textPairs = (tokens: Tokens): readonly (readonly [string, string, string])[] => [
  ["text on background", tokens.color.text, tokens.color.background],
  ["muted on surface", tokens.color.muted, tokens.color.surface],
  ["muted on raised", tokens.color.muted, tokens.color.raised],
  ["faint on surface", tokens.color.faint, tokens.color.surface],
  ["faint on background", tokens.color.faint, tokens.color.background],
  ["accent ink on accent", tokens.color.accentInk, tokens.color.accent],
  ...Object.entries(tokens.status).flatMap(([tone, colors]) => [
    [`${tone} text on its soft`, colors.text, colors.soft] as const,
    [`${tone} text on surface`, colors.text, tokens.color.surface] as const,
  ]),
];

describe.each([
  ["light", vercelLight],
  ["dark", vercelDark],
])("the %s theme", (_name, tokens) => {
  it.each(textPairs(tokens))("has readable %s (4.5:1)", (_pair, foreground, background) => {
    expect(contrast(foreground, background)).toBeGreaterThanOrEqual(4.5);
  });
});
