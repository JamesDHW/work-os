import { globalStyle } from "@vanilla-extract/css";

import { vars } from "./theme.css.ts";

globalStyle("*, *::before, *::after", { boxSizing: "border-box" });

// The window never scrolls: the shell gives each page its own scroll container, so the router's scroll reset after
// every load (including the reloads server events cause) has nothing to move.
globalStyle("html, body, #root", { height: "100%", margin: 0, overflow: "hidden" });

globalStyle("html, body", {
  background: vars.color.bg,
  color: vars.color.ink,
  fontFamily: vars.font.body,
  fontSize: vars.size.text,
  lineHeight: 1.5,
});

globalStyle("a", { color: vars.color.accent, textDecoration: "none" });

globalStyle("pre, code", { fontFamily: vars.font.mono });
