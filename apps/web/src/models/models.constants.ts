import type { ModelProviderKind } from "#web/api/apiTypes.ts";

export const PROVIDER_KINDS: readonly ModelProviderKind[] = ["lmStudio", "anthropic", "openaiCompatible"];

export const PROVIDER_KIND_LABELS = {
  lmStudio: "LM Studio (local)",
  anthropic: "Anthropic",
  openaiCompatible: "OpenAI-compatible endpoint",
} as const satisfies Readonly<Record<ModelProviderKind, string>>;

export const PROVIDER_URL_PLACEHOLDERS = {
  lmStudio: "http://localhost:1234/v1",
  anthropic: "",
  openaiCompatible: "https://gateway.example.com/v1",
} as const satisfies Readonly<Record<ModelProviderKind, string>>;

export const FIXED_PROVIDER_IDS = { lmStudio: "lmstudio", anthropic: "anthropic" } as const;

export const TIER_TABLE_COLUMNS = [
  { id: "tier", label: "Tier" },
  { id: "model", label: "Model" },
  { id: "status", label: "" },
  { id: "actions", label: "" },
] as const;

export const TIER_DESCRIPTIONS = {
  fast: "Cheap, quick steps: project summaries, the daily brief.",
  default: "Most runs. The other tiers use it until you set them.",
  capable: "The Home agent and hard work.",
} as const;
