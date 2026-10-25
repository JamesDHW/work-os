import { style } from "@vanilla-extract/css";

import { vars } from "../theme.css.ts";

export const statusBadge = style({
  display: "inline-flex",
  alignItems: "center",
  gap: vars.space.sm,
  color: vars.color.text,
  fontSize: vars.fontSize.sm,
  whiteSpace: "nowrap",
});
