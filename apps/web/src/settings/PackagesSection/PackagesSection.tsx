import type { FC } from "react";

import type { PackageSummary } from "../../api/apiTypes.ts";
import { Card } from "../../ui/Card/Card.tsx";
import { Chip } from "../../ui/Chip/Chip.tsx";
import { SectionLabel } from "../../ui/SectionLabel/SectionLabel.tsx";
import { Stack } from "../../ui/Stack/Stack.tsx";
import { SettingsSection } from "../SettingsSection/SettingsSection.tsx";
import { AddPackageDialog } from "./AddPackageDialog.tsx";
import { PACKAGE_ORIGIN_LABELS } from "./packages.constants.ts";
import { manifestText, packageDirectory, packageHeader, packageName, problemList } from "./PackagesSection.css.ts";

export type PackagesSectionProps = {
  readonly workspaceId: string;
  readonly packages: readonly PackageSummary[];
};

const countOf = (count: number, noun: string): string => `${String(count)} ${noun}${count === 1 ? "" : "s"}`;

const describeCounts = (counts: PackageSummary["entryCounts"]): string =>
  [countOf(counts.standards, "standard"), countOf(counts.agents, "agent"), countOf(counts.skills, "skill"), countOf(counts.environments, "environment")].join(" · ");

/** The package chain (§5.14): later packages win when two define the same id; the workspace's own package is last. */
export const PackagesSection: FC<PackagesSectionProps> = ({ workspaceId, packages }) => (
  <SettingsSection
    title="Packages"
    description="Where this workspace's standards, agents, skills and environments come from. A later package overrides an earlier one with the same id."
    actions={<AddPackageDialog workspaceId={workspaceId} />}
  >
    <Stack gap="md">
      {packages.map((summary) => (
        <PackageCard key={`${summary.origin}:${summary.name}`} summary={summary} />
      ))}
    </Stack>
  </SettingsSection>
);

const PackageCard: FC<{ readonly summary: PackageSummary }> = ({ summary }) => (
  <Card>
    <section aria-label={`Package ${summary.name}`}>
      <Stack gap="sm">
        <div className={packageHeader}>
          <h3 className={packageName}>{summary.name}</h3>
          <Chip tone={summary.origin === "workspace" ? "accent" : "neutral"}>{PACKAGE_ORIGIN_LABELS[summary.origin]}</Chip>
          {summary.hasCode ? <Chip isMono>src/extension.ts</Chip> : null}
          {summary.problems.length === 0 ? <Chip tone="success">Valid</Chip> : <Chip tone="danger">{`${String(summary.problems.length)} problems`}</Chip>}
        </div>
        <span className={packageDirectory}>{summary.directory}</span>
        <span>{describeCounts(summary.entryCounts)}</span>
        {summary.problems.length === 0 ? null : (
          <ul className={problemList} aria-label={`Problems in ${summary.name}`}>
            {summary.problems.map((problem) => (
              <li key={problem}>{problem}</li>
            ))}
          </ul>
        )}
        <SectionLabel>workos.yaml</SectionLabel>
        <pre className={manifestText}>{summary.manifest}</pre>
      </Stack>
    </section>
  </Card>
);
