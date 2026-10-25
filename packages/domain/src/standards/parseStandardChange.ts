import { CITED_PATTERN, HYPOTHESIS_PATTERN } from "./standardChange.constants.ts";
import type { StandardChange } from "./StandardChange.ts";


/**
 * A standard's commit message as workos.standard.save writes it: the summary, then "Hypothesis: …" and
 * "Cites observations: a, b" paragraphs when the change came from improve-standard.
 */
export const parseStandardChange = (revision: string, savedAt: string, message: string): StandardChange => ({
  revision,
  savedAt,
  summary: message.split("\n")[0]?.trim() ?? "",
  hypothesis: HYPOTHESIS_PATTERN.exec(message)?.[1]?.trim() ?? "",
  citedObservationIds: (CITED_PATTERN.exec(message)?.[1] ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter((id) => id.length > 0),
});
