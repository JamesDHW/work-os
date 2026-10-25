import type { ProjectId, SignalId, WorkspaceId } from "../identifiers/Identifiers.ts";
import type { JsonObject } from "../json/Json.ts";

/** Something that happened in an outside service, as a trigger source saw it. Unique per (workspace, source, external id). */
export type Signal = {
  readonly id: SignalId;
  readonly workspaceId: WorkspaceId;
  readonly source: string;
  readonly kind: string;
  readonly externalId: string;
  readonly title: string;
  readonly url: string | null;
  readonly projectId: ProjectId | null;
  readonly payload: JsonObject;
  readonly occurredAt: string;
  readonly seenAt: string;
};
