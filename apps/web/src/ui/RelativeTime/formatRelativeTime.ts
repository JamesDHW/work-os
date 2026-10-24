import { RELATIVE_TIME_STEPS } from "./RelativeTime.constants.ts";

/** "just now", "2 m ago", "3 h ago", "5 d ago", or the date for anything older than a week. */
export const formatRelativeTime = (isoTime: string, nowMilliseconds: number): string => {
  const thenMilliseconds = Date.parse(isoTime);
  if (Number.isNaN(thenMilliseconds)) return "";

  const elapsedSeconds = Math.max(0, Math.round((nowMilliseconds - thenMilliseconds) / 1000));
  const step = RELATIVE_TIME_STEPS.find((candidate) => elapsedSeconds < candidate.belowSeconds);
  if (step === undefined) return new Date(thenMilliseconds).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
  if (step.unitSeconds === 0) return step.suffix;

  return `${Math.floor(elapsedSeconds / step.unitSeconds)} ${step.suffix}`;
};
