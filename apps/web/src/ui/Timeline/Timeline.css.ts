import { style } from "@vanilla-extract/css";

import { vars } from "../theme.css.ts";

export const timeline = style({ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column" });

export const timelineItem = style({
  display: "grid",
  gridTemplateColumns: `${vars.layout.dot} minmax(0, 1fr) auto`,
  alignItems: "baseline",
  gap: vars.space.md,
  padding: `${vars.space.sm} 0`,
  fontSize: vars.fontSize.sm,
  selectors: { "&:not(:last-child)": { borderBottom: `1px solid ${vars.color.border}` } },
});

export const timelineTitle = style({ color: vars.color.text, minWidth: 0, overflowWrap: "anywhere" });

export const timelineDetail = style({ display: "block", color: vars.color.muted, fontSize: vars.fontSize.xs });

export const timelineTime = style({ color: vars.color.faint, fontSize: vars.fontSize.xs });
