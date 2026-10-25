import { style } from "@vanilla-extract/css";

import { vars } from "#web/ui/theme.css.ts";

export const fileList = style({ listStyle: "none", margin: 0, padding: 0, fontFamily: vars.font.mono, fontSize: vars.fontSize.xs });

export const changeMark = style({ display: "inline-block", width: "2ch", color: vars.status.info.text, fontWeight: 600 });
