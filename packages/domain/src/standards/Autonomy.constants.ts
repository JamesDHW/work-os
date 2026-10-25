import type { Autonomy } from "./Autonomy.ts";

export const AUTONOMY_LEVELS: readonly Autonomy[] = ["observe", "draft", "supervised", "trusted"];

export const DEFAULT_AUTONOMY: Autonomy = "supervised";
