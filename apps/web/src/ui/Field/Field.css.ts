import { style } from "@vanilla-extract/css";

import { vars } from "../theme.css.ts";

export const field = style({ display: "flex", flexDirection: "column", gap: vars.space.xs, minWidth: 0, flex: 1 });

export const fieldLabel = style({ color: vars.color.muted, fontSize: vars.fontSize.xs, fontWeight: vars.fontWeight.medium });

export const fieldHint = style({ color: vars.color.faint, fontSize: vars.fontSize.xs });

export const control = style({
  height: vars.layout.control,
  background: vars.color.background,
  color: vars.color.text,
  border: `1px solid ${vars.color.border}`,
  borderRadius: vars.radius.control,
  padding: `0 ${vars.space.md}`,
  font: "inherit",
  fontSize: vars.fontSize.sm,
  width: "100%",
  transition: `border-color ${vars.motion.fast}`,
  selectors: {
    "&:hover": { borderColor: vars.color.borderStrong },
    "&:focus": { outline: "none", borderColor: vars.color.accent, boxShadow: `0 0 0 3px ${vars.color.focus}` },
    "&::placeholder": { color: vars.color.faint },
    "&:disabled": { opacity: 0.6 },
  },
});

export const multiline = style([control, { height: "auto", minHeight: "96px", padding: vars.space.md, lineHeight: vars.lineHeight.normal, resize: "vertical" }]);

export const code = style([multiline, { fontFamily: vars.font.mono, fontSize: vars.fontSize.xs }]);

/** A select or input inside a toolbar, such as the composer's model and effort (D78). */
export const compactControl = style([control, { height: vars.layout.controlSmall, padding: `0 ${vars.space.sm}`, fontSize: vars.fontSize.xs, width: "auto", maxWidth: "14rem" }]);
