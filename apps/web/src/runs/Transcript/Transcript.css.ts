import { keyframes, style } from "@vanilla-extract/css";
import { recipe } from "@vanilla-extract/recipes";

import { BREAKPOINTS } from "#web/ui/breakpoints.constants.ts";
import { vars } from "#web/ui/theme.css.ts";

const blink = keyframes({ "0%, 100%": { opacity: 1 }, "50%": { opacity: 0 } });

export const scrollContainer = style({
  flex: 1,
  minHeight: 0,
  overflowY: "auto",
  overscrollBehavior: "contain",
  paddingRight: vars.space.xs,
  "@media": { [BREAKPOINTS.narrow]: { flex: "none", maxHeight: vars.layout.scrollPane } },
});

export const transcript = style({ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: vars.space.md });

export const entryRecipe = recipe({
  base: { minWidth: 0, fontSize: vars.fontSize.sm, lineHeight: vars.lineHeight.normal },
  variants: {
    role: {
      user: { alignSelf: "flex-end", maxWidth: "85%", padding: `${vars.space.sm} ${vars.space.md}`, borderRadius: vars.radius.card, background: vars.color.raised, border: `1px solid ${vars.color.border}` },
      assistant: { color: vars.color.text },
      tool: { fontSize: vars.fontSize.xs },
      setting: { alignSelf: "center", fontSize: vars.fontSize.xs },
    },
    isError: { true: { color: vars.status.danger.text }, false: {} },
  },
});

export const toolSummary = style({
  display: "flex",
  alignItems: "center",
  gap: vars.space.sm,
  minWidth: 0,
  padding: `${vars.space.xs} ${vars.space.sm}`,
  border: `1px solid ${vars.color.border}`,
  borderRadius: vars.radius.control,
  background: vars.color.surface,
  color: vars.color.muted,
  fontFamily: vars.font.mono,
  cursor: "pointer",
  listStyle: "none",
  selectors: { "&::-webkit-details-marker": { display: "none" }, "&:hover": { borderColor: vars.color.borderStrong, color: vars.color.text } },
});

export const toolName = style({ color: vars.color.text, flexShrink: 0 });

export const toolPreview = style({ color: vars.color.faint, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", minWidth: 0 });

export const toolOutput = style({
  margin: `${vars.space.xs} 0 0`,
  padding: vars.space.sm,
  border: `1px solid ${vars.color.border}`,
  borderRadius: vars.radius.control,
  background: vars.color.background,
  whiteSpace: "pre-wrap",
  overflowWrap: "anywhere",
  fontFamily: vars.font.mono,
  maxHeight: "320px",
  overflow: "auto",
  color: vars.color.muted,
});

export const streamingCursor = style({
  display: "inline-block",
  width: "7px",
  height: "1em",
  marginLeft: vars.space.xxs,
  verticalAlign: "text-bottom",
  background: vars.color.text,
  animation: `${blink} 1s steps(1) infinite`,
});

export const settingChips = style({ display: "inline-flex", flexWrap: "wrap", gap: vars.space.xs, justifyContent: "center" });
