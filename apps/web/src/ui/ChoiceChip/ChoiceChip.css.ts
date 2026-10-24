import { recipe } from "@vanilla-extract/recipes";

import { vars } from "../theme.css.ts";

export const choiceChipRecipe = recipe({
  base: {
    display: "inline-flex",
    alignItems: "center",
    gap: vars.space.xs,
    border: `1px solid ${vars.color.line2}`,
    borderRadius: vars.radius.md,
    padding: `${vars.space.xs} ${vars.space.md}`,
    background: "transparent",
    color: vars.color.ink2,
    font: "inherit",
    fontSize: vars.size.small,
    cursor: "pointer",
    selectors: { "&:hover": { color: vars.color.ink, borderColor: vars.color.ink3 }, "&:disabled": { opacity: 0.5, cursor: "default" } },
  },
  variants: {
    isSelected: {
      true: { background: vars.color.accentSoft, borderColor: vars.color.accent, color: vars.color.ink },
      false: {},
    },
  },
});
