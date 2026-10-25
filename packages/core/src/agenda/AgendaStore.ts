import type { AgendaEntry } from "@work-os/domain/agenda/AgendaEntry";
import type { WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { WorkOsError } from "@work-os/shared/WorkOsError";

/** What each source last reported as coming up, replaced on every poll that reports it. */
export type AgendaStore = {
  readonly saveAgenda: (workspaceId: WorkspaceId, sourceId: string, entries: readonly AgendaEntry[]) => Promise<WorkOsError | undefined>;
  readonly readAgenda: (workspaceId: WorkspaceId, sourceId: string) => Promise<readonly AgendaEntry[] | WorkOsError>;
};
