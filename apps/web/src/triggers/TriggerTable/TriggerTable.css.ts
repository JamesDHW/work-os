import { style } from "@vanilla-extract/css";

import { vars } from "../../ui/theme.css.ts";

export const rowActions = style({ display: "flex", gap: vars.space.xs, justifyContent: "flex-end", whiteSpace: "nowrap" });
