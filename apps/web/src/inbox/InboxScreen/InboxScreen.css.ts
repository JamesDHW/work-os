import { style } from "@vanilla-extract/css";

import { BREAKPOINTS } from "#web/ui/breakpoints.constants.ts";
import { vars } from "#web/ui/theme.css.ts";

export const inboxPage = style({ display: "flex", flexDirection: "column", gap: vars.space.lg, height: "100%", minHeight: 0, "@media": { [BREAKPOINTS.narrow]: { height: "auto" } } });

export const inboxBody = style({ flex: 1, minHeight: 0 });

export const listTabs = style({
  position: "sticky",
  top: 0,
  zIndex: 1,
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: vars.space.sm,
  background: vars.color.surface,
  padding: `0 ${vars.space.md}`,
});
