import type { Signal } from "#web/api/apiTypes.ts";

/** The note a run, the Home agent or an observe trigger wrote; other sources' payloads are shown on the Triggers page. */
export const readSignalText = (signal: Signal): string | null => {
  const text = signal.payload["text"];
  const hasText = typeof text === "string" && text.length > 0;
  return hasText ? text : null;
};
