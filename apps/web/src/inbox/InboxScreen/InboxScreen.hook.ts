import { useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import type { InboxItem } from "#web/api/apiTypes.ts";
import type { TabItem } from "#web/ui/Tabs/Tabs.tsx";
import { isTypingTarget } from "#web/ui/isTypingTarget.ts";
import { filterInboxItems } from "../filterInboxItems.ts";
import { INBOX_EMPTY_TEXT, INBOX_FILTERS, type InboxFilter } from "../inbox.constants.ts";

export type InboxScreenModel = {
  readonly filter: InboxFilter;
  readonly shownItems: readonly InboxItem[];
  readonly emptyText: string;
  readonly blockingCount: number;
  readonly tabs: readonly TabItem[];
  readonly handleFilterSelect: (filterId: string) => () => void;
};

export const useInboxScreen = (workspaceId: string, inboxItems: readonly InboxItem[], selectedId: string | null): InboxScreenModel => {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<InboxFilter>("all");
  const shownItems = filterInboxItems(inboxItems, filter);
  const blockingCount = inboxItems.filter((inboxItem) => inboxItem.status === "open" && inboxItem.isBlocking).length;
  const tabs = INBOX_FILTERS.map((option) => ({ id: option.id, label: option.label, count: option.id === "handled" ? undefined : filterInboxItems(inboxItems, option.id).length }));
  const visibleIds = shownItems.map((inboxItem) => inboxItem.id);

  // j and k move through the list the way a mail client does; the URL follows the selection.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      const isMoveKey = (event.key === "j" || event.key === "k") && !event.metaKey && !event.ctrlKey && !isTypingTarget(event.target);
      if (!isMoveKey) return;

      const currentIndex = visibleIds.indexOf(selectedId ?? "");
      const nextId = visibleIds[Math.max(0, Math.min(visibleIds.length - 1, currentIndex + (event.key === "j" ? 1 : -1)))];
      if (nextId !== undefined) {
        void navigate({ to: "/w/$workspaceId/inbox/$itemId", params: { workspaceId, itemId: nextId } });
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [navigate, workspaceId, selectedId, visibleIds]);

  return {
    filter,
    shownItems,
    emptyText: INBOX_EMPTY_TEXT[filter],
    blockingCount,
    tabs,
    handleFilterSelect: (filterId) => () => setFilter(INBOX_FILTERS.find((option) => option.id === filterId)?.id ?? "all"),
  };
};
