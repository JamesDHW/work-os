import { globalStyle, style } from "@vanilla-extract/css";
import { recipe } from "@vanilla-extract/recipes";

import { vars } from "../theme.css.ts";

export const tableScroll = style({ overflow: "auto", maxWidth: "100%" });

export const table = style({ width: "100%", borderCollapse: "separate", borderSpacing: 0, fontSize: vars.fontSize.sm });

export const headerCell = style({
  position: "sticky",
  top: 0,
  zIndex: 1,
  background: vars.color.surface,
  borderBottom: `1px solid ${vars.color.border}`,
  padding: `${vars.space.sm} ${vars.space.md}`,
  color: vars.color.faint,
  fontSize: vars.fontSize.xs,
  fontWeight: vars.fontWeight.medium,
  textAlign: "left",
  whiteSpace: "nowrap",
});

export const rowRecipe = recipe({
  base: {},
  variants: {
    isInteractive: { true: { cursor: "pointer" }, false: {} },
    isSelected: { true: {}, false: {} },
  },
});

globalStyle(`${rowRecipe.classNames.base}:not(:last-child) > td`, { borderBottom: `1px solid ${vars.color.border}` });

globalStyle(`${rowRecipe.classNames.variants.isInteractive.true}:hover > td, ${rowRecipe.classNames.variants.isSelected.true} > td`, { background: vars.color.hover });

export const cellRecipe = recipe({
  base: { padding: `${vars.space.sm} ${vars.space.md}`, height: "44px", verticalAlign: "middle", color: vars.color.text, whiteSpace: "nowrap" },
  variants: {
    kind: {
      text: {},
      primary: { fontWeight: vars.fontWeight.medium, width: "100%", maxWidth: 0, overflow: "hidden", textOverflow: "ellipsis" },
      mono: { fontFamily: vars.font.mono, fontSize: vars.fontSize.xs, color: vars.color.muted },
      muted: { color: vars.color.muted },
      numeric: { fontVariantNumeric: "tabular-nums", textAlign: "right", color: vars.color.muted },
      shrink: { width: "1%" },
    },
  },
  defaultVariants: { kind: "text" },
});
