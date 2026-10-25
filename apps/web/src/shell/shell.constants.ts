import type { IconName } from "#web/ui/Icon/Icon.tsx";

export const SERVER_EVENT_KINDS = ["runUpdated", "inboxUpdated", "runnersUpdated", "projectsUpdated", "catalogueUpdated", "homeUpdated", "triggersUpdated"] as const;

/** At most one round of route invalidation per this many milliseconds, however many events arrive. */
export const SERVER_EVENT_COALESCE_MILLISECONDS = 150;

/** The workspace layout: the top bar's pending count, projects and standards. */
export const WORKSPACE_ROUTE_ID = "/w/$workspaceId";

/** The run page; it only reloads for events about its own run. */
export const RUN_ROUTE_ID = "/w/$workspaceId/runs/$runId/";

/** Which routes show data that each kind of event can change. */
export const ROUTES_BY_EVENT = {
  runUpdated: ["/w/$workspaceId/", "/w/$workspaceId/runs/", "/w/$workspaceId/p/$projectId/", RUN_ROUTE_ID, "/w/$workspaceId/inbox/$itemId/"],
  inboxUpdated: [WORKSPACE_ROUTE_ID, "/w/$workspaceId/", "/w/$workspaceId/inbox/", "/w/$workspaceId/inbox/$itemId/"],
  runnersUpdated: ["/w/$workspaceId/", "/w/$workspaceId/setup/", "/w/$workspaceId/projects/", "/w/$workspaceId/p/$projectId/", "/w/$workspaceId/settings/machines/", RUN_ROUTE_ID],
  projectsUpdated: [WORKSPACE_ROUTE_ID, "/w/$workspaceId/", "/w/$workspaceId/setup/", "/w/$workspaceId/projects/", "/w/$workspaceId/p/$projectId/", "/w/$workspaceId/runs/"],
  catalogueUpdated: [WORKSPACE_ROUTE_ID, "/w/$workspaceId/standards/", "/w/$workspaceId/standards/$standardId/", "/w/$workspaceId/runs/", "/w/$workspaceId/settings/models/", "/w/$workspaceId/settings/connections/", "/w/$workspaceId/settings/approvals/", RUN_ROUTE_ID],
  homeUpdated: ["/w/$workspaceId/"],
  triggersUpdated: ["/w/$workspaceId/", "/w/$workspaceId/triggers/"],
} as const satisfies Readonly<Record<(typeof SERVER_EVENT_KINDS)[number], readonly string[]>>;

export type NavigationTarget =
  | "/w/$workspaceId"
  | "/w/$workspaceId/inbox"
  | "/w/$workspaceId/runs"
  | "/w/$workspaceId/standards"
  | "/w/$workspaceId/projects"
  | "/w/$workspaceId/triggers"
  | "/w/$workspaceId/agents"
  | "/w/$workspaceId/skills"
  | "/w/$workspaceId/settings";

export type NavigationLink = {
  readonly label: string;
  readonly to: NavigationTarget;
  readonly icon: IconName;
  readonly shortcut: string;
};

export type NavigationGroup = {
  readonly label: string;
  readonly links: readonly NavigationLink[];
};

export const NAVIGATION_GROUPS: readonly NavigationGroup[] = [
  {
    label: "Work",
    links: [
      { label: "Home", to: "/w/$workspaceId", icon: "home", shortcut: "g h" },
      { label: "Inbox", to: "/w/$workspaceId/inbox", icon: "inbox", shortcut: "g i" },
      { label: "Runs", to: "/w/$workspaceId/runs", icon: "play", shortcut: "g r" },
    ],
  },
  {
    label: "Define",
    links: [
      { label: "Standards", to: "/w/$workspaceId/standards", icon: "standard", shortcut: "g s" },
      { label: "Projects", to: "/w/$workspaceId/projects", icon: "folder", shortcut: "g p" },
      { label: "Triggers", to: "/w/$workspaceId/triggers", icon: "trigger", shortcut: "g t" },
      { label: "Agents", to: "/w/$workspaceId/agents", icon: "agent", shortcut: "g a" },
      { label: "Skills", to: "/w/$workspaceId/skills", icon: "file", shortcut: "g k" },
    ],
  },
  { label: "System", links: [{ label: "Settings", to: "/w/$workspaceId/settings", icon: "settings", shortcut: "g ," }] },
];

/** `g` then one of these keys goes to that section. */
export const GO_TO_KEYS: Readonly<Record<string, NavigationTarget>> = {
  h: "/w/$workspaceId",
  i: "/w/$workspaceId/inbox",
  r: "/w/$workspaceId/runs",
  s: "/w/$workspaceId/standards",
  p: "/w/$workspaceId/projects",
  t: "/w/$workspaceId/triggers",
  a: "/w/$workspaceId/agents",
  k: "/w/$workspaceId/skills",
  ",": "/w/$workspaceId/settings",
};

export const KEY_SEQUENCE_TIMEOUT_MILLISECONDS = 1200;

export const SIDE_RAIL_STORAGE_KEY = "work-os.sideRail";
