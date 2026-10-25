import { style } from "@vanilla-extract/css";

import { vars } from "../../ui/theme.css.ts";

export const cardHeader = style({ display: "flex", alignItems: "center", justifyContent: "space-between", gap: vars.space.md, marginBottom: vars.space.xs });

export const connectionList = style({ listStyle: "none", margin: `${vars.space.md} 0 0`, padding: 0, display: "flex", flexDirection: "column", gap: vars.space.sm });

export const connectionRow = style({ display: "flex", alignItems: "center", justifyContent: "space-between", gap: vars.space.md, fontSize: vars.fontSize.sm });

export const connectionMeta = style({ color: vars.color.faint, fontSize: vars.fontSize.xs });

export const connectionActions = style({ display: "flex", gap: vars.space.xs, flexShrink: 0 });

export const outcomeText = style({ display: "block", marginTop: vars.space.xxs, fontSize: vars.fontSize.xs });

export const sourceRow = style({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: vars.space.md,
  marginTop: vars.space.md,
  paddingTop: vars.space.md,
  borderTop: `1px solid ${vars.color.border}`,
  fontSize: vars.fontSize.sm,
  color: vars.color.muted,
});
