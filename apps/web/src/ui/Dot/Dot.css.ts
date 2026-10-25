import { keyframes } from "@vanilla-extract/css";
import { recipe } from "@vanilla-extract/recipes";

import { vars } from "../theme.css.ts";

const pulse = keyframes({ "0%, 100%": { opacity: 1 }, "50%": { opacity: 0.35 } });

export const dotRecipe = recipe({
  base: { display: "inline-block", flexShrink: 0, width: vars.layout.dot, height: vars.layout.dot, borderRadius: vars.radius.full },
  variants: {
    tone: {
      success: { background: vars.status.success.base },
      warning: { background: vars.status.warning.base },
      danger: { background: vars.status.danger.base },
      info: { background: vars.status.info.base },
      neutral: { background: vars.status.neutral.base },
    },
    isPulsing: { true: { animation: `${pulse} 1.6s ease-in-out infinite` }, false: {} },
  },
  defaultVariants: { tone: "neutral", isPulsing: false },
});
