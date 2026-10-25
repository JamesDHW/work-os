import { style } from "@vanilla-extract/css";

import { vars } from "../../ui/theme.css.ts";

export const boundaryList = style({ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: vars.space.xs });

export const boundaryRow = style({ display: "flex", alignItems: "center", justifyContent: "space-between", gap: vars.space.sm, fontSize: vars.fontSize.sm });

export const boundaryMeta = style({ color: vars.color.faint, fontSize: vars.fontSize.xs });
