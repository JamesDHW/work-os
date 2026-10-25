/** "42s", "3m 05s", "1h 12m": how long between two times. */
export const formatDuration = (startedAt: string, endedAtMilliseconds: number): string => {
  const startedMilliseconds = Date.parse(startedAt);
  if (Number.isNaN(startedMilliseconds)) return "";

  const totalSeconds = Math.max(0, Math.round((endedAtMilliseconds - startedMilliseconds) / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) return `${hours}h ${String(minutes).padStart(2, "0")}m`;
  if (minutes > 0) return `${minutes}m ${String(seconds).padStart(2, "0")}s`;
  return `${seconds}s`;
};
