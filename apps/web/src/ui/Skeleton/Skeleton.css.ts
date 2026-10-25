import { keyframes, style } from "@vanilla-extract/css";

import { vars } from "../theme.css.ts";

const shimmer = keyframes({ "0%, 100%": { opacity: 0.55 }, "50%": { opacity: 1 } });

export const skeletonList = style({ display: "flex", flexDirection: "column", gap: vars.space.sm });

export const skeletonRow = style({ height: vars.layout.control, borderRadius: vars.radius.control, background: vars.color.raised, animation: `${shimmer} 1.4s ease-in-out infinite` });
