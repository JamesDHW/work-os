import type { FC } from "react";

import type { Capability, Connection, Environment, Project, ProjectKnowledge, Runner, RunSummary, Standard } from "#web/api/apiTypes.ts";
import { RunTable } from "#web/runs/RunTable/RunTable.tsx";
import { StartRunDialog } from "#web/runs/StartRunDialog/StartRunDialog.tsx";
import { Card } from "#web/ui/Card/Card.tsx";
import { KeyValue } from "#web/ui/KeyValue/KeyValue.tsx";
import { PageHeader } from "#web/ui/PageHeader/PageHeader.tsx";
import { SectionLabel } from "#web/ui/SectionLabel/SectionLabel.tsx";
import { StatusBadge } from "#web/ui/StatusBadge/StatusBadge.tsx";
import { Tabs } from "#web/ui/Tabs/Tabs.tsx";
import { PROJECT_TABS, RECENT_RUNS_SHOWN } from "../projects.constants.ts";
import { ProjectBindings } from "../ProjectBindings/ProjectBindings.tsx";
import { ProjectFileEditor } from "../ProjectFileEditor/ProjectFileEditor.tsx";
import { ProjectKnowledgeCard } from "../ProjectKnowledgeCard/ProjectKnowledgeCard.tsx";
import { ProjectSettings } from "../ProjectSettings/ProjectSettings.tsx";
import { projectColumn, projectColumns, projectPage } from "./ProjectScreen.css.ts";
import { useProjectScreen } from "./ProjectScreen.hook.ts";

export type ProjectScreenProps = {
  readonly workspaceId: string;
  readonly project: Project;
  readonly runners: readonly Runner[];
  readonly runs: readonly RunSummary[];
  readonly standards: readonly Standard[];
  readonly knowledge: ProjectKnowledge;
  readonly connections: readonly Connection[];
  readonly environments: readonly Environment[];
  readonly capabilities: readonly Capability[];
  /** PROJECT.md as committed (D74), for the raw tab. */
  readonly fileText: string;
};

export const ProjectScreen: FC<ProjectScreenProps> = ({ runners, project, workspaceId, standards, runs, knowledge, connections, environments, capabilities, fileText }) => {
  const model = useProjectScreen();
  const runner = runners.find((candidate) => candidate.id === project.location.runnerId);
  const actions = <StartRunDialog workspaceId={workspaceId} projects={[project]} standards={standards} projectId={project.id} />;
  const facts = [
    { label: "Machine", value: <StatusBadge tone={runner?.isOnline === true ? "success" : "neutral"} label={runner?.name ?? "Unknown machine"} /> },
    { label: "Folder", value: project.location.path, isMono: true },
    { label: "Environment", value: project.environmentId, isMono: true },
    { label: "Connections", value: project.connectionIds.length === 0 ? "Workspace defaults" : `${String(project.connectionIds.length)} chosen` },
  ];

  return (
    <div className={projectPage}>
      <PageHeader title={project.name} description={project.location.path} actions={actions} />
      <div className={projectColumns}>
        <div className={projectColumn}>
          <ProjectKnowledgeCard workspaceId={workspaceId} knowledge={knowledge} />
          <SectionLabel count={runs.length}>Recent runs</SectionLabel>
          <Card padding="none">
            <RunTable workspaceId={workspaceId} runs={runs.slice(0, RECENT_RUNS_SHOWN)} projects={[project]} emptyText="No runs on this project yet." />
          </Card>
        </div>
        <div className={projectColumn}>
          <Tabs label="Project configuration" tabs={PROJECT_TABS} activeId={model.tab} onSelect={model.handleTabSelect} />
          {model.tab === "file" ? (
            <ProjectFileEditor key={fileText} workspaceId={workspaceId} projectId={project.id} text={fileText} />
          ) : (
            <>
              <Card>
                <SectionLabel>Project</SectionLabel>
                <KeyValue entries={facts} />
              </Card>
              <ProjectSettings workspaceId={workspaceId} project={project} connections={connections} environments={environments} />
              <ProjectBindings key={JSON.stringify(project.standards)} workspaceId={workspaceId} project={project} standards={standards} capabilities={capabilities} connections={connections} />
            </>
          )}
        </div>
      </div>
    </div>
  );
};
