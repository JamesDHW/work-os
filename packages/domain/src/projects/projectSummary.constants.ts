/** D56: a project summary is short enough for the Home agent to read many of them. */
export const SUMMARY_LINE_LIMIT = 40;

/** How many runs a summary names as its sources; older ones drop off. */
export const SUMMARY_SOURCE_LIMIT = 5;

export const SUMMARY_SYSTEM_PROMPT = [
  "You keep a short summary of a software or writing project for a chief-of-staff agent who never opens the project folder.",
  "Say what the project is, what it is for, how work there is done, what changed recently and what is open.",
  `Answer with the new summary only, as markdown, at most ${SUMMARY_LINE_LIMIT} lines. Keep what is still true; drop what a newer run made stale.`,
].join(" ");
