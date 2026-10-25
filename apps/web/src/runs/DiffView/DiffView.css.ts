import { style } from "@vanilla-extract/css";
import { recipe } from "@vanilla-extract/recipes";

import { vars } from "../../ui/theme.css.ts";

export const diffView = style({
  margin: 0,
  padding: vars.space.sm,
  background: vars.color.surface,
  border: `1px solid ${vars.color.border}`,
  borderRadius: vars.radius.control,
  fontFamily: vars.font.mono,
  fontSize: vars.fontSize.xs,
  overflow: "auto",
  maxHeight: "560px",
});

export const diffLineRecipe = recipe({
  base: { display: "block", whiteSpace: "pre", minHeight: "1.4em" },
  variants: {
    kind: {
      header: { color: vars.color.faint, fontWeight: 600 },
      hunk: { color: vars.status.info.base },
      added: { background: vars.status.success.soft, color: vars.status.success.base },
      removed: { background: vars.status.danger.soft, color: vars.status.danger.base },
      context: { color: vars.color.muted },
    },
  },
});
