import { style } from "@vanilla-extract/css";

import { vars } from "../../ui/theme.css.ts";

export const standardsPage = style({ display: "flex", flexDirection: "column", gap: vars.space.lg });

export const standardCell = style({ display: "flex", flexDirection: "column", gap: vars.space.xxs, minWidth: 0 });

export const standardLink = style({ color: vars.color.text, fontFamily: vars.font.mono, fontSize: vars.fontSize.sm, selectors: { "&:hover": { textDecoration: "underline" } } });

export const standardDescribes = style({ color: vars.color.muted, fontSize: vars.fontSize.xs, fontWeight: vars.fontWeight.regular, overflow: "hidden", textOverflow: "ellipsis" });
