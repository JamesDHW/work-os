import { Link } from "@tanstack/react-router";
import type { FC } from "react";

import type { Connection, Environment, Project, ProjectKnowledge, Runner, RunSummary, Standard } from "../../api/apiTypes.ts";
import { RunTable } from "../../runs/RunTable/RunTable.tsx";
import { StartRunDialog } from "../../runs/StartRunDialog/StartRunDialog.tsx";
import { Card } from "../../ui/Card/Card.tsx";
import { Chip } from "../../ui/Chip/Chip.tsx";
import { KeyValue } from "../../ui/KeyValue/KeyValue.tsx";
import { PageHeader } from "../../ui/PageHeader/PageHeader.tsx";
import { SectionLabel } from "../../ui/SectionLabel/SectionLabel.tsx";
import { StatusBadge } from "../../ui/StatusBadge/StatusBadge.tsx";
import { RECENT_RUNS_SHOWN } from "../projects.constants.ts";
import { ProjectKnowledgeCard } from "../ProjectKnowledgeCard/ProjectKnowledgeCard.tsx";
import { ProjectSettings } from "../ProjectSettings/ProjectSettings.tsx";
import { projectColumn, projectColumns, projectPage, standardList } from "./ProjectScreen.css.ts";

export type ProjectScreenProps = {
  readonly workspaceId: string;
  readonly project: Project;
  readonly runners: readonly Runner[];
  readonly runs: readonly RunSummary[];
  readonly standards: readonly Standard[];
  readonly knowledge: ProjectKnowledge;
  readonly connections: readonly Connection[];
  readonly environments: readonly Environment[];
};

export const ProjectScreen: FC<ProjectScreenProps> = ({ runners, project, workspaceId, standards, runs, knowledge, connections, environments }) => {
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
          <Card>
            <SectionLabel>Project</SectionLabel>
            <KeyValue entries={facts} />
          </Card>
          <ProjectSettings workspaceId={workspaceId} project={project} connections={connections} environments={environments} />
          <Card>
            <SectionLabel count={standards.length}>Standards</SectionLabel>
            <div className={standardList}>
              {standards.map((standard) => (
                <Link key={standard.id} to="/w/$workspaceId/standards/$standardId" params={{ workspaceId, standardId: standard.id }}>
                  <Chip isMono>{standard.id}</Chip>
                </Link>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
