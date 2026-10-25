import { style } from "@vanilla-extract/css";

import { vars } from "../theme.css.ts";

export const sectionLabel = style({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: vars.space.sm,
  margin: 0,
  color: vars.color.faint,
  fontSize: vars.fontSize.micro,
  fontWeight: vars.fontWeight.medium,
  letterSpacing: vars.letterSpacing.label,
  textTransform: "uppercase",
});

export const sectionCount = style({ fontFamily: vars.font.mono, letterSpacing: 0 });
