import type { FC } from "react";

import type { ProviderUsage } from "#web/api/apiTypes.ts";
import { formatCost } from "#web/ui/formatCost.ts";
import { formatTokens } from "#web/ui/formatTokens.ts";
import { SectionLabel } from "#web/ui/SectionLabel/SectionLabel.tsx";
import { Stack } from "#web/ui/Stack/Stack.tsx";
import { Table } from "#web/ui/Table/Table.tsx";
import { TableCell } from "#web/ui/Table/TableCell.tsx";
import { TableRow } from "#web/ui/Table/TableRow.tsx";
import { PROVIDER_USAGE_COLUMNS } from "./ModelsSection.constants.ts";

export type ProviderUsageTableProps = {
  readonly usage: readonly ProviderUsage[];
};

export const ProviderUsageTable: FC<ProviderUsageTableProps> = ({ usage }) => {
  if (usage.length === 0) return null;

  return (
    <Stack>
      <SectionLabel>Last 30 days</SectionLabel>
      <Table label="Usage by provider" columns={PROVIDER_USAGE_COLUMNS}>
        {usage.map((entry) => (
          <TableRow key={entry.provider}>
            <TableCell kind="primary">{entry.provider}</TableCell>
            <TableCell kind="numeric">{entry.calls}</TableCell>
            <TableCell kind="numeric">{formatTokens(entry.inputTokens)}</TableCell>
            <TableCell kind="numeric">{formatTokens(entry.outputTokens)}</TableCell>
            <TableCell kind="numeric">{formatCost(entry.cost)}</TableCell>
          </TableRow>
        ))}
      </Table>
    </Stack>
  );
};
