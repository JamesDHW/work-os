/**
 * Chat behaviour, measured rather than timed: whenever the transcript's content changes size, the view moves to the
 * new bottom if it was at the old bottom, and stays put if the reader had scrolled up. Comparing with the height
 * before the change needs no scroll event, so a scroll and an update in the same frame cannot race. Returns a stop.
 */
export const followBottom = (container: HTMLElement, content: HTMLElement, thresholdPixels: number): (() => void) => {
  const heights = new Map<"content", number>([["content", container.scrollHeight]]);
  container.scrollTo({ top: container.scrollHeight });

  const observer = new ResizeObserver(() => {
    const previousHeight = heights.get("content") ?? container.scrollHeight;
    const wasAtBottom = previousHeight - container.scrollTop - container.clientHeight <= thresholdPixels;
    heights.set("content", container.scrollHeight);
    if (wasAtBottom) {
      container.scrollTo({ top: container.scrollHeight });
    }
  });
  observer.observe(content);
  return () => observer.disconnect();
};
