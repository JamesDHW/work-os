import { isValidFilterPattern } from "@work-os/domain/triggers/isValidFilterPattern";
import { MAXIMUM_FILTER_VALUE_LENGTH, SIGNAL_FILTER_FIELDS, SIGNAL_FILTER_OPERATORS } from "@work-os/domain/triggers/signalFilters.constants";
import { z } from "zod";

export const SignalFilterSchema = z
  .object({ field: z.enum(SIGNAL_FILTER_FIELDS), operator: z.enum(SIGNAL_FILTER_OPERATORS), value: z.string().max(MAXIMUM_FILTER_VALUE_LENGTH) })
  .refine(isValidFilterPattern, { message: "The pattern is not a valid regular expression.", path: ["value"] })
  .meta({ id: "SignalFilter" });
