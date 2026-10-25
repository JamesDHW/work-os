import type { FC } from "react";

import type { InboxItem, Project, RunSummary } from "../../api/apiTypes.ts";
import { InboxItemPanel } from "../../inbox/InboxItemPanel/InboxItemPanel.tsx";
import { isActiveRun } from "../../runs/isActiveRun.ts";
import { RunList } from "../../runs/RunList/RunList.tsx";
import { EmptyState } from "../../ui/EmptyState/EmptyState.tsx";
import { Heading } from "../../ui/Heading/Heading.tsx";
import { PageHeader } from "../../ui/PageHeader/PageHeader.tsx";
import { Stack } from "../../ui/Stack/Stack.tsx";

export type HomeScreenProps = {
  readonly workspaceId: string;
  readonly inboxItems: readonly InboxItem[];
  readonly runs: readonly RunSummary[];
  readonly projects: readonly Project[];
};

export const HomeScreen: FC<HomeScreenProps> = ({ inboxItems, runs, projects, workspaceId }) => {
  const blockingItems = inboxItems.filter((inboxItem) => inboxItem.status === "open" && inboxItem.isBlocking);
  const activeRuns = runs.filter(isActiveRun);

  return (
    <Stack gap="lg">
      <PageHeader title="Home" description="What needs you, and what is moving." />
      <Heading level="section">Needs you</Heading>
      {blockingItems.length === 0 ? <EmptyState>Nothing is waiting on you.</EmptyState> : null}
      {blockingItems.map((inboxItem) => (
        <InboxItemPanel key={inboxItem.id} workspaceId={workspaceId} inboxItem={inboxItem} reviewedRun={null} variant="card" />
      ))}
      <Heading level="section">Active runs</Heading>
      <RunList workspaceId={workspaceId} runs={activeRuns} projects={projects} emptyText="No runs are active." />
    </Stack>
  );
};
