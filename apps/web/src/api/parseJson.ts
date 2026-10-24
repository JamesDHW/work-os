/** Parsed JSON, or undefined when the text is not JSON. */
export const parseJson = (text: string): unknown => {
  try {
    return JSON.parse(text);
    // oxlint-disable-next-line architecture/no-raw-exceptions -- JSON.parse reports malformed text by throwing; this adapter returns undefined instead.
  } catch {
    return undefined;
  }
};
