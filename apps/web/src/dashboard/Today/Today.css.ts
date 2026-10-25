import { style } from "@vanilla-extract/css";

import { vars } from "../../ui/theme.css.ts";

export const todayList = style({ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: vars.space.xs });

export const todayRow = style({ display: "flex", gap: vars.space.md, alignItems: "baseline", fontSize: vars.fontSize.sm });

export const todayTime = style({ fontFamily: vars.font.mono, color: vars.color.muted, minWidth: "48px" });

export const eventStrip = style({ listStyle: "none", margin: 0, padding: `0 0 ${vars.space.xs}`, display: "flex", gap: vars.space.sm, overflowX: "auto" });

export const eventCard = style({
  display: "flex",
  flexDirection: "column",
  gap: vars.space.xxs,
  minWidth: "148px",
  maxWidth: "200px",
  padding: `${vars.space.sm} ${vars.space.md}`,
  borderRadius: vars.radius.control,
  border: `1px solid ${vars.color.border}`,
  background: vars.color.surface,
  fontSize: vars.fontSize.sm,
});

export const nextEventCard = style([eventCard, { borderColor: vars.color.accent, boxShadow: `inset 3px 0 0 ${vars.color.accent}` }]);

export const eventTime = style({ fontFamily: vars.font.mono, fontSize: vars.fontSize.xs, color: vars.color.muted });

export const eventTitle = style({ fontWeight: vars.fontWeight.medium, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" });

export const eventOrigin = style({ fontSize: vars.fontSize.xs, color: vars.color.faint, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" });
