import { style } from "@vanilla-extract/css";

import { vars } from "../../ui/theme.css.ts";

export const projectLink = style({ color: vars.color.text, fontWeight: 600, fontSize: vars.fontSize.lg, textDecoration: "none", selectors: { "&:hover": { color: vars.color.accent } } });

export const projectPath = style({ fontFamily: vars.font.mono, fontSize: vars.fontSize.xs, color: vars.color.faint, overflowWrap: "anywhere" });
