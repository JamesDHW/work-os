import { style } from "@vanilla-extract/css";

import { vars } from "../../ui/theme.css.ts";

export const citedList = style({ margin: 0, paddingLeft: vars.space.lg, display: "flex", flexDirection: "column", gap: vars.space.xs, fontSize: vars.fontSize.sm });
