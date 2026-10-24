export const RELATIVE_TIME_STEPS = [
  { belowSeconds: 45, unitSeconds: 0, suffix: "just now" },
  { belowSeconds: 3600, unitSeconds: 60, suffix: "m ago" },
  { belowSeconds: 86_400, unitSeconds: 3600, suffix: "h ago" },
  { belowSeconds: 604_800, unitSeconds: 86_400, suffix: "d ago" },
] as const;
