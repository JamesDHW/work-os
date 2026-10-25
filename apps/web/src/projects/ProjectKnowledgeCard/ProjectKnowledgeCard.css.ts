import { style } from "@vanilla-extract/css";

import { vars } from "../../ui/theme.css.ts";

export const noteBlock = style({ display: "flex", flexDirection: "column", gap: vars.space.xs });

export const sourceRow = style({ display: "flex", flexWrap: "wrap", alignItems: "center", gap: vars.space.xs, color: vars.color.faint, fontSize: vars.fontSize.xs });
