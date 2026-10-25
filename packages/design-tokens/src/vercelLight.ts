import { sharedTokens } from "./sharedTokens.ts";
import type { Tokens } from "./Tokens.ts";

export const vercelLight: Tokens = {
  ...sharedTokens,
  color: {
    background: "#fafafa",
    surface: "#ffffff",
    raised: "#f5f5f5",
    hover: "#f0f0f0",
    border: "#eaeaea",
    borderStrong: "#d1d1d1",
    text: "#171717",
    muted: "#5c5c5c",
    // 4.5:1 on surface and background (phase 3 §9): faint carries meta text, placeholders and dictation in progress.
    faint: "#737373",
    accent: "#0070f3",
    accentHover: "#0761d1",
    accentInk: "#ffffff",
    accentSoft: "#e6f0fe",
    focus: "#0070f366",
    overlay: "#00000066",
    diffAdded: "#e3f6ec",
    diffRemoved: "#fdeaea",
  },
  status: {
    success: { base: "#0a8f4c", soft: "#e3f6ec", text: "#077a40" },
    warning: { base: "#f5a623", soft: "#fdf3e1", text: "#a35200" },
    danger: { base: "#ee0000", soft: "#fdeaea", text: "#c50000" },
    info: { base: "#0070f3", soft: "#e6f0fe", text: "#0060d1" },
    neutral: { base: "#8f8f8f", soft: "#f0f0f0", text: "#5c5c5c" },
  },
  shadow: { overlay: "0 0 0 1px #eaeaea, 0 16px 48px #0000001f" },
};
