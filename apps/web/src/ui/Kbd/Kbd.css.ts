import { style } from "@vanilla-extract/css";

import { vars } from "../theme.css.ts";

export const kbd = style({
  display: "inline-flex",
  alignItems: "center",
  minWidth: "20px",
  height: "20px",
  padding: `0 ${vars.space.xs}`,
  justifyContent: "center",
  border: `1px solid ${vars.color.border}`,
  borderRadius: vars.radius.sm,
  background: vars.color.raised,
  color: vars.color.muted,
  fontSize: vars.fontSize.micro,
  fontFamily: vars.font.mono,
});
