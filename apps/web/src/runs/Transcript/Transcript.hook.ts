import { useLayoutEffect, useRef, useState, type RefObject } from "react";

import { FOLLOW_BOTTOM_THRESHOLD_PIXELS } from "../runs.constants.ts";

export type TranscriptModel = {
  readonly scrollRef: RefObject<HTMLDivElement | null>;
  readonly handleScroll: () => void;
};

// Chat behaviour: new content keeps the view at the bottom while the reader is there, and leaves it alone once they
// have scrolled up to read something.
export const useTranscript = (contentLength: number): TranscriptModel => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isFollowing, setIsFollowing] = useState(true);

  useLayoutEffect(() => {
    const container = scrollRef.current;
    const isDetached = container === null || !isFollowing;
    if (isDetached) return;

    container.scrollTo({ top: container.scrollHeight });
  }, [contentLength, isFollowing]);

  const handleScroll = (): void => {
    const container = scrollRef.current;
    if (container === null) return;

    setIsFollowing(container.scrollHeight - container.scrollTop - container.clientHeight <= FOLLOW_BOTTOM_THRESHOLD_PIXELS);
  };

  return { scrollRef, handleScroll };
};
