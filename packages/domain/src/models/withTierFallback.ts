import { BASE_TIER, MODEL_TIERS } from "./modelTiers.constants.ts";

/**
 * Model aliases with every tier filled: a workspace that only set `default` (all of them before D59) runs `fast` and
 * `capable` work on its default model too.
 */
export const withTierFallback = (aliases: Readonly<Record<string, string>>): Readonly<Record<string, string>> => {
  const base = aliases[BASE_TIER];
  if (base === undefined) return aliases;

  const tiers = Object.fromEntries(MODEL_TIERS.map((tier) => [tier, aliases[tier] ?? base]));
  return { ...aliases, ...tiers };
};
