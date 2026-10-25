import { style } from "@vanilla-extract/css";
import { recipe } from "@vanilla-extract/recipes";

import { vars } from "../theme.css.ts";

export const segmentedControl = style({
  display: "inline-flex",
  padding: vars.space.xxs,
  gap: vars.space.xxs,
  border: `1px solid ${vars.color.border}`,
  borderRadius: vars.radius.control,
  background: vars.color.background,
  maxWidth: "100%",
  overflowX: "auto",
});

export const segmentRecipe = recipe({
  base: {
    height: "26px",
    padding: `0 ${vars.space.md}`,
    border: "none",
    borderRadius: vars.radius.sm,
    background: "transparent",
    color: vars.color.muted,
    font: "inherit",
    fontSize: vars.fontSize.sm,
    cursor: "pointer",
    whiteSpace: "nowrap",
    selectors: { "&:hover": { color: vars.color.text }, "&:disabled": { opacity: 0.5, cursor: "default" } },
  },
  variants: { isActive: { true: { background: vars.color.raised, color: vars.color.text, boxShadow: `0 0 0 1px ${vars.color.borderStrong}` }, false: {} } },
});
