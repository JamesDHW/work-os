import type { SignalId, WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { Signal } from "@work-os/domain/triggers/Signal";
import type { NotFoundError } from "@work-os/shared/NotFoundError";
import type { WorkOsError } from "@work-os/shared/WorkOsError";

export type SavedSignal = {
  readonly signal: Signal;
  /** false when a signal with the same source and external id was already stored; nothing fires again for it. */
  readonly isNew: boolean;
};

export type SignalStore = {
  readonly saveSignal: (signal: Signal) => Promise<SavedSignal | WorkOsError>;
  readonly findSignal: (workspaceId: WorkspaceId, signalId: SignalId) => Promise<Signal | NotFoundError | WorkOsError>;
  /** Newest first; optionally only one source. */
  readonly listSignals: (workspaceId: WorkspaceId, filter: { readonly source?: string | undefined; readonly limit: number }) => Promise<readonly Signal[] | WorkOsError>;
};
