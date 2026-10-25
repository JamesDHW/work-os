import { style } from "@vanilla-extract/css";
import { recipe } from "@vanilla-extract/recipes";

import { BREAKPOINTS } from "../../ui/breakpoints.constants.ts";
import { vars } from "../../ui/theme.css.ts";

export const wizard = style({
  display: "grid",
  gridTemplateColumns: `${vars.layout.subNavigation} minmax(0, 1fr)`,
  gap: vars.space.xl,
  alignItems: "start",
  "@media": { [BREAKPOINTS.narrow]: { gridTemplateColumns: "minmax(0, 1fr)" } },
});

export const rail = style({ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: vars.space.xxs });

export const railStepRecipe = recipe({
  base: {
    display: "flex",
    alignItems: "center",
    gap: vars.space.sm,
    width: "100%",
    padding: `${vars.space.sm} ${vars.space.sm}`,
    border: "none",
    borderRadius: vars.radius.control,
    background: "transparent",
    color: vars.color.muted,
    fontSize: vars.fontSize.sm,
    textAlign: "left",
    cursor: "pointer",
    selectors: { "&:hover": { background: vars.color.hover, color: vars.color.text } },
  },
  variants: { isCurrent: { true: { background: vars.color.raised, color: vars.color.text }, false: {} } },
});

export const stepBody = style({ display: "flex", flexDirection: "column", gap: vars.space.lg, minWidth: 0, maxWidth: vars.layout.readable });

export const stepActions = style({ display: "flex", gap: vars.space.sm, justifyContent: "flex-end" });

export const starterList = style({ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: vars.space.sm });

export const starterRow = style({ display: "flex", alignItems: "center", justifyContent: "space-between", gap: vars.space.md });
