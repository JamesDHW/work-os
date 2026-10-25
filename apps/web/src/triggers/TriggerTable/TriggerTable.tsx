import { Link } from "@tanstack/react-router";
import type { FC } from "react";

import type { Project, Trigger } from "../../api/apiTypes.ts";
import { Button } from "../../ui/Button/Button.tsx";
import { Chip } from "../../ui/Chip/Chip.tsx";
import { RelativeTime } from "../../ui/RelativeTime/RelativeTime.tsx";
import { Switch } from "../../ui/Switch/Switch.tsx";
import { Table } from "../../ui/Table/Table.tsx";
import { TableCell } from "../../ui/Table/TableCell.tsx";
import { TableRow } from "../../ui/Table/TableRow.tsx";
import { TRIGGER_TABLE_COLUMNS } from "../triggers.constants.ts";
import { rowActions } from "./TriggerTable.css.ts";
import type { TriggerTableModel } from "./TriggerTable.hook.ts";

export type TriggerTableProps = {
  readonly workspaceId: string;
  readonly triggers: readonly Trigger[];
  readonly projects: readonly Project[];
  readonly model: TriggerTableModel;
};

const describeNextFire = (nextFireAt: string | null): string | undefined => {
  if (nextFireAt === null) return undefined;

  return `Next: ${new Date(nextFireAt).toLocaleString()}`;
};

export const TriggerTable: FC<TriggerTableProps> = ({ workspaceId, triggers, projects, model }) => {
  const projectNames = new Map(projects.map((project) => [project.id, project.name]));
  return (
    <Table label="Triggers" columns={TRIGGER_TABLE_COLUMNS}>
      {triggers.map((trigger) => (
        <TableRow key={trigger.id}>
          <TableCell kind="shrink">
            <Switch label={`${trigger.name} is on`} isOn={trigger.isEnabled} onToggle={model.handleEnabledToggle(trigger)} isDisabled={model.busyTriggerId === trigger.id} />
          </TableCell>
          <TableCell kind="primary">{trigger.name}</TableCell>
          <TableCell kind="text" title={describeNextFire(trigger.nextFireAt)}>
            {trigger.description}
          </TableCell>
          <TableCell kind="mono">
            <Link to="/w/$workspaceId/standards/$standardId" params={{ workspaceId, standardId: trigger.standardId }}>
              {trigger.standardId}
            </Link>
          </TableCell>
          <TableCell kind="muted">{projectNames.get(trigger.projectId) ?? "Unknown project"}</TableCell>
          <TableCell kind="shrink">
            <Chip>{trigger.autonomy}</Chip>
          </TableCell>
          <TableCell kind="muted">{trigger.lastFiredAt === null ? "Never" : <RelativeTime time={trigger.lastFiredAt} />}</TableCell>
          <TableCell kind="numeric">{trigger.firingCount}</TableCell>
          <TableCell kind="shrink">
            <div className={rowActions}>
              <Button size="small" isBusy={model.busyTriggerId === trigger.id} onClick={model.handleFireClick(trigger)}>
                Fire now
              </Button>
              <Button size="small" tone="ghost" onClick={model.handleEditClick(trigger)}>
                Edit
              </Button>
              <Button size="small" tone="ghost" onClick={model.handleDeleteClick(trigger)}>
                Delete
              </Button>
            </div>
          </TableCell>
        </TableRow>
      ))}
    </Table>
  );
};
