import { style } from "@vanilla-extract/css";
import { recipe } from "@vanilla-extract/recipes";

import { BREAKPOINTS } from "#web/ui/breakpoints.constants.ts";
import { vars } from "#web/ui/theme.css.ts";

export const navLinkRecipe = recipe({
  base: {
    display: "flex",
    alignItems: "center",
    gap: vars.space.sm,
    height: vars.layout.control,
    padding: `0 ${vars.space.sm}`,
    borderRadius: vars.radius.control,
    color: vars.color.muted,
    fontSize: vars.fontSize.sm,
    whiteSpace: "nowrap",
    selectors: {
      "&:hover": { background: vars.color.hover, color: vars.color.text },
      '&[data-status="active"]': { background: vars.color.raised, color: vars.color.text },
    },
  },
  variants: { isCollapsed: { true: { justifyContent: "center", padding: 0 }, false: {} } },
});

export const navLabelRecipe = recipe({
  base: { flex: 1, overflow: "hidden", textOverflow: "ellipsis" },
  variants: {
    isCollapsed: {
      true: { position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap" },
      false: {},
    },
  },
});

// The narrow rail shows icons only; a count there would push the icon out (phase 3 §9). The top bar's "waiting" chip
// still counts the inbox.
export const navCount = style({ color: vars.color.faint, fontFamily: vars.font.mono, fontSize: vars.fontSize.xs, "@media": { [BREAKPOINTS.narrow]: { display: "none" } } });
