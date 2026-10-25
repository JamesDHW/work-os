import type { FC } from "react";

import type { PackageSummary } from "#web/api/apiTypes.ts";
import { Card } from "#web/ui/Card/Card.tsx";
import { Chip } from "#web/ui/Chip/Chip.tsx";
import { EmptyState } from "#web/ui/EmptyState/EmptyState.tsx";
import { SectionLabel } from "#web/ui/SectionLabel/SectionLabel.tsx";
import { Stack } from "#web/ui/Stack/Stack.tsx";
import { Table } from "#web/ui/Table/Table.tsx";
import { TableCell } from "#web/ui/Table/TableCell.tsx";
import { TableRow } from "#web/ui/Table/TableRow.tsx";
import { SettingsSection } from "../SettingsSection/SettingsSection.tsx";
import { AddPackageDialog } from "./AddPackageDialog.tsx";
import { describeCounts } from "./describeCounts.ts";
import { BUILT_IN_COLUMNS } from "./packages.constants.ts";
import { PackageCard } from "./PackageCard.tsx";
import { usePackagesSection } from "./PackagesSection.hook.ts";

export type PackagesSectionProps = {
  readonly workspaceId: string;
  readonly packages: readonly PackageSummary[];
};

/** D71: built-ins are always there, plugins are added here, and the workspace's own package wins over both. */
export const PackagesSection: FC<PackagesSectionProps> = ({ workspaceId, packages }) => {
  const model = usePackagesSection(workspaceId);
  const builtIns = packages.filter((summary) => summary.origin === "bundled");
  const plugins = packages.filter((summary) => summary.origin === "installed");
  const own = packages.filter((summary) => summary.origin === "workspace");

  return (
    <SettingsSection
      title="Packages"
      description="Where this workspace's standards, agents, skills, environments and connectors come from. A later package overrides an earlier one with the same id; the workspace's own package is last."
      actions={<AddPackageDialog workspaceId={workspaceId} />}
    >
      <Stack gap="md">
        <SectionLabel count={builtIns.length}>Built in</SectionLabel>
        <BuiltInTable builtIns={builtIns} />
        <SectionLabel count={plugins.length}>Plugins</SectionLabel>
        {plugins.length === 0 ? <EmptyState>No plugins. Add one by folder or Git URL; its code runs on this server.</EmptyState> : null}
        {plugins.map((summary) => (
          <PackageCard key={summary.name} summary={summary} model={model} />
        ))}
        <SectionLabel>This workspace</SectionLabel>
        {own.map((summary) => (
          <PackageCard key={summary.name} summary={summary} model={null} />
        ))}
      </Stack>
    </SettingsSection>
  );
};

type BuiltInTableProps = {
  readonly builtIns: readonly PackageSummary[];
};

const BuiltInTable: FC<BuiltInTableProps> = ({ builtIns }) => (
  <Card padding="none">
    <Table label="Built-in packages" columns={BUILT_IN_COLUMNS}>
      {builtIns.map((summary) => (
        <TableRow key={summary.name}>
          <TableCell kind="primary">
            <section aria-label={`Package ${summary.name}`}>
              {summary.name} {summary.hasCode ? <Chip isMono>code</Chip> : null}
            </section>
          </TableCell>
          <TableCell kind="mono">{summary.version}</TableCell>
          <TableCell kind="muted">{describeCounts(summary.entryCounts)}</TableCell>
          <TableCell kind="shrink">{summary.problems.length === 0 ? <Chip tone="success">Valid</Chip> : <Chip tone="danger">{`${String(summary.problems.length)} problems`}</Chip>}</TableCell>
        </TableRow>
      ))}
    </Table>
  </Card>
);
