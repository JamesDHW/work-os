import { tryCatch, tryCatchAsync } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import { CapabilityError } from "./CapabilityError.ts";

const toCapabilityError = (error: WorkOsError, what: string): CapabilityError => new CapabilityError(`${what}: ${error.message}`, { cause: error });

/** Runs code from a library that throws, such as a parser, and turns what it throws into a capability error. */
export const attempt = <Value>(what: string, operation: () => Value): Value | CapabilityError => {
  const result = tryCatch(operation);
  return result instanceof WorkOsError ? toCapabilityError(result, what) : result;
};

/** `attempt` for a library call that returns a promise, such as a network client. */
export const attemptAsync = async <Value>(what: string, operation: () => Promise<Value>): Promise<Value | CapabilityError> => {
  const result = await tryCatchAsync(operation);
  return result instanceof WorkOsError ? toCapabilityError(result, what) : result;
};
