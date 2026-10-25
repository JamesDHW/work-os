export type HeardText = {
  /** Appends a piece the decoder streamed and reports the text so far. */
  readonly add: (piece: string) => void;
};

/** The text of one transcription as Whisper streams it, piece by piece. */
export const createHeardText = (onPartial: (text: string) => void): HeardText => {
  const pieces = new Array<string>();
  return {
    add: (piece) => {
      pieces.splice(pieces.length, 0, piece);
      onPartial(pieces.join("").trim());
    },
  };
};
