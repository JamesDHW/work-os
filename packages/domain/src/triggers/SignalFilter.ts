import type { SIGNAL_FILTER_FIELDS, SIGNAL_FILTER_OPERATORS } from "./signalFilters.constants.ts";

/** A field every source fills in the same way, so one filter works across GitHub, Slack and email (see docs/trigger-filters.md). */
export type SignalFilterField = (typeof SIGNAL_FILTER_FIELDS)[number];

/** `equals` and `contains` ignore case; `matches` is a JavaScript regular expression. */
export type SignalFilterOperator = (typeof SIGNAL_FILTER_OPERATORS)[number];

/** One condition of an event trigger; a trigger matches only when every filter holds. */
export type SignalFilter = {
  readonly field: SignalFilterField;
  readonly operator: SignalFilterOperator;
  readonly value: string;
};
