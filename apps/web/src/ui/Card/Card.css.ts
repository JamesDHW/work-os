import { recipe } from "@vanilla-extract/recipes";

import { vars } from "../theme.css.ts";

export const cardRecipe = recipe({
  base: {
    background: vars.color.surface,
    border: `1px solid ${vars.color.border}`,
    borderRadius: vars.radius.card,
    display: "flex",
    flexDirection: "column",
    gap: vars.space.md,
    minWidth: 0,
  },
  variants: {
    padding: { regular: { padding: vars.space.lg }, none: { padding: 0, overflow: "hidden" } },
  },
  defaultVariants: { padding: "regular" },
});
