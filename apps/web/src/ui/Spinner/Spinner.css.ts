import { keyframes, style } from "@vanilla-extract/css";

const rotate = keyframes({ to: { transform: "rotate(360deg)" } });

export const spinner = style({ display: "inline-flex", animation: `${rotate} 800ms linear infinite`, "@media": { "(prefers-reduced-motion: reduce)": { animationDuration: "2400ms" } } });
