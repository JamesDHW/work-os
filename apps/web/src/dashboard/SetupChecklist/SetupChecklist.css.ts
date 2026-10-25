import { style } from "@vanilla-extract/css";

import { vars } from "../../ui/theme.css.ts";

export const checklist = style({ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: vars.space.sm });

export const checklistItem = style({ display: "flex", alignItems: "center", gap: vars.space.sm, fontSize: vars.fontSize.sm });

export const stepHint = style({ color: vars.color.faint, fontSize: vars.fontSize.xs, marginLeft: "auto" });

export const doneLabel = style({ color: vars.color.faint, textDecoration: "line-through" });
