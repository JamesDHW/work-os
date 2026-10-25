import { style } from "@vanilla-extract/css";

import { vars } from "../../ui/theme.css.ts";

export const previewBox = style({
  display: "flex",
  flexDirection: "column",
  gap: vars.space.xs,
  padding: vars.space.md,
  borderRadius: vars.radius.control,
  background: vars.color.surface,
  border: `1px solid ${vars.color.border}`,
  fontSize: vars.fontSize.sm,
});

export const previewLabel = style({ color: vars.color.faint, fontSize: vars.fontSize.xs });

export const previewPrompt = style({ margin: 0, whiteSpace: "pre-wrap", fontFamily: vars.font.mono, fontSize: vars.fontSize.xs, color: vars.color.muted });

export const chipRow = style({ display: "flex", flexWrap: "wrap", gap: vars.space.xs });

export const problemText = style({ color: vars.status.danger.text, fontSize: vars.fontSize.xs });
