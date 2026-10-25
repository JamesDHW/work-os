import { style } from "@vanilla-extract/css";

import { vars } from "../../ui/theme.css.ts";

export const sidePanel = style({
  display: "flex",
  flexDirection: "column",
  minHeight: 0,
  border: `1px solid ${vars.color.border}`,
  borderRadius: vars.radius.card,
  background: vars.color.surface,
  overflow: "hidden",
});

export const panelTabs = style({ padding: `0 ${vars.space.md}` });

export const panelBody = style({ flex: 1, minHeight: 0, overflowY: "auto", padding: vars.space.md, display: "flex", flexDirection: "column", gap: vars.space.md });

export const specSummary = style({ cursor: "pointer", color: vars.color.muted, fontSize: vars.fontSize.sm });

export const specJson = style({
  margin: `${vars.space.sm} 0 0`,
  padding: vars.space.sm,
  maxHeight: "60vh",
  overflow: "auto",
  borderRadius: vars.radius.control,
  background: vars.color.background,
  fontFamily: vars.font.mono,
  fontSize: vars.fontSize.xs,
  whiteSpace: "pre-wrap",
  overflowWrap: "anywhere",
});
