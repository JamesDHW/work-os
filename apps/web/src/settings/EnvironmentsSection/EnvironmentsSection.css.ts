import { style } from "@vanilla-extract/css";

import { vars } from "../../ui/theme.css.ts";

export const hostList = style({ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: vars.space.xxs });

export const hostRow = style({ display: "flex", flexWrap: "wrap", alignItems: "center", gap: vars.space.sm });
