import type { CapabilityError } from "./CapabilityError.ts";

export type WorkOsRunRequest = {
  readonly standardId: string;
  /** A project id, or a project's exact name. */
  readonly project: string;
  readonly prompt: string;
};

export type WorkOsRunListing = {
  readonly id: string;
  readonly standardId: string;
  readonly projectId: string;
  readonly status: string;
  readonly summary: string | null;
  readonly createdAt: string;
};

export type WorkOsInboxListing = {
  readonly id: string;
  readonly kind: string;
  readonly title: string;
  readonly isBlocking: boolean;
  readonly runId: string | null;
  readonly createdAt: string;
};

export type WorkOsProjectListing = {
  readonly id: string;
  readonly name: string;
};

export type WorkOsStandardListing = {
  readonly id: string;
  readonly describes: string;
  readonly autonomy: string;
};

/** Who is calling, for provenance (D57). */
export type WorkOsCaller =
  | { readonly kind: "run"; readonly id: string }
  | { readonly kind: "home"; readonly id: string }
  | { readonly kind: "unknown" };

/** work-os itself, for the capabilities of the bundled Home package. Everything is scoped to the calling workspace. */
export type WorkOsHost = {
  readonly caller: WorkOsCaller;
  /** Starts a run for the person the caller acts for and returns its id. */
  readonly startRun: (request: WorkOsRunRequest) => Promise<string | CapabilityError>;
  readonly listRuns: (limit: number) => Promise<readonly WorkOsRunListing[] | CapabilityError>;
  readonly listInbox: () => Promise<readonly WorkOsInboxListing[] | CapabilityError>;
  readonly listProjects: () => Promise<readonly WorkOsProjectListing[] | CapabilityError>;
  readonly listStandards: () => Promise<readonly WorkOsStandardListing[] | CapabilityError>;
};
