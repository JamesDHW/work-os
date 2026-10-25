import { style } from "@vanilla-extract/css";

import { vars } from "../theme.css.ts";

export const errorNotice = style({
  margin: 0,
  background: vars.status.danger.soft,
  color: vars.status.danger.text,
  border: `1px solid ${vars.status.danger.base}`,
  borderRadius: vars.radius.control,
  padding: `${vars.space.sm} ${vars.space.md}`,
  fontSize: vars.fontSize.sm,
});
