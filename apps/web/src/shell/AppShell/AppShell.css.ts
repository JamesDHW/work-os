import { style } from "@vanilla-extract/css";
import { recipe } from "@vanilla-extract/recipes";

import { vars } from "../../ui/theme.css.ts";
import { BREAKPOINTS } from "../../ui/breakpoints.constants.ts";

export const shellRecipe = recipe({
  base: {
    display: "grid",
    gridTemplateAreas: '"top top" "rail main"',
    gridTemplateRows: `${vars.layout.topBar} minmax(0, 1fr)`,
    gridTemplateColumns: `${vars.layout.sideRail} minmax(0, 1fr)`,
    height: "100%",
    "@media": { [BREAKPOINTS.compact]: { gridTemplateColumns: `${vars.layout.sideRailCollapsed} minmax(0, 1fr)` } },
  },
  variants: {
    isRailCollapsed: { true: { gridTemplateColumns: `${vars.layout.sideRailCollapsed} minmax(0, 1fr)` }, false: {} },
  },
});

export const main = style({
  gridArea: "main",
  minWidth: 0,
  minHeight: 0,
  overflowY: "auto",
  padding: `${vars.space.xl} ${vars.space.xxl}`,
  "@media": { [BREAKPOINTS.compact]: { padding: vars.space.md } },
});

export const mainInner = style({ maxWidth: vars.layout.content, height: "100%", margin: "0 auto" });
