import { style } from "@vanilla-extract/css";
import { recipe } from "@vanilla-extract/recipes";

import { vars } from "../theme.css.ts";

export const switchRecipe = recipe({
  base: {
    position: "relative",
    width: "32px",
    height: "18px",
    flexShrink: 0,
    padding: 0,
    border: `1px solid ${vars.color.borderStrong}`,
    borderRadius: vars.radius.full,
    background: vars.color.raised,
    cursor: "pointer",
    transition: `background ${vars.motion.fast}`,
    selectors: { "&:disabled": { opacity: 0.5, cursor: "default" } },
  },
  variants: { isOn: { true: { background: vars.color.accent, borderColor: vars.color.accent }, false: {} } },
});

export const thumbRecipe = recipe({
  base: {
    position: "absolute",
    top: "1px",
    left: "1px",
    width: "14px",
    height: "14px",
    borderRadius: vars.radius.full,
    background: vars.color.text,
    transition: `transform ${vars.motion.fast}`,
  },
  variants: { isOn: { true: { transform: "translateX(14px)", background: vars.color.accentInk }, false: {} } },
});
