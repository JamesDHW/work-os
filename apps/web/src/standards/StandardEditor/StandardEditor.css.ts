import { style } from "@vanilla-extract/css";
import { recipe } from "@vanilla-extract/recipes";

import { BREAKPOINTS } from "../../ui/breakpoints.constants.ts";
import { vars } from "../../ui/theme.css.ts";

export const editorPage = style({ display: "flex", flexDirection: "column", gap: vars.space.lg, height: "100%", minHeight: 0, "@media": { [BREAKPOINTS.narrow]: { height: "auto" } } });

export const editorColumns = style({
  flex: 1,
  minHeight: 0,
  display: "grid",
  gridTemplateColumns: "minmax(320px, 2fr) minmax(0, 3fr)",
  gap: vars.space.lg,
  "@media": { [BREAKPOINTS.narrow]: { gridTemplateColumns: "minmax(0, 1fr)" } },
});

export const formColumn = style({ minHeight: 0, overflowY: "auto", display: "flex", flexDirection: "column", gap: vars.space.lg });

export const documentColumn = style({ minHeight: 0, display: "flex", flexDirection: "column", gap: vars.space.sm, border: `1px solid ${vars.color.border}`, borderRadius: vars.radius.card, background: vars.color.surface, padding: vars.space.md });

export const documentField = style({ flex: 1, minHeight: "320px", display: "flex" });

export const documentFooter = style({ display: "flex", justifyContent: "space-between", alignItems: "center", gap: vars.space.sm, color: vars.color.faint, fontSize: vars.fontSize.xs });

export const lineCountRecipe = recipe({
  base: { fontFamily: vars.font.mono },
  variants: { isOverBudget: { true: { color: vars.status.warning.text }, false: {} } },
});

export const autonomyExplanation = style({ margin: 0, color: vars.color.muted, fontSize: vars.fontSize.xs });

export const capabilityRow = style({ display: "flex", flexWrap: "wrap", gap: vars.space.xs, alignItems: "center" });
export const scheduleList = style({ display: "flex", flexDirection: "column", gap: vars.space.xs, margin: 0, padding: 0, listStyle: "none" });
