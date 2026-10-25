import { style } from "@vanilla-extract/css";

import { vars } from "../../ui/theme.css.ts";
import { BREAKPOINTS } from "../../ui/breakpoints.constants.ts";

export const topBar = style({
  gridArea: "top",
  display: "flex",
  alignItems: "center",
  gap: vars.space.md,
  padding: `0 ${vars.space.md}`,
  borderBottom: `1px solid ${vars.color.border}`,
  background: vars.color.background,
  minWidth: 0,
});

export const scope = style({ display: "flex", alignItems: "center", gap: vars.space.xs, minWidth: 0, flexShrink: 1 });

export const brandMark = style({
  width: "20px",
  height: "20px",
  flexShrink: 0,
  borderRadius: vars.radius.sm,
  background: `linear-gradient(135deg, ${vars.color.text}, ${vars.color.faint})`,
});

export const scopeSeparator = style({ color: vars.color.borderStrong, fontSize: vars.fontSize.lg, userSelect: "none" });

export const scopeButton = style({
  display: "inline-flex",
  alignItems: "center",
  gap: vars.space.xs,
  minWidth: 0,
  maxWidth: "220px",
  height: "28px",
  padding: `0 ${vars.space.sm}`,
  border: "none",
  borderRadius: vars.radius.control,
  background: "transparent",
  color: vars.color.text,
  font: "inherit",
  fontSize: vars.fontSize.sm,
  fontWeight: vars.fontWeight.medium,
  cursor: "pointer",
  selectors: { "&:hover": { background: vars.color.hover } },
});

export const scopeName = style({ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" });

export const searchButton = style({
  display: "flex",
  alignItems: "center",
  gap: vars.space.sm,
  flex: "0 1 320px",
  marginLeft: "auto",
  height: vars.layout.control,
  padding: `0 ${vars.space.sm}`,
  border: `1px solid ${vars.color.border}`,
  borderRadius: vars.radius.control,
  background: vars.color.surface,
  color: vars.color.faint,
  font: "inherit",
  fontSize: vars.fontSize.sm,
  cursor: "pointer",
  selectors: { "&:hover": { borderColor: vars.color.borderStrong, color: vars.color.muted } },
  "@media": { [BREAKPOINTS.compact]: { flex: "0 0 auto" } },
});

export const searchLabel = style({ flex: 1, textAlign: "left", "@media": { [BREAKPOINTS.compact]: { display: "none" } } });

export const actions = style({ display: "flex", alignItems: "center", gap: vars.space.sm });

export const pendingChip = style({
  display: "inline-flex",
  alignItems: "center",
  gap: vars.space.xs,
  height: "28px",
  padding: `0 ${vars.space.sm}`,
  border: `1px solid ${vars.color.border}`,
  borderRadius: vars.radius.full,
  color: vars.color.muted,
  fontSize: vars.fontSize.xs,
  whiteSpace: "nowrap",
  selectors: { "&:hover": { color: vars.color.text, borderColor: vars.color.borderStrong } },
});
