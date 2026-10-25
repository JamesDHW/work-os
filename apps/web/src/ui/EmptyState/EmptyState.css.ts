import { style } from "@vanilla-extract/css";

import { vars } from "../theme.css.ts";

export const emptyState = style({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  gap: vars.space.md,
  padding: `${vars.space.xl} ${vars.space.lg}`,
  color: vars.color.muted,
  fontSize: vars.fontSize.sm,
  textAlign: "center",
});
