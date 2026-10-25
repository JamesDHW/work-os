import type { ConnectionId, EnvironmentId, ProjectId, RunnerId, WorkspaceId } from "../identifiers/Identifiers.ts";
import type { StandardBinding } from "./StandardBinding.ts";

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
  /** The standards this project binds, with its local parameters (D73); read from PROJECT.md (D74). */
  readonly standards: readonly StandardBinding[];
  readonly createdAt: string;
};
