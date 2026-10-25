import { style } from "@vanilla-extract/css";

import { vars } from "../../ui/theme.css.ts";

export const standardLink = style({ color: vars.color.text, fontWeight: 600, fontSize: vars.fontSize.lg, textDecoration: "none", selectors: { "&:hover": { color: vars.color.accent } } });

export const standardMeta = style({ color: vars.color.faint, fontSize: vars.fontSize.xs });
