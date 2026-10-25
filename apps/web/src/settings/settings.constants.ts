import type { IconName } from "#web/ui/Icon/Icon.tsx";

export type SettingsSectionPath =
  | "/w/$workspaceId/settings/general"
  | "/w/$workspaceId/settings/models"
  | "/w/$workspaceId/settings/machines"
  | "/w/$workspaceId/settings/connections"
  | "/w/$workspaceId/settings/environments"
  | "/w/$workspaceId/settings/packages"
  | "/w/$workspaceId/settings/approvals"
  | "/w/$workspaceId/settings/notifications"
  | "/w/$workspaceId/settings/passkeys";

export type SettingsSection = {
  readonly label: string;
  readonly to: SettingsSectionPath;
  readonly icon: IconName;
};

export const SETTINGS_SECTIONS: readonly SettingsSection[] = [
  { label: "General", to: "/w/$workspaceId/settings/general", icon: "adjustments" },
  { label: "Models", to: "/w/$workspaceId/settings/models", icon: "model" },
  { label: "Machines", to: "/w/$workspaceId/settings/machines", icon: "machine" },
  { label: "Connections", to: "/w/$workspaceId/settings/connections", icon: "plug" },
  { label: "Environments", to: "/w/$workspaceId/settings/environments", icon: "environment" },
  { label: "Packages", to: "/w/$workspaceId/settings/packages", icon: "package" },
  { label: "Approvals", to: "/w/$workspaceId/settings/approvals", icon: "approvals" },
  { label: "Notifications", to: "/w/$workspaceId/settings/notifications", icon: "bell" },
  { label: "Passkeys", to: "/w/$workspaceId/settings/passkeys", icon: "key" },
];

export const THEME_SEGMENTS = [
  { value: "dark", label: "Dark" },
  { value: "light", label: "Light" },
] as const;

export const GRANT_TABLE_COLUMNS = [
  { id: "capability", label: "Capability" },
  { id: "target", label: "Target" },
  { id: "scope", label: "For" },
  { id: "given", label: "Given" },
  { id: "actions", label: "" },
] as const;

export const DEVICE_TABLE_COLUMNS = [
  { id: "device", label: "Push service" },
  { id: "since", label: "Since" },
  { id: "actions", label: "" },
] as const;
