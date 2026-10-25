/** Slack timestamps are seconds since the epoch with six decimals, as text; they order as numbers. */
export const toSlackTs = (isoTime: string): string => (Date.parse(isoTime) / 1000).toFixed(6);

export const slackTsToIso = (ts: string): string => new Date(Number(ts) * 1000).toISOString();

export const isNewerTs = (ts: string, than: string): boolean => Number(ts) > Number(than);

export const newestTs = (timestamps: readonly string[], fallback: string): string => {
  const newest = Math.max(Number(fallback), ...timestamps.map(Number));
  return timestamps.find((ts) => Number(ts) === newest) ?? fallback;
};
