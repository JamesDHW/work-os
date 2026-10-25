import { style } from "@vanilla-extract/css";

import { vars } from "../theme.css.ts";

// Above sticky table headers (1), below menus (30) so a menu inside a dialog shows, and below toasts (50).
export const overlay = style({ position: "fixed", inset: 0, background: vars.color.overlay, zIndex: 20 });

export const content = style({
  position: "fixed",
  zIndex: 21,
  top: "12vh",
  left: "50%",
  transform: "translateX(-50%)",
  width: `min(${vars.layout.dialog}, calc(100vw - ${vars.space.xxl}))`,
  maxHeight: "76vh",
  overflowY: "auto",
  background: vars.color.surface,
  border: `1px solid ${vars.color.border}`,
  borderRadius: vars.radius.card,
  padding: vars.space.xl,
  boxShadow: vars.shadow.overlay,
  display: "flex",
  flexDirection: "column",
  gap: vars.space.lg,
});

export const dialogTitle = style({ margin: 0, fontSize: vars.fontSize.lg, fontWeight: vars.fontWeight.semibold });

export const dialogDescription = style({ margin: 0, color: vars.color.muted, fontSize: vars.fontSize.sm });
