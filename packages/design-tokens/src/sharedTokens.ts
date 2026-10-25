import type { Tokens } from "./Tokens.ts";

export const sharedTokens: Pick<Tokens, "radius" | "font" | "fontSize" | "fontWeight" | "lineHeight" | "letterSpacing" | "space" | "layout" | "motion"> = {
  radius: { sm: "4px", control: "6px", card: "8px", full: "999px" },
  font: {
    sans: "Geist, system-ui, -apple-system, 'Segoe UI', sans-serif",
    mono: "'Geist Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
  },
  fontSize: { micro: "11px", xs: "12px", sm: "13px", md: "14px", lg: "16px", xl: "20px", xxl: "28px" },
  fontWeight: { regular: "400", medium: "500", semibold: "600" },
  lineHeight: { tight: "1.25", normal: "1.5" },
  letterSpacing: { label: "0.06em", title: "-0.01em" },
  space: { xxs: "2px", xs: "4px", sm: "8px", md: "12px", lg: "16px", xl: "24px", xxl: "32px", xxxl: "48px" },
  layout: {
    topBar: "48px",
    sideRail: "224px",
    sideRailCollapsed: "56px",
    content: "1200px",
    readable: "720px",
    listPane: "380px",
    subNavigation: "200px",
    dialog: "560px",
    palette: "640px",
    control: "32px",
    controlSmall: "24px",
    dot: "8px",
    scrollPane: "60vh",
  },
  motion: { fast: "120ms ease" },
};
