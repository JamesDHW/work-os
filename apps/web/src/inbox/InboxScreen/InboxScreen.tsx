import type { FC } from "react";

import { EmptyState } from "../../ui/EmptyState/EmptyState.tsx";
import { PageHeader } from "../../ui/PageHeader/PageHeader.tsx";
import { SplitPane } from "../../ui/SplitPane/SplitPane.tsx";
import { Tabs } from "../../ui/Tabs/Tabs.tsx";
import { InboxItemPanel } from "../InboxItemPanel/InboxItemPanel.tsx";
import { InboxList } from "../InboxList/InboxList.tsx";
import type { InboxView } from "../loadInboxView.ts";
import { inboxBody, inboxPage, listTabs } from "./InboxScreen.css.ts";
import { useInboxScreen } from "./InboxScreen.hook.ts";

export type InboxScreenProps = {
  readonly workspaceId: string;
  readonly view: InboxView;
  /** Whether the URL named the item (on narrow screens the list then gives way to it). */
  readonly isItemInUrl: boolean;
};

export const InboxScreen: FC<InboxScreenProps> = ({ workspaceId, view, isItemInUrl }) => {
  const { selectedItem } = view;
  const model = useInboxScreen(workspaceId, view.inboxItems, selectedItem?.id ?? null);
  const list = (
    <>
      <div className={listTabs}>
        <Tabs label="Filter the inbox" tabs={model.tabs} activeId={model.filter} onSelect={model.handleFilterSelect} />
      </div>
      {model.openItems.length === 0 ? <EmptyState>Nothing waits on you here.</EmptyState> : null}
      <InboxList workspaceId={workspaceId} openItems={model.openItems} handledItems={model.handledItems} selectedId={selectedItem?.id ?? null} />
    </>
  );
  const detail =
    selectedItem === null ? (
      <EmptyState>Nothing needs you right now.</EmptyState>
    ) : (
      <InboxItemPanel key={selectedItem.id} workspaceId={workspaceId} inboxItem={selectedItem} reviewedRun={view.reviewedRun} variant="detail" />
    );

  return (
    <div className={inboxPage}>
      <PageHeader title="Inbox" description="j and k move, a approves, r rejects, e writes a reply." />
      <div className={inboxBody}>
        <SplitPane list={list} detail={detail} isDetailOpen={isItemInUrl} />
      </div>
    </div>
  );
};
