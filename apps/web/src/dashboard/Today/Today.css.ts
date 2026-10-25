import { style } from "@vanilla-extract/css";

import { vars } from "../../ui/theme.css.ts";

export const todayList = style({ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: vars.space.xs });

export const todayRow = style({ display: "flex", gap: vars.space.md, alignItems: "baseline", fontSize: vars.fontSize.sm });

export const todayTime = style({ fontFamily: vars.font.mono, color: vars.color.muted, minWidth: "48px" });
