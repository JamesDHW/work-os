import { Link } from "@tanstack/react-router";
import type { FC } from "react";

import type { InboxItem } from "../../api/apiTypes.ts";
import { InboxItemPanel } from "../../inbox/InboxItemPanel/InboxItemPanel.tsx";
import { EmptyState } from "../../ui/EmptyState/EmptyState.tsx";
import { NEEDS_YOU_LIMIT } from "../dashboard.constants.ts";
import { rankForHome } from "./rankForHome.ts";

export type NeedsYouProps = {
  readonly workspaceId: string;
  readonly inboxItems: readonly InboxItem[];
};

/** Open items, blocking first, each answerable here. */
export const NeedsYou: FC<NeedsYouProps> = ({ workspaceId, inboxItems }) => {
  if (inboxItems.length === 0) return <EmptyState>Nothing is waiting on you.</EmptyState>;

  const ranked = rankForHome(inboxItems);
  const shown = ranked.slice(0, NEEDS_YOU_LIMIT);
  const hiddenCount = ranked.length - shown.length;
  return (
    <>
      {shown.map((inboxItem) => (
        <InboxItemPanel key={inboxItem.id} workspaceId={workspaceId} inboxItem={inboxItem} reviewedRun={null} variant="card" />
      ))}
      {hiddenCount > 0 ? (
        <Link to="/w/$workspaceId/inbox" params={{ workspaceId }}>
          {hiddenCount} more in the Inbox
        </Link>
      ) : null}
    </>
  );
};
