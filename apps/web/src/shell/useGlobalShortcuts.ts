import { useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

import { isTypingTarget } from "#web/ui/isTypingTarget.ts";
import { createKeySequence } from "./keySequence.state.ts";
import { GO_TO_KEYS } from "./shell.constants.ts";

// ⌘K / Ctrl+K opens the command palette anywhere; `g h`, `g i`, `g r` (and friends) go to a section.
export const useGlobalShortcuts = (workspaceId: string, onOpenPalette: () => void): void => {
  const navigate = useNavigate();

  useEffect(() => {
    const sequence = createKeySequence();
    const handleKeyDown = (event: KeyboardEvent): void => {
      const isPaletteKey = event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey);
      if (isPaletteKey) {
        event.preventDefault();
        onOpenPalette();
        return;
      }
      const isPlainKey = !event.metaKey && !event.ctrlKey && !event.altKey && !isTypingTarget(event.target);
      if (!isPlainKey) return;

      const target = GO_TO_KEYS[sequence.afterGo(event.key, event.timeStamp) ?? ""];
      if (target !== undefined) {
        void navigate({ to: target, params: { workspaceId } });
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [navigate, onOpenPalette, workspaceId]);
};
