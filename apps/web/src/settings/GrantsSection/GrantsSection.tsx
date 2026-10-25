import type { FC } from "react";

import type { Grant } from "../../api/apiTypes.ts";
import { Button } from "../../ui/Button/Button.tsx";
import { EmptyState } from "../../ui/EmptyState/EmptyState.tsx";
import { ErrorNotice } from "../../ui/ErrorNotice/ErrorNotice.tsx";
import { RelativeTime } from "../../ui/RelativeTime/RelativeTime.tsx";
import { Table } from "../../ui/Table/Table.tsx";
import { TableCell } from "../../ui/Table/TableCell.tsx";
import { TableRow } from "../../ui/Table/TableRow.tsx";
import { GRANT_TABLE_COLUMNS } from "../settings.constants.ts";
import { SettingsSection } from "../SettingsSection/SettingsSection.tsx";
import { useGrantsSection } from "./GrantsSection.hook.ts";

export type GrantsSectionProps = {
  readonly workspaceId: string;
  readonly grants: readonly Grant[];
};

const describeScope = (scope: Grant["scope"]): string => (scope.kind === "run" ? `Run ${scope.runId}` : `Standard ${scope.standardId}`);

export const GrantsSection: FC<GrantsSectionProps> = ({ workspaceId, grants }) => {
  const model = useGrantsSection(workspaceId);

  return (
    <SettingsSection title="Approvals" description="Approvals you gave for longer than one call. Revoke one to be asked again.">
      <ErrorNotice message={model.errorMessage} />
      {grants.length === 0 ? (
        <EmptyState>No standing approvals.</EmptyState>
      ) : (
        <Table label="Standing approvals" columns={GRANT_TABLE_COLUMNS}>
          {grants.map((grant) => (
            <TableRow key={grant.id}>
              <TableCell kind="primary">{grant.capabilityId}</TableCell>
              <TableCell kind="mono">{grant.target}</TableCell>
              <TableCell kind="muted">{describeScope(grant.scope)}</TableCell>
              <TableCell kind="muted">
                <RelativeTime time={grant.createdAt} />
              </TableCell>
              <TableCell kind="shrink">
                <Button tone="ghost" onClick={model.handleRevokeClick(grant.id)}>
                  Revoke
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </Table>
      )}
    </SettingsSection>
  );
};
