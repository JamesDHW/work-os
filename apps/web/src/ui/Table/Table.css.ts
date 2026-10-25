import { style } from "@vanilla-extract/css";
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
  base: { selectors: { "&:not(:last-child) > td": { borderBottom: `1px solid ${vars.color.border}` } } },
  variants: {
    isInteractive: { true: { cursor: "pointer", selectors: { "&:hover > td": { background: vars.color.hover } } }, false: {} },
    isSelected: { true: { selectors: { "& > td": { background: vars.color.hover } } }, false: {} },
  },
});

export const cellRecipe = recipe({
  base: { padding: `${vars.space.sm} ${vars.space.md}`, height: "44px", verticalAlign: "middle", color: vars.color.text, maxWidth: "0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  variants: {
    kind: {
      text: {},
      primary: { fontWeight: vars.fontWeight.medium, width: "100%" },
      mono: { fontFamily: vars.font.mono, fontSize: vars.fontSize.xs, color: vars.color.muted },
      muted: { color: vars.color.muted },
      numeric: { fontVariantNumeric: "tabular-nums", textAlign: "right", color: vars.color.muted },
      shrink: { width: "1%", maxWidth: "none" },
    },
  },
  defaultVariants: { kind: "text" },
});
