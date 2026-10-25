import { style } from "@vanilla-extract/css";
import { recipe } from "@vanilla-extract/recipes";

import { vars } from "../theme.css.ts";

export const toastViewport = style({
  position: "fixed",
  right: vars.space.lg,
  bottom: vars.space.lg,
  zIndex: 50,
  display: "flex",
  flexDirection: "column",
  gap: vars.space.sm,
  width: `min(360px, calc(100vw - ${vars.space.xxl}))`,
  pointerEvents: "none",
});

export const toastRecipe = recipe({
  base: {
    display: "flex",
    alignItems: "flex-start",
    gap: vars.space.sm,
    padding: `${vars.space.md} ${vars.space.md}`,
    background: vars.color.surface,
    border: `1px solid ${vars.color.border}`,
    borderRadius: vars.radius.card,
    boxShadow: vars.shadow.overlay,
    color: vars.color.text,
    fontSize: vars.fontSize.sm,
    pointerEvents: "auto",
  },
  variants: { tone: { info: {}, success: { borderColor: vars.status.success.base }, danger: { borderColor: vars.status.danger.base } } },
});

export const toastMessage = style({ flex: 1, minWidth: 0, overflowWrap: "anywhere" });
