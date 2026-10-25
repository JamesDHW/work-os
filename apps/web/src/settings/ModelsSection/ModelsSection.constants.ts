export const PROVIDER_TABLE_COLUMNS = [
  { id: "provider", label: "Provider" },
  { id: "kind", label: "Kind" },
  { id: "url", label: "Address" },
  { id: "credential", label: "Key" },
  { id: "actions", label: "" },
] as const;

export const PROVIDER_USAGE_COLUMNS = [
  { id: "provider", label: "Provider" },
  { id: "calls", label: "Calls" },
  { id: "input", label: "Input" },
  { id: "output", label: "Output" },
  { id: "cost", label: "Estimated cost" },
] as const;
