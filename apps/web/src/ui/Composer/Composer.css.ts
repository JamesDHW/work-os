import { style } from "@vanilla-extract/css";

import { vars } from "../theme.css.ts";

export const composer = style({
  display: "flex",
  flexDirection: "column",
  gap: vars.space.xs,
  padding: vars.space.sm,
  border: `1px solid ${vars.color.border}`,
  borderRadius: vars.radius.card,
  background: vars.color.surface,
  flexShrink: 0,
  transition: `border-color ${vars.motion.fast}`,
  selectors: { "&:focus-within": { borderColor: vars.color.borderStrong } },
});

export const composerInput = style({
  width: "100%",
  minHeight: "24px",
  padding: `${vars.space.xs} ${vars.space.xs}`,
  border: "none",
  outline: "none",
  resize: "none",
  background: "transparent",
  color: vars.color.text,
  font: "inherit",
  fontSize: vars.fontSize.sm,
  lineHeight: vars.lineHeight.normal,
  selectors: { "&::placeholder": { color: vars.color.faint } },
});

export const composerBar = style({ display: "flex", alignItems: "center", justifyContent: "space-between", gap: vars.space.sm });


// The right slot wraps its pickers above the send button on a phone rather than running under it.
export const composerSlot = style({ display: "flex", flexWrap: "wrap", justifyContent: "flex-end", alignItems: "center", gap: vars.space.xs, minWidth: 0 });

export const composerInterim = style({ margin: 0, padding: `0 ${vars.space.xs}`, color: vars.color.faint, fontSize: vars.fontSize.sm, fontStyle: "italic" });
