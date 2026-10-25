import { style } from "@vanilla-extract/css";

import { vars } from "../../ui/theme.css.ts";

export const runHeader = style({ display: "flex", flexDirection: "column", gap: vars.space.sm, flexShrink: 0 });

export const crumbs = style({ display: "flex", alignItems: "center", gap: vars.space.xs, color: vars.color.faint, fontSize: vars.fontSize.xs });

export const crumbLink = style({ color: vars.color.muted, selectors: { "&:hover": { color: vars.color.text } } });

export const titleRow = style({ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: vars.space.md });

export const runTitle = style({
  margin: 0,
  fontSize: vars.fontSize.xl,
  fontWeight: vars.fontWeight.semibold,
  letterSpacing: vars.letterSpacing.title,
  lineHeight: vars.lineHeight.tight,
  overflow: "hidden",
  textOverflow: "ellipsis",
  display: "-webkit-box",
  WebkitLineClamp: 2,
  WebkitBoxOrient: "vertical",
});

export const metaRow = style({ display: "flex", flexWrap: "wrap", alignItems: "center", gap: vars.space.sm, color: vars.color.muted, fontSize: vars.fontSize.xs });

export const metaSeparator = style({ color: vars.color.borderStrong });
