import { CATCH_ALL_OPTION_PATTERN } from "./removeCatchAllOptions.constants.ts";

/** Options such as "Other" or "Something else — tell me": the reply box already is that option, so they only add noise. */
export const removeCatchAllOptions = (options: readonly string[]): readonly string[] =>
  options.map((option) => option.trim()).filter((option) => option.length > 0 && !CATCH_ALL_OPTION_PATTERN.test(option));
