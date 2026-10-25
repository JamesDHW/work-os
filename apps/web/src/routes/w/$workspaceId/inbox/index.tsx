import { createFileRoute } from "@tanstack/react-router";
import type { FC } from "react";

import { InboxScreen } from "#web/inbox/InboxScreen/InboxScreen.tsx";
import { loadInboxView } from "#web/inbox/loadInboxView.ts";
import { ErrorNotice } from "#web/ui/ErrorNotice/ErrorNotice.tsx";

const InboxRoute: FC = () => {
  const loaded = Route.useLoaderData();
  const { workspaceId } = Route.useParams();
  const { project } = Route.useSearch();
  if (loaded.kind === "failed") return <ErrorNotice message={loaded.message} />;

  return <InboxScreen workspaceId={workspaceId} view={loaded.value} isItemInUrl={false} scopeProjectId={project ?? null} />;
};

export const Route = createFileRoute("/w/$workspaceId/inbox/")({
  loader: async ({ params }) => loadInboxView(params.workspaceId, undefined),
  component: InboxRoute,
});
