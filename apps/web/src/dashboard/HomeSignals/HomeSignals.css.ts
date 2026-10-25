import { style } from "@vanilla-extract/css";

import { vars } from "#web/ui/theme.css.ts";

export const signalList = style({ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: vars.space.xs });

export const signalRow = style({
  display: "flex",
  flexDirection: "column",
  gap: vars.space.xxs,
  padding: `${vars.space.sm} ${vars.space.md}`,
  borderRadius: vars.radius.control,
  border: `1px solid ${vars.color.border}`,
  background: vars.color.surface,
  fontSize: vars.fontSize.sm,
  minWidth: 0,
});

export const signalMeta = style({ display: "flex", justifyContent: "space-between", gap: vars.space.sm, color: vars.color.faint, fontSize: vars.fontSize.xs });

export const signalTitle = style({ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" });

export const signalDetail = style({ color: vars.color.muted, fontSize: vars.fontSize.xs });
