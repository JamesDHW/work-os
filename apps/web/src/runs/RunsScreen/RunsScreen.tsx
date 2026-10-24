import type { FC } from "react";

import type { Project, RunSummary, Standard } from "../../api/apiTypes.ts";
import { Heading } from "../../ui/Heading/Heading.tsx";
import { PageHeader } from "../../ui/PageHeader/PageHeader.tsx";
import { Stack } from "../../ui/Stack/Stack.tsx";
import { isActiveRun } from "../isActiveRun.ts";
import { RunList } from "../RunList/RunList.tsx";
import { StartRunDialog } from "../StartRunDialog/StartRunDialog.tsx";

export type RunsScreenProps = {
  readonly workspaceId: string;
  readonly runs: readonly RunSummary[];
  readonly projects: readonly Project[];
  readonly standards: readonly Standard[];
};

export const RunsScreen: FC<RunsScreenProps> = ({ runs, workspaceId, projects, standards }) => {
  const activeRuns = runs.filter(isActiveRun);
  const finishedRuns = runs.filter((run) => !isActiveRun(run));
  const actions = <StartRunDialog workspaceId={workspaceId} projects={projects} standards={standards} />;

  return (
    <Stack gap="lg">
      <PageHeader title="Runs" description="Every run follows a standard against one project." actions={actions} />
      <Heading level="section">Active</Heading>
      <RunList workspaceId={workspaceId} runs={activeRuns} projects={projects} emptyText="No runs are active." />
      <Heading level="section">Finished</Heading>
      <RunList workspaceId={workspaceId} runs={finishedRuns} projects={projects} emptyText="No finished runs yet." />
    </Stack>
  );
};
