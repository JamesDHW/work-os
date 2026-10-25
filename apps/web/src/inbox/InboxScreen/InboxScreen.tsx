import type { FC } from "react";

import { Chip } from "#web/ui/Chip/Chip.tsx";
import { EmptyState } from "#web/ui/EmptyState/EmptyState.tsx";
import { PageHeader } from "#web/ui/PageHeader/PageHeader.tsx";
import { SplitPane } from "#web/ui/SplitPane/SplitPane.tsx";
import { Tabs } from "#web/ui/Tabs/Tabs.tsx";
import { InboxItemPanel } from "../InboxItemPanel/InboxItemPanel.tsx";
import { InboxList } from "../InboxList/InboxList.tsx";
import type { InboxView } from "../loadInboxView.ts";
import { scopeInboxItems } from "../scopeInboxItems.ts";
import { inboxBody, inboxPage, listTabs } from "./InboxScreen.css.ts";
import { useInboxScreen } from "./InboxScreen.hook.ts";

export type InboxScreenProps = {
  readonly workspaceId: string;
  readonly view: InboxView;
  /** Whether the URL named the item (on narrow screens the list then gives way to it). */
  readonly isItemInUrl: boolean;
  /** The project scope (D75); null for All projects. */
  readonly scopeProjectId: string | null;
};

export const InboxScreen: FC<InboxScreenProps> = ({ workspaceId, view, isItemInUrl, scopeProjectId }) => {
  const { selectedItem } = view;
  const model = useInboxScreen(workspaceId, scopeInboxItems(view.inboxItems, scopeProjectId), selectedItem?.id ?? null);
  const list = (
    <>
      <div className={listTabs}>
        <Tabs label="Filter the inbox" tabs={model.tabs} activeId={model.filter} onSelect={model.handleFilterSelect} />
        {model.blockingCount > 0 ? <Chip tone="warning">Blocking {model.blockingCount}</Chip> : null}
      </div>
      {model.shownItems.length === 0 ? <EmptyState>{model.emptyText}</EmptyState> : null}
      <InboxList workspaceId={workspaceId} inboxItems={model.shownItems} selectedId={selectedItem?.id ?? null} />
    </>
  );
  const detail =
    selectedItem === null ? (
      <EmptyState>Nothing needs you.</EmptyState>
    ) : (
      <InboxItemPanel key={selectedItem.id} workspaceId={workspaceId} inboxItem={selectedItem} reviewedRun={view.reviewedRun} variant="detail" />
    );

  return (
    <div className={inboxPage}>
      <PageHeader title="Inbox" description="Questions and approvals from your runs, blocking first. j and k move, a approves, r rejects, e writes a reply." />
      <div className={inboxBody}>
        <SplitPane list={list} detail={detail} isDetailOpen={isItemInUrl} />
      </div>
    </div>
  );
};
