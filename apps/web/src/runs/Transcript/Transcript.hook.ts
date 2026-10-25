import { useLayoutEffect, useRef, type RefObject } from "react";

import { FOLLOW_BOTTOM_THRESHOLD_PIXELS } from "../runs.constants.ts";
import { followBottom } from "./followBottom.state.ts";

export type TranscriptModel = {
  readonly scrollRef: RefObject<HTMLDivElement | null>;
  readonly contentRef: RefObject<HTMLOListElement | null>;
};

// The list mounts with the first entry, so following starts (again) when the transcript stops being empty.
// New content keeps the view at the bottom while the reader is there, and leaves it alone once they have scrolled up.
export const useTranscript = (isEmpty: boolean): TranscriptModel => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLOListElement>(null);

  useLayoutEffect(() => {
    const container = scrollRef.current;
    const content = contentRef.current;
    if (container === null) return undefined;
    if (content === null) return undefined;
    return followBottom(container, content, FOLLOW_BOTTOM_THRESHOLD_PIXELS);
  }, [isEmpty]);

  return { scrollRef, contentRef };
};
