export const THINKING_LEVELS = ["off", "minimal", "low", "medium", "high"] as const;

export const AGENT_TIERS = ["", "fast", "default", "capable"] as const;

export const AGENT_TABLE_COLUMNS = [
  { id: "agent", label: "Agent" },
  { id: "model", label: "Model" },
  { id: "tier", label: "Tier" },
  { id: "thinking", label: "Thinking" },
  { id: "skills", label: "Skills" },
] as const;
