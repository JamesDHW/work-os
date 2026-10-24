export const SERVER_EVENT_KINDS = ["runUpdated", "inboxUpdated", "runnersUpdated", "projectsUpdated", "catalogueUpdated"] as const;

/** At most one round of route invalidation per this many milliseconds, however many events arrive. */
export const SERVER_EVENT_COALESCE_MILLISECONDS = 150;

/** The run page; it only reloads for events about its own run. */
export const RUN_ROUTE_ID = "/w/$workspaceId/runs/$runId/";

/** Which routes show data that each kind of event can change. */
export const ROUTES_BY_EVENT = {
  runUpdated: ["/w/$workspaceId/", "/w/$workspaceId/runs/", "/w/$workspaceId/p/$projectId/", RUN_ROUTE_ID],
  inboxUpdated: ["/w/$workspaceId/", "/w/$workspaceId/inbox/"],
  runnersUpdated: ["/w/$workspaceId/projects/", "/w/$workspaceId/p/$projectId/", "/w/$workspaceId/settings/"],
  projectsUpdated: ["/w/$workspaceId/", "/w/$workspaceId/projects/", "/w/$workspaceId/p/$projectId/", "/w/$workspaceId/runs/"],
  catalogueUpdated: ["/w/$workspaceId/standards/", "/w/$workspaceId/standards/$standardId/", "/w/$workspaceId/runs/", "/w/$workspaceId/settings/", RUN_ROUTE_ID],
} as const satisfies Readonly<Record<(typeof SERVER_EVENT_KINDS)[number], readonly string[]>>;

export const NAVIGATION = [
  { label: "Home", to: "/w/$workspaceId", icon: "home" },
  { label: "Inbox", to: "/w/$workspaceId/inbox", icon: "inbox" },
  { label: "Runs", to: "/w/$workspaceId/runs", icon: "play" },
  { label: "Projects", to: "/w/$workspaceId/projects", icon: "folder" },
  { label: "Standards", to: "/w/$workspaceId/standards", icon: "standard" },
  { label: "Settings", to: "/w/$workspaceId/settings", icon: "settings" },
] as const;

export type NavigationTarget = (typeof NAVIGATION)[number]["to"];
