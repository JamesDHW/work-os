import { recipe } from "@vanilla-extract/recipes";

import { vars } from "../theme.css.ts";

export const chipRecipe = recipe({
  base: {
    display: "inline-flex",
    alignItems: "center",
    gap: vars.space.xs,
    maxWidth: "100%",
    height: vars.layout.controlSmall,
    padding: `0 ${vars.space.sm}`,
    border: `1px solid ${vars.color.border}`,
    borderRadius: vars.radius.control,
    background: vars.color.raised,
    color: vars.color.muted,
    fontSize: vars.fontSize.xs,
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  variants: {
    isMono: { true: { fontFamily: vars.font.mono }, false: {} },
    tone: {
      neutral: {},
      accent: { color: vars.status.info.text, borderColor: vars.status.info.soft, background: vars.status.info.soft },
      warning: { color: vars.status.warning.text, borderColor: vars.status.warning.soft, background: vars.status.warning.soft },
      danger: { color: vars.status.danger.text, borderColor: vars.status.danger.soft, background: vars.status.danger.soft },
      success: { color: vars.status.success.text, borderColor: vars.status.success.soft, background: vars.status.success.soft },
    },
  },
  defaultVariants: { isMono: false, tone: "neutral" },
});
