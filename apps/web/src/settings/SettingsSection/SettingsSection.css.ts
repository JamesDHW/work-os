import { style } from "@vanilla-extract/css";

import { vars } from "../../ui/theme.css.ts";

export const sectionHeader = style({ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: vars.space.md, flexWrap: "wrap" });

export const sectionTitles = style({ display: "flex", flexDirection: "column", gap: vars.space.xxs, minWidth: 0, flex: "1 1 320px" });

export const sectionTitle = style({ margin: 0, fontSize: vars.fontSize.lg, fontWeight: vars.fontWeight.semibold });
