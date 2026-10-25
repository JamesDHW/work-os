export const PACKAGE_SOURCE_SEGMENTS = [
  { value: "path", label: "Folder" },
  { value: "git", label: "Git URL" },
] as const;

export const PACKAGE_ORIGIN_LABELS = { bundled: "Built in", installed: "Plugin", workspace: "This workspace" } as const;

export const BUILT_IN_COLUMNS = [
  { id: "name", label: "Package" },
  { id: "version", label: "Version" },
  { id: "contents", label: "Contents" },
  { id: "state", label: "Files" },
] as const;

export const PACKAGE_SOURCE_HINTS = {
  path: "An absolute path on the server's machine. It is linked, so edits there show at once.",
  git: "Cloned into the server's packages folder. https://, ssh://, file:// or git@.",
} as const;
