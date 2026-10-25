import { style } from "@vanilla-extract/css";

import { vars } from "../../ui/theme.css.ts";

export const runsPage = style({ display: "flex", flexDirection: "column", gap: vars.space.lg });

export const filterBar = style({ display: "flex", flexWrap: "wrap", gap: vars.space.sm, alignItems: "center" });

export const searchField = style({ flex: "1 1 240px", minWidth: "200px" });

export const filterField = style({ flex: "0 1 180px" });
