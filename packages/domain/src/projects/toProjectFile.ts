import type { ConnectionId } from "../identifiers/Identifiers.ts";
import type { Project } from "./Project.ts";
import type { ProjectFile } from "./ProjectFile.ts";

export type ToProjectFileInput = {
  readonly project: Project;
  /** The kind of each connection, to key PROJECT.md's `connections` by kind. A connection not listed is dropped. */
  readonly kindsByConnection: ReadonlyMap<ConnectionId, string>;
  /** The summary already in the file, kept when the configuration changes. */
  readonly summary: ProjectFile["summary"];
};

export const toProjectFile = ({ project, kindsByConnection, summary }: ToProjectFileInput): ProjectFile => ({
  id: project.id,
  name: project.name,
  machine: project.location.runnerId,
  folder: project.location.path,
  environmentId: project.environmentId,
  connections: Object.fromEntries(project.connectionIds.flatMap((connectionId) => withKind(kindsByConnection, connectionId))),
  routing: project.settings,
  standards: project.standards,
  summary,
});

const withKind = (kindsByConnection: ReadonlyMap<ConnectionId, string>, connectionId: ConnectionId): readonly (readonly [string, ConnectionId])[] => {
  const kind = kindsByConnection.get(connectionId);
  return kind === undefined ? [] : [[kind, connectionId]];
};
