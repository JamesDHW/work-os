import { style } from "@vanilla-extract/css";

import { vars } from "../../ui/theme.css.ts";

export const meta = style({ color: vars.color.faint, fontSize: vars.fontSize.xs });

export const title = style({ fontWeight: 600, fontSize: vars.fontSize.lg });

export const argumentList = style({
  margin: 0,
  padding: vars.space.sm,
  background: vars.color.surface,
  borderRadius: vars.radius.sm,
  fontFamily: vars.font.mono,
  fontSize: vars.fontSize.xs,
  whiteSpace: "pre-wrap",
  overflowWrap: "anywhere",
});
