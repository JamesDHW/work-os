import { createFileRoute } from "@tanstack/react-router";
import type { FC } from "react";

import { apiClient } from "#web/api/client.ts";
import { toFailure } from "#web/api/toFailure.ts";
import { toReady } from "#web/api/toReady.ts";
import { GrantsSection } from "#web/settings/GrantsSection/GrantsSection.tsx";
import { ErrorNotice } from "#web/ui/ErrorNotice/ErrorNotice.tsx";

const ApprovalsRoute: FC = () => {
  const loaded = Route.useLoaderData();
  const { workspaceId } = Route.useParams();
  if (loaded.kind === "failed") return <ErrorNotice message={loaded.message} />;

  return <GrantsSection workspaceId={workspaceId} grants={loaded.value} />;
};

export const Route = createFileRoute("/w/$workspaceId/settings/approvals/")({
  loader: async ({ params }) => {
    const grants = await apiClient.GET("/api/w/{workspaceId}/grants", { params: { path: { workspaceId: params.workspaceId } } });
    if (grants.data === undefined) return toFailure(grants);
    return toReady(grants.data);
  },
  component: ApprovalsRoute,
});
