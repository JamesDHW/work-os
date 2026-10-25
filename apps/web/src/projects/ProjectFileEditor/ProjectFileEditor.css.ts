import { style } from "@vanilla-extract/css";

import { vars } from "#web/ui/theme.css.ts";

export const fileText = style({
  minHeight: "24rem",
  width: "100%",
  resize: "vertical",
  padding: vars.space.sm,
  borderRadius: vars.radius.control,
  border: `1px solid ${vars.color.border}`,
  background: vars.color.background,
  color: vars.color.text,
  fontFamily: vars.font.mono,
  fontSize: vars.fontSize.sm,
});
