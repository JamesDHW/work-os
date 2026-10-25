import type { FC } from "react";

import type { Project, Runner } from "#web/api/apiTypes.ts";
import { Button } from "#web/ui/Button/Button.tsx";
import { Card } from "#web/ui/Card/Card.tsx";
import { EmptyState } from "#web/ui/EmptyState/EmptyState.tsx";
import { ErrorNotice } from "#web/ui/ErrorNotice/ErrorNotice.tsx";
import { MutedText } from "#web/ui/Heading/Heading.tsx";
import { Icon } from "#web/ui/Icon/Icon.tsx";
import { RelativeTime } from "#web/ui/RelativeTime/RelativeTime.tsx";
import { StatusBadge } from "#web/ui/StatusBadge/StatusBadge.tsx";
import { Table } from "#web/ui/Table/Table.tsx";
import { TableCell } from "#web/ui/Table/TableCell.tsx";
import { TableRow } from "#web/ui/Table/TableRow.tsx";
import { commandText } from "../settings.css.ts";
import { SettingsSection } from "../SettingsSection/SettingsSection.tsx";
import { MACHINE_TABLE_COLUMNS, PLATFORM_LABELS } from "./machines.constants.ts";
import { useMachinesSection } from "./MachinesSection.hook.ts";

export type MachinesSectionProps = {
  readonly workspaceId: string;
  readonly runners: readonly Runner[];
  readonly projects: readonly Project[];
};

export const MachinesSection: FC<MachinesSectionProps> = ({ workspaceId, runners, projects }) => {
  const model = useMachinesSection(workspaceId);

  return (
    <SettingsSection
      title="Machines"
      description="A machine runs the work-os runner. Projects are folders on a machine; runs execute in containers there."
      actions={
        <Button tone="primary" disabled={model.isBusy} onClick={model.handlePairClick}>
          <Icon name="plus" />
          Pair a machine
        </Button>
      }
    >
      {model.pairingCode === null ? null : (
        <Card>
          <MutedText>Run this on that machine within ten minutes (from a work-os checkout: pnpm work-os …). Its runner picks the pairing up when it next starts.</MutedText>
          <pre className={commandText}>
            work-os pair {window.location.origin} {model.pairingCode.code}
          </pre>
        </Card>
      )}
      <ErrorNotice message={model.errorMessage} />
      {runners.length === 0 ? (
        <EmptyState>No machines are paired yet.</EmptyState>
      ) : (
        <Table label="Machines" columns={MACHINE_TABLE_COLUMNS}>
          {runners.map((runner) => (
            <TableRow key={runner.id}>
              <TableCell kind="primary">{runner.name}</TableCell>
              <TableCell kind="muted">{PLATFORM_LABELS[runner.platform]}</TableCell>
              <TableCell kind="numeric">{projects.filter((project) => project.location.runnerId === runner.id).length}</TableCell>
              <TableCell kind="muted">{runner.lastSeenAt === null ? "Never" : <RelativeTime time={runner.lastSeenAt} />}</TableCell>
              <TableCell kind="shrink">
                <StatusBadge tone={runner.isOnline ? "success" : "neutral"} label={runner.isOnline ? "Online" : "Offline"} />
              </TableCell>
            </TableRow>
          ))}
        </Table>
      )}
    </SettingsSection>
  );
};
