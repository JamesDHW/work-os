/** Dictated text after whatever is already typed, with one space between. */
export const appendTranscript = (typed: string, heard: string): string => {
  if (heard.length === 0) return typed;
  if (typed.trim().length === 0) return heard;
  return `${typed.trimEnd()} ${heard}`;
};
