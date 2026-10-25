import { sharedTokens } from "./sharedTokens.ts";
import type { Tokens } from "./Tokens.ts";

// Near-black, dense and calm (the Vercel-like reference). Dark is the primary theme.
export const vercelDark: Tokens = {
  ...sharedTokens,
  color: {
    background: "#0a0a0a",
    surface: "#111111",
    raised: "#171717",
    hover: "#1f1f1f",
    border: "#262626",
    borderStrong: "#333333",
    text: "#ededed",
    muted: "#a1a1a1",
    // 4.5:1 on surface and background (phase 3 §9).
    faint: "#7d7d7d",
    accent: "#0070f3",
    accentHover: "#3291ff",
    accentInk: "#ffffff",
    accentSoft: "#0a1a33",
    focus: "#3291ff99",
    overlay: "#000000b3",
    diffAdded: "#0b2a1d",
    diffRemoved: "#2b0a0a",
  },
  status: {
    success: { base: "#0cce6b", soft: "#0b2a1d", text: "#50e3c2" },
    warning: { base: "#f5a623", soft: "#2e2104", text: "#f5a623" },
    danger: { base: "#ee0000", soft: "#2b0a0a", text: "#ff6166" },
    info: { base: "#0070f3", soft: "#0a1a33", text: "#3291ff" },
    neutral: { base: "#666666", soft: "#1f1f1f", text: "#a1a1a1" },
  },
  shadow: { overlay: "0 0 0 1px #262626, 0 16px 48px #000000cc" },
};
