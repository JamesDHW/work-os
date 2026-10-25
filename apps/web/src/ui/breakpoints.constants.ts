// Media queries cannot read CSS variables, so breakpoints are plain strings shared by every theme.
export const BREAKPOINTS = {
  narrow: "screen and (max-width: 960px)",
  compact: "screen and (max-width: 720px)",
} as const;
