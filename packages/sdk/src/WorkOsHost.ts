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
  /** "question" or "approval" (D72). */
  readonly kind: string;
  /** What exactly is asked: question, escalation, approval or review. */
  readonly detail: string;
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

export type WorkOsTriggerWhen =
  | { readonly kind: "schedule"; readonly cron: string }
  | { readonly kind: "event"; readonly source: string; readonly signalKinds: readonly string[]; readonly filters: readonly WorkOsSignalFilter[] };

/** See docs/trigger-filters.md for the fields and what each source puts in them. */
export type WorkOsSignalFilter = {
  readonly field: "repository" | "channel" | "from" | "subject" | "labels" | "isDirect" | "mentionsMe";
  readonly operator: "equals" | "contains" | "matches";
  readonly value: string;
};

export type WorkOsTriggerRequest = {
  readonly name: string;
  readonly standardId: string;
  /** A project id, or a project's exact name. */
  readonly project: string;
  readonly autonomy: string;
  readonly promptTemplate: string;
  readonly when: WorkOsTriggerWhen;
};

export type WorkOsTriggerListing = {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly standardId: string;
  readonly projectId: string;
  readonly autonomy: string;
  readonly isEnabled: boolean;
  readonly nextFireAt: string | null;
  readonly lastFiredAt: string | null;
};

export type WorkOsUsageTotals = {
  readonly calls: number;
  readonly inputTokens: number;
  readonly outputTokens: number;
  readonly cost: number;
};

export type WorkOsUsage = {
  readonly days: number;
  readonly byProvider: readonly (WorkOsUsageTotals & { readonly provider: string })[];
  readonly byStandard: readonly (WorkOsUsageTotals & { readonly standardId: string; readonly runCount: number })[];
};

export type WorkOsObservationListing = {
  readonly id: string;
  readonly kind: string;
  readonly standardId: string | null;
  readonly runId: string | null;
  readonly detail: Readonly<Record<string, unknown>>;
  readonly source: Readonly<Record<string, unknown>>;
  readonly quote: string | null;
  readonly createdAt: string;
};

export type WorkOsSignalListing = {
  readonly id: string;
  readonly source: string;
  readonly kind: string;
  readonly title: string;
  readonly url: string | null;
  readonly projectId: string | null;
  readonly payload: Readonly<Record<string, unknown>>;
  readonly occurredAt: string;
};

export type WorkOsUnroutedOrigin = {
  readonly source: string;
  readonly filter: WorkOsSignalFilter;
  readonly signalCount: number;
  readonly lastTitle: string;
  readonly lastSeenAt: string;
};

export type WorkOsAgendaEntry = {
  readonly title: string;
  readonly startsAt: string;
  readonly endsAt: string;
  readonly isAllDay: boolean;
  readonly origin: string;
  readonly location: string | null;
};

export type WorkOsStandardRecord = {
  readonly standardId: string;
  readonly autonomy: string;
  /** Its last ten runs: how many were reviewed and accepted, and how often a person stepped in. */
  readonly recentRuns: number;
  readonly reviewed: number;
  readonly accepted: number;
  readonly corrections: number;
  readonly correctionsByKind: Readonly<Record<string, number>>;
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
  readonly listTriggers: () => Promise<readonly WorkOsTriggerListing[] | CapabilityError>;
  /** Creates a trigger that acts for the person the caller acts for, and returns its id. */
  readonly createTrigger: (request: WorkOsTriggerRequest) => Promise<string | CapabilityError>;
  readonly updateTrigger: (triggerId: string, change: Partial<WorkOsTriggerRequest> & { readonly isEnabled?: boolean }) => Promise<string | CapabilityError>;
  readonly deleteTrigger: (triggerId: string) => Promise<string | CapabilityError>;
  /** Model usage of the last `days` days, per provider and per standard (D60). */
  readonly readUsage: (days: number) => Promise<WorkOsUsage | CapabilityError>;
  /** What went wrong or was corrected, newest first, optionally for one standard (D57). */
  /** Recent signals, newest first, optionally of one source (D65). */
  readonly listSignals: (filter: { readonly source?: string | undefined; readonly limit: number }) => Promise<readonly WorkOsSignalListing[] | CapabilityError>;
  /** Origins of recent signals no project claims, for routing rules (D66). */
  readonly readStandardRecord: (standardId: string) => Promise<WorkOsStandardRecord | CapabilityError>;
  /** Changes a standard's autonomy for the person the caller acts for; the change is an observation (D55). */
  readonly setStandardAutonomy: (standardId: string, autonomy: string) => Promise<string | CapabilityError>;
  /** Leaves a note as a signal on Home (for a run, in that run's project); nothing waits on it (D72). Returns the signal's id. */
  readonly leaveNote: (note: { readonly title: string; readonly text: string; readonly url: string | null }) => Promise<string | CapabilityError>;
  /** What the sources know is coming up (calendar events) between two instants. */
  readonly listAgenda: (range: { readonly from: string; readonly to: string }) => Promise<readonly WorkOsAgendaEntry[] | CapabilityError>;
  readonly listUnroutedOrigins: () => Promise<readonly WorkOsUnroutedOrigin[] | CapabilityError>;
  readonly listObservations: (filter: { readonly standardId?: string | undefined; readonly limit: number }) => Promise<readonly WorkOsObservationListing[] | CapabilityError>;
  /** Binds a standard to a project with the project's own parameters, replacing an earlier binding of it (D73). */
  readonly bindStandard: (request: WorkOsBindingRequest) => Promise<string | CapabilityError>;
};

export type WorkOsBindingRequest = {
  /** The project's id or name. */
  readonly project: string;
  readonly standardId: string;
  /** Commands that replace the standard's checks in this project. */
  readonly checks?: readonly string[] | undefined;
  readonly egress?: readonly string[] | undefined;
  readonly criteria?: string | undefined;
};
