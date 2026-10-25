import { style } from "@vanilla-extract/css";
import { recipe } from "@vanilla-extract/recipes";

import { BREAKPOINTS } from "#web/ui/breakpoints.constants.ts";
import { vars } from "#web/ui/theme.css.ts";

export const definitionColumns = style({
  display: "grid",
  gridTemplateColumns: "minmax(240px, 1fr) minmax(0, 2fr)",
  gap: vars.space.xl,
  alignItems: "start",
  "@media": { [BREAKPOINTS.narrow]: { gridTemplateColumns: "minmax(0, 1fr)" } },
});

export const definitionList = style({
  listStyle: "none",
  margin: 0,
  padding: 0,
  display: "flex",
  flexDirection: "column",
  gap: vars.space.xs,
});

export const definitionRecipe = recipe({
  base: {
    display: "flex",
    flexDirection: "column",
    gap: vars.space.xxs,
    width: "100%",
    textAlign: "left",
    padding: `${vars.space.sm} ${vars.space.md}`,
    borderRadius: vars.radius.control,
    border: `1px solid ${vars.color.border}`,
    background: vars.color.surface,
    color: vars.color.text,
    font: "inherit",
    fontSize: vars.fontSize.sm,
    cursor: "pointer",
  },
  variants: {
    isSelected: { true: { borderColor: vars.color.accent }, false: {} },
  },
});
