import { style } from "@vanilla-extract/css";

import { vars } from "#web/ui/theme.css.ts";

export const bindingCard = style({
  display: "flex",
  flexDirection: "column",
  gap: vars.space.sm,
  padding: vars.space.md,
  borderRadius: vars.radius.control,
  border: `1px solid ${vars.color.border}`,
});

export const bindingHeader = style({ display: "flex", flexWrap: "wrap", alignItems: "center", gap: vars.space.sm });

export const bindingRow = style({ display: "flex", flexWrap: "wrap", alignItems: "center", gap: vars.space.sm });
