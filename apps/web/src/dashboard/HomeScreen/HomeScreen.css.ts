import { style } from "@vanilla-extract/css";

import { BREAKPOINTS } from "../../ui/breakpoints.constants.ts";
import { vars } from "../../ui/theme.css.ts";

// Like the run page: a fixed-height page whose two columns scroll on their own.
export const homePage = style({ display: "flex", flexDirection: "column", gap: vars.space.lg, height: "100%", minHeight: 0, "@media": { [BREAKPOINTS.narrow]: { height: "auto" } } });

export const homeBody = style({
  flex: 1,
  minHeight: 0,
  display: "grid",
  gridTemplateColumns: "minmax(0, 3fr) minmax(320px, 2fr)",
  gap: vars.space.xl,
  "@media": { [BREAKPOINTS.narrow]: { gridTemplateColumns: "minmax(0, 1fr)" } },
});

export const sideColumn = style({ display: "flex", flexDirection: "column", gap: vars.space.xl, minHeight: 0, overflowY: "auto", paddingRight: vars.space.xs });

export const sideSection = style({ display: "flex", flexDirection: "column", gap: vars.space.sm });
