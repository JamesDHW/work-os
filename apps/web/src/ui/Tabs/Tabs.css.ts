import { style } from "@vanilla-extract/css";
import { recipe } from "@vanilla-extract/recipes";

import { vars } from "../theme.css.ts";

export const tabList = style({ display: "flex", gap: vars.space.xs, borderBottom: `1px solid ${vars.color.border}`, overflowX: "auto", flexShrink: 0 });

export const tabRecipe = recipe({
  base: {
    display: "inline-flex",
    alignItems: "center",
    gap: vars.space.xs,
    height: vars.layout.control,
    padding: `0 ${vars.space.sm}`,
    marginBottom: "-1px",
    background: "transparent",
    border: "none",
    borderBottom: "2px solid transparent",
    color: vars.color.muted,
    font: "inherit",
    fontSize: vars.fontSize.sm,
    cursor: "pointer",
    whiteSpace: "nowrap",
    selectors: { "&:hover": { color: vars.color.text } },
  },
  variants: { isActive: { true: { color: vars.color.text, borderBottomColor: vars.color.text }, false: {} } },
});

export const tabCount = style({ color: vars.color.faint, fontFamily: vars.font.mono, fontSize: vars.fontSize.xs });
