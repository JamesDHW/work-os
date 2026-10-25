import { style } from "@vanilla-extract/css";
import { recipe } from "@vanilla-extract/recipes";

import { vars } from "../../ui/theme.css.ts";

export const inboxList = style({ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column" });

export const rowRecipe = recipe({
  base: {
    display: "flex",
    flexDirection: "column",
    gap: vars.space.xs,
    padding: `${vars.space.md} ${vars.space.lg}`,
    borderBottom: `1px solid ${vars.color.border}`,
    borderLeft: "2px solid transparent",
    color: vars.color.text,
    selectors: { "&:hover": { background: vars.color.hover } },
  },
  variants: {
    isSelected: { true: { background: vars.color.hover, borderLeftColor: vars.color.accent }, false: {} },
    isHandled: { true: { color: vars.color.muted }, false: {} },
  },
});

export const rowTop = style({ display: "flex", alignItems: "center", justifyContent: "space-between", gap: vars.space.sm, fontSize: vars.fontSize.xs, color: vars.color.muted });

export const rowTitle = style({ fontSize: vars.fontSize.sm, fontWeight: vars.fontWeight.medium, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" });

export const rowMeta = style({ display: "flex", alignItems: "center", gap: vars.space.sm, color: vars.color.faint, fontSize: vars.fontSize.xs });

export const handledLabel = style({ padding: `${vars.space.lg} ${vars.space.lg} ${vars.space.sm}` });
