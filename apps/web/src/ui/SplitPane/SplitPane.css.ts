import { style } from "@vanilla-extract/css";
import { recipe } from "@vanilla-extract/recipes";

import { vars } from "../theme.css.ts";
import { BREAKPOINTS } from "../breakpoints.constants.ts";

export const splitPane = style({
  display: "grid",
  gridTemplateColumns: `${vars.layout.listPane} minmax(0, 1fr)`,
  height: "100%",
  minHeight: 0,
  border: `1px solid ${vars.color.border}`,
  borderRadius: vars.radius.card,
  background: vars.color.surface,
  overflow: "hidden",
  "@media": { [BREAKPOINTS.narrow]: { gridTemplateColumns: "minmax(0, 1fr)" } },
});

export const paneRecipe = recipe({
  base: { minHeight: 0, minWidth: 0, overflowY: "auto", display: "flex", flexDirection: "column" },
  variants: {
    side: { list: { borderRight: `1px solid ${vars.color.border}` }, detail: {} },
    isHiddenWhenNarrow: { true: { "@media": { [BREAKPOINTS.narrow]: { display: "none" } } }, false: {} },
  },
});
