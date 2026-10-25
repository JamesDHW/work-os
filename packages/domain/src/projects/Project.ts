import type { ConnectionId, EnvironmentId, ProjectId, RunnerId, WorkspaceId } from "../identifiers/Identifiers.ts";

export type ProjectLocation = {
  readonly runnerId: RunnerId;
  readonly path: string;
};

export type Project = {
  readonly id: ProjectId;
  readonly workspaceId: WorkspaceId;
  readonly name: string;
  readonly location: ProjectLocation;
  readonly environmentId: EnvironmentId;
  readonly connectionIds: readonly ConnectionId[];
  /** What outside resources the project maps to, such as `github.repository: owner/name`. Trigger sources read them. */
  readonly settings: Readonly<Record<string, string>>;
  readonly createdAt: string;
};
