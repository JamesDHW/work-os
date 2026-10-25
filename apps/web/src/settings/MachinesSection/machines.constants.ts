export const MACHINE_TABLE_COLUMNS = [
  { id: "machine", label: "Machine" },
  { id: "platform", label: "Platform" },
  { id: "projects", label: "Projects" },
  { id: "lastSeen", label: "Last seen" },
  { id: "status", label: "Status" },
] as const;

export const PLATFORM_LABELS = { darwin: "macOS", linux: "Linux", windows: "Windows" } as const;
