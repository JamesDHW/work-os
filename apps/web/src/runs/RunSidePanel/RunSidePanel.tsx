import type { FC } from "react";

import type { Capability, RunDetail } from "../../api/apiTypes.ts";
import { Chip } from "../../ui/Chip/Chip.tsx";
import { KeyValue } from "../../ui/KeyValue/KeyValue.tsx";
import { SectionLabel } from "../../ui/SectionLabel/SectionLabel.tsx";
import { Stack } from "../../ui/Stack/Stack.tsx";
import { Tabs } from "../../ui/Tabs/Tabs.tsx";
import { AddCapability } from "../AddCapability/AddCapability.tsx";
import { CapabilityCalls } from "../CapabilityCalls/CapabilityCalls.tsx";
import { ChangedFiles } from "../ChangedFiles/ChangedFiles.tsx";
import { describeSpec } from "../describeSpec.ts";
import { isActiveRun } from "../isActiveRun.ts";
import { RUN_PANEL_TABS, type RunPanelTab } from "../runs.constants.ts";
import { panelBody, panelTabs, sidePanel } from "./RunSidePanel.css.ts";
import { useRunSidePanel } from "./RunSidePanel.hook.ts";

export type RunSidePanelProps = {
  readonly workspaceId: string;
  readonly detail: RunDetail;
  readonly capabilities: readonly Capability[];
};

export const RunSidePanel: FC<RunSidePanelProps> = ({ workspaceId, detail, capabilities }) => {
  const model = useRunSidePanel();
  const tabs = RUN_PANEL_TABS.map((tab) => ({ ...tab, count: countFor(tab.id, detail) }));
  const availableCapabilities = capabilities.filter((capability) => !detail.capabilities.includes(capability.id));

  return (
    <section className={sidePanel} aria-label="Run details">
      <div className={panelTabs}>
        <Tabs label="Run details" tabs={tabs} activeId={model.activeTab} onSelect={model.handleTabSelect} />
      </div>
      <div className={panelBody}>
        <PanelContent tab={model.activeTab} workspaceId={workspaceId} detail={detail} availableCapabilities={availableCapabilities} />
      </div>
    </section>
  );
};

type PanelContentProps = {
  readonly tab: RunPanelTab;
  readonly workspaceId: string;
  readonly detail: RunDetail;
  readonly availableCapabilities: readonly Capability[];
};

const PanelContent: FC<PanelContentProps> = ({ tab, workspaceId, detail, availableCapabilities }) => {
  switch (tab) {
    case "changes":
      return <ChangedFiles changedFiles={detail.changedFiles} diff={detail.diff} />;
    case "capabilities":
      return (
        <Stack>
          <SectionLabel count={detail.capabilities.length}>Declared</SectionLabel>
          <Stack direction="row" gap="sm">
            {detail.capabilities.map((capabilityId) => (
              <Chip key={capabilityId} isMono>
                {capabilityId}
              </Chip>
            ))}
          </Stack>
          {isActiveRun(detail.run) ? <AddCapability workspaceId={workspaceId} runId={detail.run.id} availableCapabilities={availableCapabilities} /> : null}
          <SectionLabel count={detail.capabilityCalls.length}>Calls</SectionLabel>
          <CapabilityCalls calls={detail.capabilityCalls} />
        </Stack>
      );
    case "spec":
      return <KeyValue entries={describeSpec(detail.spec)} />;
    default:
      return tab satisfies never;
  }
};

const countFor = (tabId: RunPanelTab, detail: RunDetail): number | undefined => {
  switch (tabId) {
    case "changes":
      return detail.changedFiles.length;
    case "capabilities":
      return detail.capabilityCalls.length;
    case "spec":
      return undefined;
    default:
      return tabId satisfies never;
  }
};
