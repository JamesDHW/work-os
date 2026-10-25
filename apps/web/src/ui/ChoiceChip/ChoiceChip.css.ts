import { recipe } from "@vanilla-extract/recipes";

import { vars } from "../theme.css.ts";

export const choiceChipRecipe = recipe({
  base: {
    display: "inline-flex",
    alignItems: "center",
    gap: vars.space.xs,
    border: `1px solid ${vars.color.borderStrong}`,
    borderRadius: vars.radius.control,
    padding: `${vars.space.xs} ${vars.space.md}`,
    background: "transparent",
    color: vars.color.muted,
    font: "inherit",
    fontSize: vars.fontSize.xs,
    cursor: "pointer",
    selectors: { "&:hover": { color: vars.color.text, borderColor: vars.color.faint }, "&:disabled": { opacity: 0.5, cursor: "default" } },
  },
  variants: {
    isSelected: {
      true: { background: vars.color.accentSoft, borderColor: vars.color.accent, color: vars.color.text },
      false: {},
    },
  },
});
