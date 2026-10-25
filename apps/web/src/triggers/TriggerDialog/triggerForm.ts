import type { Trigger, TriggerWhen } from "../../api/apiTypes.ts";
import { DEFAULT_CRON } from "../triggers.constants.ts";

export type TriggerAutonomy = Trigger["autonomy"];

export type TriggerForm = {
  readonly name: string;
  readonly kind: TriggerWhen["kind"];
  readonly cron: string;
  readonly source: string;
  readonly signalKinds: readonly string[];
  readonly standardId: string;
  readonly projectId: string;
  readonly autonomy: TriggerAutonomy;
  readonly promptTemplate: string;
};

export type TriggerFormDefaults = {
  readonly standardId: string;
  readonly projectId: string;
  readonly source: string;
};

export const emptyTriggerForm = (defaults: TriggerFormDefaults): TriggerForm => ({
  name: "",
  kind: "schedule",
  cron: DEFAULT_CRON,
  source: defaults.source,
  signalKinds: [],
  standardId: defaults.standardId,
  projectId: defaults.projectId,
  autonomy: "draft",
  promptTemplate: "",
});

export const toTriggerForm = (trigger: Trigger, defaults: TriggerFormDefaults): TriggerForm => {
  const { when } = trigger;
  return {
    name: trigger.name,
    kind: when.kind,
    cron: when.kind === "schedule" ? when.cron : DEFAULT_CRON,
    source: when.kind === "event" ? when.source : defaults.source,
    signalKinds: when.kind === "event" ? when.signalKinds : [],
    standardId: trigger.standardId,
    projectId: trigger.projectId,
    autonomy: trigger.autonomy,
    promptTemplate: trigger.promptTemplate,
  };
};

export const toTriggerWhen = (form: TriggerForm): TriggerWhen => {
  if (form.kind === "schedule") return { kind: "schedule", cron: form.cron.trim() };

  return { kind: "event", source: form.source, signalKinds: [...form.signalKinds] };
};
