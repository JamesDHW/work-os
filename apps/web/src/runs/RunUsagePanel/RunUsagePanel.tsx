import type { FC } from "react";

import type { RunUsage } from "#web/api/apiTypes.ts";
import { EmptyState } from "#web/ui/EmptyState/EmptyState.tsx";
import { KeyValue } from "#web/ui/KeyValue/KeyValue.tsx";
import { Stack } from "#web/ui/Stack/Stack.tsx";
import { Table } from "#web/ui/Table/Table.tsx";
import { TableCell } from "#web/ui/Table/TableCell.tsx";
import { TableRow } from "#web/ui/Table/TableRow.tsx";
import { formatCost } from "#web/ui/formatCost.ts";
import { formatTokens } from "#web/ui/formatTokens.ts";
import { USAGE_TABLE_COLUMNS } from "../runs.constants.ts";

export type RunUsagePanelProps = {
  readonly usage: RunUsage;
};

/** Every model call of the run (D60). Cost appears only where the provider has prices; local models show tokens only. */
export const RunUsagePanel: FC<RunUsagePanelProps> = ({ usage }) => {
  if (usage.calls.length === 0) return <EmptyState>No model calls are recorded yet. They appear when the agent pauses or finishes.</EmptyState>;

  const { totals } = usage;
  return (
    <Stack>
      <KeyValue
        entries={[
          { label: "Calls", value: String(totals.calls) },
          { label: "Input tokens", value: formatTokens(totals.inputTokens) },
          { label: "Output tokens", value: formatTokens(totals.outputTokens) },
          { label: "Cache read", value: formatTokens(totals.cacheReadTokens) },
          { label: "Estimated cost", value: formatCost(totals.cost) },
        ]}
      />
      <Table label="Model calls" columns={USAGE_TABLE_COLUMNS}>
        {usage.calls.map((call) => (
          <TableRow key={call.id}>
            <TableCell kind="mono">
              {call.provider}/{call.model}
            </TableCell>
            <TableCell kind="muted">{call.thinkingLevel ?? "not recorded"}</TableCell>
            <TableCell kind="numeric">{formatTokens(call.inputTokens)}</TableCell>
            <TableCell kind="numeric">{formatTokens(call.outputTokens)}</TableCell>
            <TableCell kind="numeric">{formatTokens(call.cacheReadTokens)}</TableCell>
            <TableCell kind="numeric">{formatCost(call.cost)}</TableCell>
          </TableRow>
        ))}
      </Table>
    </Stack>
  );
};
