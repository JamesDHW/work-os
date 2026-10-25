import { style } from "@vanilla-extract/css";

import { vars } from "../../ui/theme.css.ts";

export const observationList = style({ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: vars.space.xs });

export const observationRow = style({ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: vars.space.md, fontSize: vars.fontSize.sm });

export const observationText = style({ minWidth: 0, overflowWrap: "anywhere", color: vars.color.muted });

export const insightGrid = style({ display: "grid", gridTemplateColumns: "1fr auto", gap: `${vars.space.xs} ${vars.space.lg}`, marginTop: vars.space.sm, fontSize: vars.fontSize.sm });

export const insightNumber = style({ fontFamily: vars.font.mono, textAlign: "right" });
