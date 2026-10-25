import { style } from "@vanilla-extract/css";

import { vars } from "#web/ui/theme.css.ts";

export const packageHeader = style({ display: "flex", flexWrap: "wrap", alignItems: "center", gap: vars.space.sm });

export const packageName = style({ fontSize: vars.fontSize.md, fontWeight: 600, margin: 0 });

export const packageDirectory = style({ fontFamily: vars.font.mono, fontSize: vars.fontSize.sm, color: vars.color.muted, overflowWrap: "anywhere" });

export const problemList = style({ margin: 0, paddingLeft: vars.space.lg, color: vars.status.danger.text, fontSize: vars.fontSize.sm });

export const manifestText = style({
  margin: 0,
  padding: vars.space.sm,
  borderRadius: vars.radius.control,
  background: vars.color.background,
  fontFamily: vars.font.mono,
  fontSize: vars.fontSize.sm,
  whiteSpace: "pre-wrap",
});

export const packageActions = style({ display: "flex", gap: vars.space.xs, marginLeft: "auto" });
