import { style } from "@vanilla-extract/css";

import { vars } from "../../ui/theme.css.ts";

export const sideRail = style({
  gridArea: "rail",
  display: "flex",
  flexDirection: "column",
  gap: vars.space.lg,
  padding: vars.space.sm,
  borderRight: `1px solid ${vars.color.border}`,
  background: vars.color.background,
  overflowY: "auto",
  minHeight: 0,
});

export const railGroup = style({ display: "flex", flexDirection: "column", gap: vars.space.xxs });

export const railGroupLabel = style({
  padding: `${vars.space.xs} ${vars.space.sm}`,
  color: vars.color.faint,
  fontSize: vars.fontSize.micro,
  letterSpacing: vars.letterSpacing.label,
  textTransform: "uppercase",
});

export const railFooter = style({ marginTop: "auto", display: "flex" });
