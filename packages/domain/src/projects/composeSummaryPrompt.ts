import { SUMMARY_LINE_LIMIT } from "./projectSummary.constants.ts";

export type SummaryRun = {
  readonly standardId: string;
  readonly prompt: string;
  readonly summary: string;
};

/** The user message of the summary step: the previous summary and what the run just did. */
export const composeSummaryPrompt = (projectName: string, previousSummary: string | null, run: SummaryRun): string =>
  [
    `Update the project summary of ${projectName}.`,
    "",
    "Current summary:",
    describePrevious(previousSummary),
    "",
    `A ${run.standardId} run just finished.`,
    `It was asked: ${run.prompt.trim()}`,
    `It reported: ${run.summary.trim()}`,
  ].join("\n");

const describePrevious = (previousSummary: string | null): string => {
  const trimmed = previousSummary?.trim() ?? "";
  return trimmed.length === 0 ? "(none yet)" : trimmed;
};

/** The model's answer, held to the line limit. */
export const limitSummary = (text: string): string => text.trim().split("\n").slice(0, SUMMARY_LINE_LIMIT).join("\n");
