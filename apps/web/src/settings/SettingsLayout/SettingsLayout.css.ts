import { style } from "@vanilla-extract/css";

import { BREAKPOINTS } from "../../ui/breakpoints.constants.ts";
import { vars } from "../../ui/theme.css.ts";

export const settingsLayout = style({
  display: "grid",
  gridTemplateColumns: `${vars.layout.subNavigation} minmax(0, 1fr)`,
  gap: vars.space.xl,
  alignItems: "start",
  "@media": { [BREAKPOINTS.narrow]: { gridTemplateColumns: "minmax(0, 1fr)", gap: vars.space.lg } },
});

export const subNavigation = style({
  position: "sticky",
  top: 0,
  display: "flex",
  flexDirection: "column",
  gap: vars.space.xxs,
  "@media": { [BREAKPOINTS.narrow]: { position: "static", flexDirection: "row", flexWrap: "wrap" } },
});

export const subNavigationLink = style({
  display: "flex",
  alignItems: "center",
  gap: vars.space.sm,
  height: vars.layout.control,
  padding: `0 ${vars.space.sm}`,
  borderRadius: vars.radius.control,
  color: vars.color.muted,
  fontSize: vars.fontSize.sm,
  selectors: { "&:hover": { background: vars.color.hover, color: vars.color.text }, '&[data-status="active"]': { background: vars.color.raised, color: vars.color.text } },
});

export const sectionContent = style({ display: "flex", flexDirection: "column", gap: vars.space.lg, minWidth: 0, maxWidth: vars.layout.readable });
