import { Link } from "@tanstack/react-router";
import type { FC } from "react";

import type { Standard, StandardSignals, StandardStats } from "../../api/apiTypes.ts";
import { Card } from "../../ui/Card/Card.tsx";
import { Chip } from "../../ui/Chip/Chip.tsx";
import { EmptyState } from "../../ui/EmptyState/EmptyState.tsx";
import { PageHeader } from "../../ui/PageHeader/PageHeader.tsx";
import { RelativeTime } from "../../ui/RelativeTime/RelativeTime.tsx";
import { Table } from "../../ui/Table/Table.tsx";
import { TableCell } from "../../ui/Table/TableCell.tsx";
import { TableRow } from "../../ui/Table/TableRow.tsx";
import { formatTokens } from "../../runs/formatTokens.ts";
import { describeAcceptance } from "../describeAcceptance.ts";
import { STANDARD_TABLE_COLUMNS } from "../standards.constants.ts";
import { standardCell, standardDescribes, standardLink, standardsPage } from "./StandardsScreen.css.ts";
import { useStandardsScreen } from "./StandardsScreen.hook.ts";

export type StandardsScreenProps = {
  readonly workspaceId: string;
  readonly standards: readonly Standard[];
  readonly stats: readonly StandardStats[];
  readonly signals: readonly StandardSignals[];
};

export const StandardsScreen: FC<StandardsScreenProps> = ({ standards, stats, signals, workspaceId }) => {
  const model = useStandardsScreen(workspaceId);
  const statsById = new Map(stats.map((entry) => [entry.standardId, entry]));
  const signalsById = new Map(signals.map((entry) => [entry.standardId, entry.observationCount]));

  return (
    <div className={standardsPage}>
      <PageHeader title="Standards" description="Each kind of work: what good looks like, who does it, what it may touch, and how far it is trusted." />
      <Card padding="none">
        {standards.length === 0 ? <EmptyState>No standards are installed.</EmptyState> : null}
        <Table label="Standards" columns={STANDARD_TABLE_COLUMNS}>
          {standards.map((standard) => {
            const standardStats = statsById.get(standard.id);
            return (
              <TableRow key={standard.id} onOpen={model.handleRowOpen(standard.id)}>
                <TableCell kind="primary" title={standard.describes}>
                  <span className={standardCell}>
                    <Link className={standardLink} to="/w/$workspaceId/standards/$standardId" params={{ workspaceId, standardId: standard.id }}>
                      {standard.id}
                    </Link>
                    <span className={standardDescribes}>{standard.describes}</span>
                  </span>
                </TableCell>
                <TableCell kind="mono">{standard.agentId}</TableCell>
                <TableCell kind="shrink">
                  <Chip tone={standard.autonomy === "trusted" ? "success" : "neutral"}>{standard.autonomy}</Chip>
                </TableCell>
                <TableCell kind="muted">{standard.review}</TableCell>
                <TableCell kind="numeric">{standard.checks.length}</TableCell>
                <TableCell kind="numeric">{standard.capabilities.length}</TableCell>
                <TableCell kind="muted">{standardStats === undefined ? "Never" : <RelativeTime time={standardStats.lastRunAt} />}</TableCell>
                <TableCell kind="numeric">{describeAcceptance(standardStats)}</TableCell>
                <TableCell kind="numeric">{formatTokens(standardStats?.averageTokens ?? 0)}</TableCell>
                <TableCell kind="numeric" title="Observations in the last 30 days; open the standard for What went wrong.">
                  {signalsById.get(standard.id) ?? 0}
                </TableCell>
              </TableRow>
            );
          })}
        </Table>
      </Card>
    </div>
  );
};
