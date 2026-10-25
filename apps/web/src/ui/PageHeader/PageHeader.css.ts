import { style } from "@vanilla-extract/css";

import { vars } from "../theme.css.ts";

export const pageHeader = style({ display: "flex", alignItems: "center", justifyContent: "space-between", gap: vars.space.md, flexWrap: "wrap", minHeight: vars.layout.control });

export const titles = style({ display: "flex", flexDirection: "column", gap: vars.space.xxs, minWidth: 0 });

export const pageActions = style({ display: "flex", alignItems: "center", gap: vars.space.sm, flexWrap: "wrap" });
