import { style } from "@vanilla-extract/css";

import { vars } from "#web/ui/theme.css.ts";

export const hostList = style({ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: vars.space.xxs });

export const hostRow = style({ display: "flex", flexWrap: "wrap", alignItems: "center", gap: vars.space.sm });

/** An allowlist entry or a test: what it is, then its detail (a group's hosts), then its remove button at the end. */
export const entryRow = style({ display: "grid", gridTemplateColumns: "minmax(0, max-content) minmax(0, 1fr) auto", alignItems: "center", gap: vars.space.sm, minHeight: vars.layout.control });

export const entryDetail = style({ display: "flex", flexWrap: "wrap", alignItems: "center", gap: vars.space.xs, minWidth: 0, color: vars.color.muted, fontSize: vars.fontSize.sm });

/** A field with its buttons beside it. */
export const inputRow = style({ display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", alignItems: "center", gap: vars.space.sm });

export const testInputRow = style({ display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto auto", alignItems: "center", gap: vars.space.sm });

export const switchRow = style({ display: "flex", alignItems: "flex-start", gap: vars.space.md, color: vars.color.muted, fontSize: vars.fontSize.sm });
