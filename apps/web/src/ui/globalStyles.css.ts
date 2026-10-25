import { globalStyle } from "@vanilla-extract/css";

import "./fonts.css.ts";
import { vars } from "./theme.css.ts";

globalStyle("*, *::before, *::after", { boxSizing: "border-box" });

// The window never scrolls: the shell gives each page its own scroll container, so the router's scroll reset after
// every load (including the reloads server events cause) has nothing to move.
globalStyle("html, body, #root", { height: "100%", margin: 0, overflow: "hidden" });

globalStyle("html, body", {
  background: vars.color.background,
  color: vars.color.text,
  fontFamily: vars.font.sans,
  fontSize: vars.fontSize.md,
  lineHeight: vars.lineHeight.normal,
  WebkitFontSmoothing: "antialiased",
  MozOsxFontSmoothing: "grayscale",
});

globalStyle("a", { color: vars.color.accentHover, textDecoration: "none" });

globalStyle("pre, code, kbd", { fontFamily: vars.font.mono });

globalStyle("::selection", { background: vars.color.focus });

globalStyle(":focus-visible", { outline: `2px solid ${vars.color.focus}`, outlineOffset: "1px" });
