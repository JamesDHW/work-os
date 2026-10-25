import { style } from "@vanilla-extract/css";

import { BREAKPOINTS } from "../../ui/breakpoints.constants.ts";
import { vars } from "../../ui/theme.css.ts";

export const inboxPage = style({ display: "flex", flexDirection: "column", gap: vars.space.lg, height: "100%", minHeight: 0, "@media": { [BREAKPOINTS.narrow]: { height: "auto" } } });

export const inboxBody = style({ flex: 1, minHeight: 0 });

export const listTabs = style({ position: "sticky", top: 0, zIndex: 1, background: vars.color.surface, padding: `0 ${vars.space.md}` });
