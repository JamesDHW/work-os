import { style } from "@vanilla-extract/css";

import { vars } from "../theme.css.ts";

export const pageHeading = style({ margin: 0, fontSize: vars.fontSize.xl, fontWeight: vars.fontWeight.semibold, letterSpacing: vars.letterSpacing.title, lineHeight: vars.lineHeight.tight });

export const sectionHeading = style({ margin: 0, fontSize: vars.fontSize.md, fontWeight: vars.fontWeight.semibold });

export const muted = style({ margin: 0, color: vars.color.muted, fontSize: vars.fontSize.sm });
