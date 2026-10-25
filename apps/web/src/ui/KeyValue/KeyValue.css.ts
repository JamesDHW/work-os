import { style } from "@vanilla-extract/css";
import { recipe } from "@vanilla-extract/recipes";

import { vars } from "../theme.css.ts";

export const keyValue = style({ display: "grid", gridTemplateColumns: "minmax(96px, max-content) minmax(0, 1fr)", gap: `${vars.space.sm} ${vars.space.lg}`, margin: 0, fontSize: vars.fontSize.sm });

export const keyLabel = style({ color: vars.color.faint });

export const valueRecipe = recipe({
  base: { margin: 0, color: vars.color.text, minWidth: 0, overflowWrap: "anywhere" },
  variants: { isMono: { true: { fontFamily: vars.font.mono, fontSize: vars.fontSize.xs, whiteSpace: "pre-wrap" }, false: {} } },
});
export const keyValueEntry = style({ display: "contents" });
