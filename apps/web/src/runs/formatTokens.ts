/** 0 → "—", 950 → "950", 12 345 → "12.3k", 2 100 000 → "2.1M". */
export const formatTokens = (tokens: number): string => {
  if (tokens === 0) return "—";
  if (tokens < 1000) return String(tokens);
  if (tokens < 1_000_000) return `${(tokens / 1000).toFixed(1)}k`;

  return `${(tokens / 1_000_000).toFixed(1)}M`;
};
