import { KEY_SEQUENCE_TIMEOUT_MILLISECONDS } from "./shell.constants.ts";

export type KeySequence = {
  /** The key that completes a sequence started with `g` shortly before, or null. */
  readonly afterGo: (key: string, atMilliseconds: number) => string | null;
};

export const createKeySequence = (): KeySequence => {
  const startedAt = new Map<"go", number>();

  return {
    afterGo: (key, atMilliseconds) => {
      const goPressedAt = startedAt.get("go");
      startedAt.delete("go");
      if (key === "g") {
        startedAt.set("go", atMilliseconds);
        return null;
      }
      const isInTime = goPressedAt !== undefined && atMilliseconds - goPressedAt <= KEY_SEQUENCE_TIMEOUT_MILLISECONDS;
      return isInTime ? key : null;
    },
  };
};
