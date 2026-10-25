export type Recording = {
  readonly append: (block: Float32Array) => void;
  /** Everything recorded so far, as one array at the microphone's sample rate. */
  readonly samples: () => Float32Array;
};

/** The microphone's blocks of one recording, kept until it stops. */
export const createRecording = (): Recording => {
  const blocks = new Array<Float32Array>();
  return {
    append: (block) => {
      blocks.splice(blocks.length, 0, block);
    },
    samples: () => {
      const offsets = new Array<number>();
      for (const block of blocks) {
        offsets.splice(offsets.length, 0, (offsets.at(-1) ?? 0) + block.length);
      }
      const joined = new Float32Array(offsets.at(-1) ?? 0);
      for (const [index, block] of blocks.entries()) {
        joined.set(block, (offsets[index] ?? 0) - block.length);
      }
      return joined;
    },
  };
};
