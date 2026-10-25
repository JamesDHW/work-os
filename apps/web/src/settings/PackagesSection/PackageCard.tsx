import type { FC } from "react";

import type { PackageSummary } from "#web/api/apiTypes.ts";
import { Button } from "#web/ui/Button/Button.tsx";
import { Card } from "#web/ui/Card/Card.tsx";
import { Chip } from "#web/ui/Chip/Chip.tsx";
import { SectionLabel } from "#web/ui/SectionLabel/SectionLabel.tsx";
import { Stack } from "#web/ui/Stack/Stack.tsx";
import { describeCounts } from "./describeCounts.ts";
import { PACKAGE_ORIGIN_LABELS } from "./packages.constants.ts";
import type { PackagesSectionModel } from "./PackagesSection.hook.ts";
import { manifestText, packageActions, packageDirectory, packageHeader, packageName, problemList } from "./PackagesSection.css.ts";

export type PackageCardProps = {
  readonly summary: PackageSummary;
  /** Update and Remove, for a plugin; null for the workspace's own package. */
  readonly model: PackagesSectionModel | null;
};

export const PackageCard: FC<PackageCardProps> = ({ summary, model }) => (
  <Card>
    <section aria-label={`Package ${summary.name}`}>
      <Stack gap="sm">
        <div className={packageHeader}>
          <h3 className={packageName}>{summary.name}</h3>
          <Chip tone={summary.origin === "workspace" ? "accent" : "neutral"}>{PACKAGE_ORIGIN_LABELS[summary.origin]}</Chip>
          <Chip isMono>{summary.version}</Chip>
          {summary.hasCode ? <Chip isMono>src/extension.ts</Chip> : null}
          {summary.problems.length === 0 ? <Chip tone="success">Valid</Chip> : <Chip tone="danger">{`${String(summary.problems.length)} problems`}</Chip>}
          {model === null ? null : <PluginActions summary={summary} model={model} />}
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

type PluginActionsProps = {
  readonly summary: PackageSummary;
  readonly model: PackagesSectionModel;
};

const PluginActions: FC<PluginActionsProps> = ({ summary, model }) => (
  <span className={packageActions}>
    {summary.isLinked ? (
      <Chip title="A linked folder: edits there show at once">Linked</Chip>
    ) : (
      <Button size="small" isBusy={model.busyName === summary.name} onClick={model.handleUpdate(summary.name)}>
        Update
      </Button>
    )}
    <Button size="small" tone="danger" disabled={model.busyName === summary.name} onClick={model.handleRemove(summary.name)}>
      Remove
    </Button>
  </span>
);
