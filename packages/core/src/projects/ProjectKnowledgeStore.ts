import type { ProjectId, WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { KnowledgeSource, ProjectKnowledge } from "@work-os/domain/projects/ProjectKnowledge";
import type { WorkOsError } from "@work-os/shared/WorkOsError";

export type SaveProjectSummaryInput = {
  readonly workspaceId: WorkspaceId;
  readonly projectId: ProjectId;
  readonly markdown: string;
  readonly source: KnowledgeSource;
  readonly savedAt: string;
};

export type ProjectKnowledgeStore = {
  readonly readProjectKnowledge: (workspaceId: WorkspaceId, projectId: ProjectId) => Promise<ProjectKnowledge | WorkOsError>;
  readonly saveProjectSummary: (input: SaveProjectSummaryInput) => Promise<WorkOsError | undefined>;
};
