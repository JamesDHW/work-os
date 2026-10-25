import type { FC } from "react";

import type { Project, Signal, Standard, Trigger, TriggerSource } from "../../api/apiTypes.ts";
import { Button } from "../../ui/Button/Button.tsx";
import { EmptyState } from "../../ui/EmptyState/EmptyState.tsx";
import { Icon } from "../../ui/Icon/Icon.tsx";
import { PageHeader } from "../../ui/PageHeader/PageHeader.tsx";
import { Stack } from "../../ui/Stack/Stack.tsx";
import { Tabs } from "../../ui/Tabs/Tabs.tsx";
import { SignalTable } from "../SignalTable/SignalTable.tsx";
import { TriggerDialog } from "../TriggerDialog/TriggerDialog.tsx";
import { TriggerTable } from "../TriggerTable/TriggerTable.tsx";
import { useTriggerTable, type TriggerTableModel } from "../TriggerTable/TriggerTable.hook.ts";
import { useTriggersScreen } from "./TriggersScreen.hook.ts";

export type TriggersScreenProps = {
  readonly workspaceId: string;
  readonly triggers: readonly Trigger[];
  readonly signals: readonly Signal[];
  readonly sources: readonly TriggerSource[];
  readonly standards: readonly Standard[];
  readonly projects: readonly Project[];
};

type TriggerListProps = {
  readonly workspaceId: string;
  readonly triggers: readonly Trigger[];
  readonly projects: readonly Project[];
  readonly table: TriggerTableModel;
};

const TriggerList: FC<TriggerListProps> = ({ workspaceId, triggers, projects, table }) => {
  if (triggers.length === 0) return <EmptyState>No triggers yet. A trigger runs a standard on a schedule or when a source sees something.</EmptyState>;

  return <TriggerTable workspaceId={workspaceId} triggers={triggers} projects={projects} model={table} />;
};

export const TriggersScreen: FC<TriggersScreenProps> = ({ workspaceId, triggers, signals, sources, standards, projects }) => {
  const model = useTriggersScreen();
  const table = useTriggerTable(workspaceId, model.handleEdit);
  const tabs = [
    { id: "triggers", label: "Triggers", count: triggers.length },
    { id: "signals", label: "Signals", count: signals.length },
  ];

  return (
    <Stack gap="lg">
      <PageHeader
        title="Triggers"
        description="Runs that start on a schedule or when something happens outside, each acting for the person who made it."
        actions={
          <Button tone="primary" onClick={model.handleNewClick} disabled={projects.length === 0}>
            <Icon name="plus" />
            New trigger
          </Button>
        }
      />
      <Tabs label="Triggers and signals" tabs={tabs} activeId={model.tab} onSelect={model.handleTabSelect} />
      {model.tab === "signals" ? <SignalTable signals={signals} projects={projects} /> : <TriggerList workspaceId={workspaceId} triggers={triggers} projects={projects} table={table} />}
      <TriggerDialog
        workspaceId={workspaceId}
        trigger={model.editedTrigger}
        isOpen={model.isDialogOpen}
        onOpenChange={model.handleDialogOpenChange}
        standards={standards}
        projects={projects}
        sources={sources}
      />
    </Stack>
  );
};
