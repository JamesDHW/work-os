export type SpeechSegment = {
  /** Seconds from the start of the audio. */
  readonly start: number;
  readonly end: number;
  readonly text: string;
};

export type SpeechTranscript = {
  readonly text: string;
  readonly segments: readonly SpeechSegment[];
};
