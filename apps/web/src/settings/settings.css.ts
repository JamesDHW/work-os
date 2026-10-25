import { style } from "@vanilla-extract/css";

import { vars } from "#web/ui/theme.css.ts";

export const settingsList = style({ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: vars.space.sm });

export const settingsRow = style({ display: "flex", alignItems: "center", justifyContent: "space-between", gap: vars.space.md, flexWrap: "wrap" });

export const settingsMeta = style({ color: vars.color.faint, fontSize: vars.fontSize.xs });

export const commandText = style({
  margin: 0,
  padding: vars.space.sm,
  background: vars.color.surface,
  borderRadius: vars.radius.sm,
  fontFamily: vars.font.mono,
  fontSize: vars.fontSize.xs,
  overflowWrap: "anywhere",
  whiteSpace: "pre-wrap",
});
