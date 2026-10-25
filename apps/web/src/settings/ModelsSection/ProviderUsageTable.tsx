import type { FC } from "react";

import type { ProviderUsage } from "../../api/apiTypes.ts";
import { formatCost } from "../../runs/formatCost.ts";
import { formatTokens } from "../../runs/formatTokens.ts";
import { SectionLabel } from "../../ui/SectionLabel/SectionLabel.tsx";
import { Stack } from "../../ui/Stack/Stack.tsx";
import { Table } from "../../ui/Table/Table.tsx";
import { TableCell } from "../../ui/Table/TableCell.tsx";
import { TableRow } from "../../ui/Table/TableRow.tsx";
import { PROVIDER_USAGE_COLUMNS } from "./models.constants.ts";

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
