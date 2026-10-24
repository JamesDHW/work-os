import { useRouter } from "@tanstack/react-router";
import { useEffect, type RefObject } from "react";

// The page's scroll container starts at the top when the path changes, and stays put when the same page reloads.
export const useScrollToTopOnNavigation = (containerRef: RefObject<HTMLElement | null>): void => {
  const router = useRouter();

  useEffect(
    () =>
      router.subscribe("onResolved", (event) => {
        if (event.pathChanged) {
          containerRef.current?.scrollTo({ top: 0 });
        }
      }),
    [router, containerRef],
  );
};
