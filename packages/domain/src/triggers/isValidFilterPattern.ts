import { tryCatch } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { SignalFilter } from "./SignalFilter.ts";

export const compileFilterPattern = (pattern: string): RegExp | WorkOsError => tryCatch(() => new RegExp(pattern, "u"));

/** A `matches` filter's value compiles as a regular expression; other operators take any text. */
export const isValidFilterPattern = (filter: SignalFilter): boolean => filter.operator !== "matches" || !(compileFilterPattern(filter.value) instanceof WorkOsError);
