import { style } from "@vanilla-extract/css";

import { vars } from "../../ui/theme.css.ts";

export const payloadText = style({ margin: `${vars.space.sm} 0 0`, fontFamily: vars.font.mono, fontSize: vars.fontSize.xs, color: vars.color.muted, whiteSpace: "pre-wrap" });
