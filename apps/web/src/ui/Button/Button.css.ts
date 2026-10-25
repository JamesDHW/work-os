import { recipe } from "@vanilla-extract/recipes";

import { vars } from "../theme.css.ts";

export const buttonRecipe = recipe({
  base: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: vars.space.xs,
    flexShrink: 0,
    height: vars.layout.control,
    padding: `0 ${vars.space.md}`,
    border: "1px solid transparent",
    borderRadius: vars.radius.control,
    font: "inherit",
    fontSize: vars.fontSize.sm,
    fontWeight: vars.fontWeight.medium,
    whiteSpace: "nowrap",
    cursor: "pointer",
    transition: `background ${vars.motion.fast}, border-color ${vars.motion.fast}, color ${vars.motion.fast}`,
    selectors: { "&:disabled": { opacity: 0.5, cursor: "default" } },
  },
  variants: {
    tone: {
      primary: { background: vars.color.accent, color: vars.color.accentInk, selectors: { "&:hover:not(:disabled)": { background: vars.color.accentHover } } },
      secondary: {
        background: vars.color.surface,
        borderColor: vars.color.border,
        color: vars.color.text,
        selectors: { "&:hover:not(:disabled)": { background: vars.color.hover, borderColor: vars.color.borderStrong } },
      },
      danger: {
        background: vars.color.surface,
        borderColor: vars.color.border,
        color: vars.status.danger.text,
        selectors: { "&:hover:not(:disabled)": { background: vars.status.danger.soft, borderColor: vars.status.danger.base } },
      },
      ghost: { background: "transparent", color: vars.color.muted, selectors: { "&:hover:not(:disabled)": { background: vars.color.hover, color: vars.color.text } } },
    },
    size: {
      regular: {},
      small: { height: vars.layout.controlSmall, padding: `0 ${vars.space.sm}`, fontSize: vars.fontSize.xs },
      icon: { width: vars.layout.control, padding: 0 },
    },
  },
  defaultVariants: { tone: "secondary", size: "regular" },
});
