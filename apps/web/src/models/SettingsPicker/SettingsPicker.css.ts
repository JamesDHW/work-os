import { style } from "@vanilla-extract/css";

import { vars } from "#web/ui/theme.css.ts";

export const picker = style({ display: "flex", gap: vars.space.xs, minWidth: 0, maxWidth: "26rem" });
