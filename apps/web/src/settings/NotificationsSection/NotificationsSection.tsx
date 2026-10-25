import type { FC } from "react";

import type { PushDevice } from "#web/api/apiTypes.ts";
import { Button } from "#web/ui/Button/Button.tsx";
import { Card } from "#web/ui/Card/Card.tsx";
import { Chip } from "#web/ui/Chip/Chip.tsx";
import { EmptyState } from "#web/ui/EmptyState/EmptyState.tsx";
import { ErrorNotice } from "#web/ui/ErrorNotice/ErrorNotice.tsx";
import { MutedText } from "#web/ui/Heading/Heading.tsx";
import { RelativeTime } from "#web/ui/RelativeTime/RelativeTime.tsx";
import { SectionLabel } from "#web/ui/SectionLabel/SectionLabel.tsx";
import { Stack } from "#web/ui/Stack/Stack.tsx";
import { Table } from "#web/ui/Table/Table.tsx";
import { TableCell } from "#web/ui/Table/TableCell.tsx";
import { TableRow } from "#web/ui/Table/TableRow.tsx";
import { KeyValue } from "#web/ui/KeyValue/KeyValue.tsx";
import { DEVICE_TABLE_COLUMNS } from "../settings.constants.ts";
import { PERMISSION_LABELS } from "./notifications.constants.ts";
import { useNotificationsSection, type NotificationsSectionModel } from "./NotificationsSection.hook.ts";
import type { ThisDevice } from "./readThisDevice.ts";

export type NotificationsSectionProps = {
  readonly workspaceId: string;
  readonly devices: readonly PushDevice[];
};

/** A browser that can push and has not been blocked from showing notifications. */
const isEnableable = (thisDevice: ThisDevice | null): boolean => thisDevice?.permission === "default" || thisDevice?.permission === "granted";

export const NotificationsSection: FC<NotificationsSectionProps> = ({ workspaceId, devices }) => {
  const model = useNotificationsSection(workspaceId, devices);
  const canEnable = isEnableable(model.thisDevice) && !model.isSubscribedHere;

  return (
    <Stack gap="md">
      <Card>
        <SectionLabel>This device</SectionLabel>
        <MutedText>{model.stateText}</MutedText>
        <DeviceChecks thisDevice={model.thisDevice} testReceipt={model.testReceipt} />
        <ErrorNotice message={model.errorMessage} />
        <Stack direction="row" gap="sm">
          {canEnable ? (
            <Button disabled={model.isBusy} onClick={model.handleEnableClick}>
              Turn on notifications here
            </Button>
          ) : null}
          <Button disabled={model.isBusy || devices.length === 0} onClick={model.handleTestClick}>
            Send a test notification
          </Button>
        </Stack>
      </Card>
      {devices.length === 0 ? <EmptyState>No device gets notifications yet.</EmptyState> : <DeviceTable devices={devices} model={model} />}
    </Stack>
  );
};

type DeviceChecksProps = {
  readonly thisDevice: ThisDevice | null;
  readonly testReceipt: string | null;
};

/** The three things a push needs in this browser: permission, the service worker, and a test that arrived. */
const DeviceChecks: FC<DeviceChecksProps> = ({ thisDevice, testReceipt }) => {
  if (thisDevice === null) return null;

  const entries = [
    { label: "Permission", value: PERMISSION_LABELS[thisDevice.permission] },
    { label: "Service worker", value: thisDevice.hasServiceWorker ? "Registered" : "Not registered" },
    { label: "Last test", value: testReceipt ?? "Not sent from here yet" },
  ];
  return <KeyValue entries={entries} />;
};

type DeviceTableProps = {
  readonly devices: readonly PushDevice[];
  readonly model: NotificationsSectionModel;
};

const DeviceTable: FC<DeviceTableProps> = ({ devices, model }) => (
  <Card padding="none">
    <Table label="Devices" columns={DEVICE_TABLE_COLUMNS}>
      {devices.map((device) => (
        <TableRow key={device.endpoint}>
          <TableCell kind="primary">
            {device.host} {device.endpoint === model.thisDevice?.endpoint ? <Chip tone="accent">This device</Chip> : null}
          </TableCell>
          <TableCell kind="muted">
            <RelativeTime time={device.createdAt} />
          </TableCell>
          <TableCell kind="shrink">
            <Button tone="ghost" onClick={model.handleRemove(device.endpoint)}>
              Turn off
            </Button>
          </TableCell>
        </TableRow>
      ))}
    </Table>
  </Card>
);
