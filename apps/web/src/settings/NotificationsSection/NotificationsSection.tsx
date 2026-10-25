import type { FC } from "react";

import type { PushDevice } from "../../api/apiTypes.ts";
import { Button } from "../../ui/Button/Button.tsx";
import { Card } from "../../ui/Card/Card.tsx";
import { Chip } from "../../ui/Chip/Chip.tsx";
import { EmptyState } from "../../ui/EmptyState/EmptyState.tsx";
import { ErrorNotice } from "../../ui/ErrorNotice/ErrorNotice.tsx";
import { MutedText } from "../../ui/Heading/Heading.tsx";
import { RelativeTime } from "../../ui/RelativeTime/RelativeTime.tsx";
import { SectionLabel } from "../../ui/SectionLabel/SectionLabel.tsx";
import { Stack } from "../../ui/Stack/Stack.tsx";
import { Table } from "../../ui/Table/Table.tsx";
import { TableCell } from "../../ui/Table/TableCell.tsx";
import { TableRow } from "../../ui/Table/TableRow.tsx";
import { DEVICE_TABLE_COLUMNS } from "../settings.constants.ts";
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
