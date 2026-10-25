import type { SignalFilter } from "#web/api/apiTypes.ts";

export const TRIGGER_TABLE_COLUMNS = [
  { id: "enabled", label: "On" },
  { id: "name", label: "Trigger" },
  { id: "when", label: "When" },
  { id: "standard", label: "Standard" },
  { id: "project", label: "Project" },
  { id: "autonomy", label: "Autonomy" },
  { id: "lastFired", label: "Last fired" },
  { id: "firings", label: "Firings" },
  { id: "actions", label: "" },
] as const;

export const SIGNAL_TABLE_COLUMNS = [
  { id: "seen", label: "Seen" },
  { id: "source", label: "Source" },
  { id: "kind", label: "Kind" },
  { id: "title", label: "What happened" },
  { id: "project", label: "Project" },
] as const;

export const TRIGGER_KIND_SEGMENTS = [
  { value: "schedule", label: "Schedule" },
  { value: "event", label: "Event" },
] as const;

export type TriggersTab = "triggers" | "signals";

export const DEFAULT_CRON = "0 9 * * 1";

export const PREVIEW_DELAY_MILLISECONDS = 300;

export const PLACEHOLDER_HINT = "Placeholders: {{trigger.name}}, {{signal.title}}, {{signal.url}}, {{signal.kind}}, {{signal.payload.<field>}}.";

export const FIRING_MESSAGES = { started: "started a run", observed: "raised an FYI item", failed: "could not fire" } as const;

export const FILTER_FIELD_OPTIONS = [
  { value: "repository", label: "Repository" },
  { value: "channel", label: "Channel" },
  { value: "from", label: "From" },
  { value: "subject", label: "Subject" },
  { value: "labels", label: "Labels" },
  { value: "isDirect", label: "Is direct" },
  { value: "mentionsMe", label: "Mentions me" },
] as const;

export const FILTER_OPERATOR_OPTIONS = [
  { value: "equals", label: "equals" },
  { value: "contains", label: "contains" },
  { value: "matches", label: "matches (regex)" },
] as const;

export const FILTER_HINT = "Every filter must hold. Equals and contains ignore case; Is direct and Mentions me compare with true or false.";

export const PREVIEW_MATCH_LIMIT = 5;

export const NEW_FILTER: SignalFilter = { field: "subject", operator: "contains", value: "" };
