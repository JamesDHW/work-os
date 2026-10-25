import { style } from "@vanilla-extract/css";

import { BREAKPOINTS } from "../../ui/breakpoints.constants.ts";
import { vars } from "../../ui/theme.css.ts";

export const projectPage = style({ display: "flex", flexDirection: "column", gap: vars.space.lg });

export const projectColumns = style({
  display: "grid",
  gridTemplateColumns: "minmax(0, 2fr) minmax(280px, 1fr)",
  gap: vars.space.lg,
  alignItems: "start",
  "@media": { [BREAKPOINTS.narrow]: { gridTemplateColumns: "minmax(0, 1fr)" } },
});

export const projectColumn = style({ display: "flex", flexDirection: "column", gap: vars.space.lg, minWidth: 0 });

export const standardList = style({ display: "flex", flexWrap: "wrap", gap: vars.space.xs });
