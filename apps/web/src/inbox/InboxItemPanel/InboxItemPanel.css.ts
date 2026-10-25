import { style } from "@vanilla-extract/css";
import { recipe } from "@vanilla-extract/recipes";

import { vars } from "../../ui/theme.css.ts";

export const panelRecipe = recipe({
  base: { display: "flex", flexDirection: "column", minWidth: 0 },
  variants: {
    variant: {
      detail: { gap: vars.space.lg, padding: vars.space.xl },
      card: { gap: vars.space.md, padding: vars.space.lg, border: `1px solid ${vars.color.border}`, borderRadius: vars.radius.card, background: vars.color.surface },
    },
  },
});

export const panelHeader = style({ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: vars.space.md, flexWrap: "wrap" });

export const panelTitles = style({ display: "flex", flexDirection: "column", gap: vars.space.xs, minWidth: 0, flex: "1 1 240px" });

export const panelTitle = style({ margin: 0, fontSize: vars.fontSize.lg, fontWeight: vars.fontWeight.semibold, overflowWrap: "anywhere" });

export const panelMeta = style({ display: "flex", flexWrap: "wrap", alignItems: "center", gap: vars.space.sm, color: vars.color.muted, fontSize: vars.fontSize.xs });

export const panelActions = style({ display: "flex", flexWrap: "wrap", gap: vars.space.sm });

export const argumentList = style({
  margin: 0,
  padding: vars.space.md,
  background: vars.color.background,
  border: `1px solid ${vars.color.border}`,
  borderRadius: vars.radius.control,
  fontFamily: vars.font.mono,
  fontSize: vars.fontSize.xs,
  color: vars.color.muted,
  whiteSpace: "pre-wrap",
  overflowWrap: "anywhere",
});
