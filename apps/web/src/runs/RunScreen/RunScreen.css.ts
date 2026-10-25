import { style } from "@vanilla-extract/css";

import { vars } from "../../ui/theme.css.ts";

const NARROW = "screen and (max-width: 960px)";

// A fixed-height page: the header, then two columns that fill the rest. Only the transcript and the side panel scroll.
export const runPage = style({ display: "flex", flexDirection: "column", gap: vars.space.md, height: "100%", minHeight: 0, "@media": { [NARROW]: { height: "auto" } } });

export const runBody = style({
  flex: 1,
  minHeight: 0,
  display: "grid",
  gridTemplateColumns: "minmax(0, 3fr) minmax(0, 2fr)",
  gap: vars.space.lg,
  "@media": { [NARROW]: { gridTemplateColumns: "minmax(0, 1fr)" } },
});

export const conversationColumn = style({ display: "flex", flexDirection: "column", gap: vars.space.sm, minHeight: 0 });

export const sideColumn = style({ display: "flex", flexDirection: "column", gap: vars.space.md, minHeight: 0, overflowY: "auto" });

export const capabilityChip = style({
  fontFamily: vars.font.mono,
  fontSize: vars.fontSize.xs,
  padding: `2px ${vars.space.sm}`,
  border: `1px solid ${vars.color.borderStrong}`,
  borderRadius: vars.radius.sm,
  color: vars.color.muted,
});
