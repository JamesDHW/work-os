import { WorkOsError } from "@work-os/shared/WorkOsError";

import { compileFilterPattern } from "./isValidFilterPattern.ts";
import { readSignalField } from "./readSignalField.ts";
import type { Signal } from "./Signal.ts";
import type { SignalFilter } from "./SignalFilter.ts";

const matchesPattern = (pattern: string, value: string): boolean => {
  const expression = compileFilterPattern(pattern);
  return !(expression instanceof WorkOsError) && expression.test(value);
};

const matchesValue = (filter: SignalFilter, value: string): boolean => {
  switch (filter.operator) {
    case "equals":
      return value.toLowerCase() === filter.value.toLowerCase();
    case "contains":
      return value.toLowerCase().includes(filter.value.toLowerCase());
    case "matches":
      return matchesPattern(filter.value, value);
    default:
      return filter.operator satisfies never;
  }
};

/** A filter holds when any of the signal's values for its field matches; a signal passes when every filter holds. */
export const matchesFilters = (filters: readonly SignalFilter[], signal: Signal): boolean =>
  filters.every((filter) => readSignalField(signal, filter.field).some((value) => matchesValue(filter, value)));
