import { style } from "@vanilla-extract/css";

import { vars } from "../../ui/theme.css.ts";

export const chatColumn = style({ display: "flex", flexDirection: "column", gap: vars.space.md, minHeight: 0 });

export const chatNote = style({ color: vars.color.muted, fontSize: vars.fontSize.sm });
