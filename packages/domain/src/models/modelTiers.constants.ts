import type { ModelTier } from "./ModelTier.ts";

export const MODEL_TIERS: readonly ModelTier[] = ["fast", "default", "capable"];

/** The tier a workspace must set; the others fall back to it. */
export const BASE_TIER: ModelTier = "default";
