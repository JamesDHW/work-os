import { style } from "@vanilla-extract/css";

import { vars } from "../theme.css.ts";

export const pendingPage = style({ display: "flex", flexDirection: "column", gap: vars.space.lg, padding: vars.space.lg, minHeight: "60vh" });

export const pendingTitle = style({ width: "min(320px, 60%)", height: vars.fontSize.xl, borderRadius: vars.radius.control, background: vars.color.raised });
