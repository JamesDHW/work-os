import type { Observation } from "../../api/apiTypes.ts";

const text = (observation: Observation, key: string): string => {
  const value = observation.detail[key];
  return typeof value === "string" ? value : "";
};

const orElse = (value: string, fallback: string): string => (value.length === 0 ? fallback : value);

/** One line for an observation, from its quote or the detail its kind records. */
export const describeObservation = (observation: Observation): string => {
  const quote = observation.quote ?? "";
  if (quote.length > 0) return quote;

  switch (observation.kind) {
    case "capabilityRefused":
      return `${text(observation, "capabilityId")}: ${orElse(text(observation, "reason"), "refused")}`;
    case "checkFailed":
      return `Checks failed: ${JSON.stringify(observation.detail["checks"] ?? [])}`;
    case "reviewRejected":
      return orElse(text(observation, "reason"), "The review was rejected.");
    case "revisionRequested":
      return text(observation, "comment");
    case "questionAsked":
      return text(observation, "question");
    case "egressBlocked":
      return text(observation, "host");
    case "egressMasked":
      return `${text(observation, "origin")} → ${text(observation, "host")}`;
    case "autonomyChanged":
      return `${orElse(text(observation, "from"), "?")} → ${orElse(text(observation, "to"), "?")}`;
    case "methodDeviation":
      return orElse(text(observation, "deviation"), JSON.stringify(observation.detail));
    default:
      return JSON.stringify(observation.detail);
  }
};
