import { style } from "@vanilla-extract/css";

import { BREAKPOINTS } from "../../ui/breakpoints.constants.ts";
import { vars } from "../../ui/theme.css.ts";

// A fixed-height page: the header, then two columns that fill the rest. Only the transcript and the side panel scroll.
export const runPage = style({ display: "flex", flexDirection: "column", gap: vars.space.lg, height: "100%", minHeight: 0, "@media": { [BREAKPOINTS.narrow]: { height: "auto" } } });

export const runBody = style({
  flex: 1,
  minHeight: 0,
  display: "grid",
  gridTemplateColumns: "minmax(0, 3fr) minmax(320px, 2fr)",
  gap: vars.space.lg,
  "@media": { [BREAKPOINTS.narrow]: { gridTemplateColumns: "minmax(0, 1fr)" } },
});

export const conversationColumn = style({ display: "flex", flexDirection: "column", gap: vars.space.md, minHeight: 0 });
