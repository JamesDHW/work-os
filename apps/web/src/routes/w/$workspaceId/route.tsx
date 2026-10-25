import { createFileRoute, Outlet, redirect, retainSearchParams } from "@tanstack/react-router";

import { apiClient } from "#web/api/client.ts";
import { AppShell } from "#web/shell/AppShell/AppShell.tsx";

const WorkspaceLayout = () => {
  const loaded = Route.useLoaderData();
  return (
    <AppShell
      workspace={loaded.workspace}
      workspaces={loaded.workspaces}
      userName={loaded.userName}
      pendingCount={loaded.pendingCount}
      projects={loaded.projects}
      standards={loaded.standards}
    >
      <Outlet />
    </AppShell>
  );
};

type WorkspaceSearch = {
  /** The project scope (D75); absent for All projects. Every link inside the workspace keeps it. */
  readonly project?: string | undefined;
};

const validateSearch = (search: Readonly<Record<string, unknown>>): WorkspaceSearch => (typeof search["project"] === "string" ? { project: search["project"] } : {});

// The shell's own data. A failure here leaves the page usable: the lists are empty and the count is zero.
export const Route = createFileRoute("/w/$workspaceId")({
  validateSearch,
  search: { middlewares: [retainSearchParams(["project"])] },
  loader: async ({ params }) => {
    const path = { path: { workspaceId: params.workspaceId } };
    const [session, inboxItems, projects, standards] = await Promise.all([
      apiClient.GET("/api/session"),
      apiClient.GET("/api/w/{workspaceId}/inbox", { params: path }),
      apiClient.GET("/api/w/{workspaceId}/projects", { params: path }),
      apiClient.GET("/api/w/{workspaceId}/standards", { params: path }),
    ]);
    const signedIn = session.data;
    const workspace = signedIn?.workspaces.find((candidate) => candidate.id === params.workspaceId);
    // oxlint-disable-next-line architecture/no-raw-exceptions -- TanStack Router redirects from loaders by throwing the redirect.
    if (signedIn === undefined) throw redirect({ to: "/signIn" });
    // oxlint-disable-next-line architecture/no-raw-exceptions -- TanStack Router redirects from loaders by throwing the redirect.
    if (workspace === undefined) throw redirect({ to: "/signIn" });

    return {
      workspace,
      workspaces: signedIn.workspaces,
      userName: signedIn.user.displayName,
      pendingCount: (inboxItems.data ?? []).filter((inboxItem) => inboxItem.status === "open").length,
      projects: projects.data ?? [],
      standards: standards.data ?? [],
    };
  },
  component: WorkspaceLayout,
});
