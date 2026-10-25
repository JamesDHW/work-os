import type { FC } from "react";

import type { Connection, Environment, Project, Runner, RunSummary } from "../../api/apiTypes.ts";
import { Card } from "../../ui/Card/Card.tsx";
import { EmptyState } from "../../ui/EmptyState/EmptyState.tsx";
import { PageHeader } from "../../ui/PageHeader/PageHeader.tsx";
import { Stack } from "../../ui/Stack/Stack.tsx";
import { CreateProjectDialog } from "../CreateProjectDialog/CreateProjectDialog.tsx";
import { ProjectTable } from "../ProjectTable/ProjectTable.tsx";

export type ProjectsScreenProps = {
  readonly workspaceId: string;
  readonly projects: readonly Project[];
  readonly runners: readonly Runner[];
  readonly environments: readonly Environment[];
  readonly connections: readonly Connection[];
  readonly runs: readonly RunSummary[];
};

export const ProjectsScreen: FC<ProjectsScreenProps> = ({ workspaceId, runners, environments, connections, projects, runs }) => {
  const addProject = <CreateProjectDialog workspaceId={workspaceId} runners={runners} environments={environments} connections={connections} />;
  const emptyText = runners.length === 0 ? "Pair a machine in Settings first, then add a folder on it as a project." : "Add a local folder as your first project.";

  return (
    <Stack gap="lg">
      <PageHeader title="Projects" description="Folders on your paired machines. Runs work in them, in a container." actions={addProject} />
      <Card padding="none">
        {projects.length === 0 ? <EmptyState>{emptyText}</EmptyState> : <ProjectTable workspaceId={workspaceId} projects={projects} runners={runners} runs={runs} />}
      </Card>
    </Stack>
  );
};
