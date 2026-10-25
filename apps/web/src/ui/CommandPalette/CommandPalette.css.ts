import { style } from "@vanilla-extract/css";
import { recipe } from "@vanilla-extract/recipes";

import { vars } from "../theme.css.ts";

export const paletteOverlay = style({ position: "fixed", inset: 0, background: vars.color.overlay, zIndex: 40 });

export const palette = style({
  position: "fixed",
  top: "14vh",
  left: "50%",
  transform: "translateX(-50%)",
  zIndex: 41,
  width: `min(${vars.layout.palette}, calc(100vw - ${vars.space.xxl}))`,
  background: vars.color.surface,
  border: `1px solid ${vars.color.border}`,
  borderRadius: vars.radius.card,
  boxShadow: vars.shadow.overlay,
  overflow: "hidden",
});

export const paletteInput = style({
  width: "100%",
  height: "48px",
  padding: `0 ${vars.space.lg}`,
  border: "none",
  borderBottom: `1px solid ${vars.color.border}`,
  outline: "none",
  background: "transparent",
  color: vars.color.text,
  font: "inherit",
  fontSize: vars.fontSize.md,
  selectors: { "&::placeholder": { color: vars.color.faint } },
});

export const paletteList = style({ listStyle: "none", margin: 0, padding: vars.space.xs, maxHeight: "50vh", overflowY: "auto" });

export const paletteGroup = style({ padding: `${vars.space.sm} ${vars.space.sm} ${vars.space.xs}`, color: vars.color.faint, fontSize: vars.fontSize.micro, letterSpacing: vars.letterSpacing.label, textTransform: "uppercase" });

export const paletteItemRecipe = recipe({
  base: {
    display: "flex",
    alignItems: "center",
    gap: vars.space.sm,
    width: "100%",
    height: "36px",
    padding: `0 ${vars.space.sm}`,
    border: "none",
    borderRadius: vars.radius.control,
    background: "transparent",
    color: vars.color.text,
    font: "inherit",
    fontSize: vars.fontSize.sm,
    textAlign: "left",
    cursor: "pointer",
  },
  variants: { isActive: { true: { background: vars.color.hover }, false: {} } },
});

export const paletteHint = style({ marginLeft: "auto", color: vars.color.faint, fontSize: vars.fontSize.xs, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" });

export const paletteEmpty = style({ padding: vars.space.lg, color: vars.color.muted, fontSize: vars.fontSize.sm, textAlign: "center" });
