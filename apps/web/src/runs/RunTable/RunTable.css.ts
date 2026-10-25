import { style } from "@vanilla-extract/css";

import { vars } from "../../ui/theme.css.ts";

export const runName = style({ color: vars.color.text, selectors: { "&:hover": { textDecoration: "underline" } } });
