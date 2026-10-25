import type { FC } from "react";

import type { Runner } from "../../api/apiTypes.ts";
import { Button } from "../../ui/Button/Button.tsx";
import { Card } from "../../ui/Card/Card.tsx";
import { EmptyState } from "../../ui/EmptyState/EmptyState.tsx";
import { ErrorNotice } from "../../ui/ErrorNotice/ErrorNotice.tsx";
import { Heading, MutedText } from "../../ui/Heading/Heading.tsx";
import { StatusBadge } from "../../ui/StatusBadge/StatusBadge.tsx";
import { commandText, settingsList, settingsMeta, settingsRow } from "../settings.css.ts";
import { useMachinesSection } from "./MachinesSection.hook.ts";

export type MachinesSectionProps = {
  readonly workspaceId: string;
  readonly runners: readonly Runner[];
};

export const MachinesSection: FC<MachinesSectionProps> = ({ workspaceId, runners }) => {
  const model = useMachinesSection(workspaceId);

  return (
    <Card>
      <Heading level="section">Machines</Heading>
      <MutedText>A machine runs the work-os runner. Projects are folders on a machine; runs execute in containers there.</MutedText>
      {runners.length === 0 ? <EmptyState>No machines are paired yet.</EmptyState> : null}
      <ul className={settingsList}>
        {runners.map((runner) => (
          <li key={runner.id} className={settingsRow}>
            <span>
              {runner.name} <span className={settingsMeta}>({runner.platform})</span>
            </span>
            <StatusBadge tone={runner.isOnline ? "success" : "neutral"} label={runner.isOnline ? "Online" : "Offline"} />
          </li>
        ))}
      </ul>
      {model.pairingCode === null ? null : (
        <>
          <MutedText>Run this on that machine within ten minutes (from a work-os checkout: pnpm work-os …). Its runner picks the pairing up when it next starts.</MutedText>
          <pre className={commandText}>
            work-os pair {window.location.origin} {model.pairingCode.code}
          </pre>
        </>
      )}
      <ErrorNotice message={model.errorMessage} />
      <div>
        <Button disabled={model.isBusy} onClick={model.handlePairClick}>
          Pair a machine
        </Button>
      </div>
    </Card>
  );
};
