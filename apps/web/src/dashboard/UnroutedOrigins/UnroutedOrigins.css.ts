import { style } from "@vanilla-extract/css";

import { vars } from "../../ui/theme.css.ts";

export const originList = style({ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: vars.space.xs });

export const originRow = style({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: vars.space.sm,
  padding: `${vars.space.sm} ${vars.space.md}`,
  borderRadius: vars.radius.control,
  border: `1px solid ${vars.color.border}`,
  background: vars.color.surface,
  fontSize: vars.fontSize.sm,
});

export const originText = style({ display: "flex", flexDirection: "column", gap: vars.space.xxs, minWidth: 0 });

export const originDetail = style({ color: vars.color.faint, fontSize: vars.fontSize.xs, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" });
