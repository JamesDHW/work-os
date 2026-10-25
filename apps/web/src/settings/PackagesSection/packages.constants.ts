export const PACKAGE_SOURCE_SEGMENTS = [
  { value: "path", label: "Folder" },
  { value: "git", label: "Git URL" },
] as const;

export const PACKAGE_ORIGIN_LABELS = { bundled: "Bundled", installed: "Installed", workspace: "This workspace" } as const;

export const PACKAGE_SOURCE_HINTS = {
  path: "An absolute path on the server's machine. It is linked, so edits there show at once.",
  git: "Cloned into the server's packages folder. https://, ssh://, file:// or git@.",
} as const;
