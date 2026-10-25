import { style } from "@vanilla-extract/css";

import { vars } from "#web/ui/theme.css.ts";

export const picker = style({ display: "flex", flexWrap: "wrap", justifyContent: "flex-end", gap: vars.space.xs, minWidth: 0, maxWidth: "26rem" });
