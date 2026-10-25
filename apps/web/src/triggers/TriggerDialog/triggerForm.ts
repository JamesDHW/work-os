import type { SignalFilter, Trigger, TriggerWhen } from "../../api/apiTypes.ts";
import { DEFAULT_CRON, FILTER_FIELD_OPTIONS, FILTER_OPERATOR_OPTIONS } from "../triggers.constants.ts";

export type TriggerAutonomy = Trigger["autonomy"];

export type TriggerForm = {
  readonly name: string;
  readonly kind: TriggerWhen["kind"];
  readonly cron: string;
  readonly source: string;
  readonly signalKinds: readonly string[];
  readonly filters: readonly SignalFilter[];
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
  filters: [],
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
    filters: when.kind === "event" ? when.filters : [],
    standardId: trigger.standardId,
    projectId: trigger.projectId,
    autonomy: trigger.autonomy,
    promptTemplate: trigger.promptTemplate,
  };
};

export const toTriggerWhen = (form: TriggerForm): TriggerWhen => {
  if (form.kind === "schedule") return { kind: "schedule", cron: form.cron.trim() };

  return { kind: "event", source: form.source, signalKinds: [...form.signalKinds], filters: [...form.filters] };
};

/** Replaces one filter's field, operator or value with what the user picked; unknown picks leave it as it was. */
export const changeFilter = (filter: SignalFilter, key: keyof SignalFilter, value: string): SignalFilter => {
  switch (key) {
    case "field":
      return { ...filter, field: FILTER_FIELD_OPTIONS.find((option) => option.value === value)?.value ?? filter.field };
    case "operator":
      return { ...filter, operator: FILTER_OPERATOR_OPTIONS.find((option) => option.value === value)?.value ?? filter.operator };
    case "value":
      return { ...filter, value };
    default:
      return key satisfies never;
  }
};
