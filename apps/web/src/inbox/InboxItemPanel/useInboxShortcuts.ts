import { useEffect } from "react";

import { isTypingTarget } from "../../ui/isTypingTarget.ts";
import { REPLY_FIELD_ID } from "../inbox.constants.ts";

export type InboxShortcutActions = {
  readonly approve: () => void;
  readonly reject: () => void;
};

// a approves (or accepts a review), r rejects, e moves to the reply box. Never while typing.
export const useInboxShortcuts = (isEnabled: boolean, actions: InboxShortcutActions): void => {
  useEffect(() => {
    if (!isEnabled) return undefined;

    const handleKeyDown = (event: KeyboardEvent): void => {
      const isPlainKey = !event.metaKey && !event.ctrlKey && !event.altKey && !isTypingTarget(event.target);
      if (!isPlainKey) return;

      switch (event.key) {
        case "a":
          return actions.approve();
        case "r":
          return actions.reject();
        case "e":
          event.preventDefault();
          return document.getElementById(REPLY_FIELD_ID)?.focus();
        default:
          return undefined;
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isEnabled, actions]);
};
