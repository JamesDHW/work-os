import { createFileRoute } from "@tanstack/react-router";
import type { FC } from "react";

import { apiClient } from "#web/api/client.ts";
import { toFailure } from "#web/api/toFailure.ts";
import { toReady } from "#web/api/toReady.ts";
import { PackagesSection } from "#web/settings/PackagesSection/PackagesSection.tsx";
import { ErrorNotice } from "#web/ui/ErrorNotice/ErrorNotice.tsx";

const PackagesRoute: FC = () => {
  const loaded = Route.useLoaderData();
  const { workspaceId } = Route.useParams();
  if (loaded.kind === "failed") return <ErrorNotice message={loaded.message} />;

  return <PackagesSection workspaceId={workspaceId} packages={loaded.value} />;
};

export const Route = createFileRoute("/w/$workspaceId/settings/packages/")({
  loader: async ({ params }) => {
    const packages = await apiClient.GET("/api/w/{workspaceId}/packages", { params: { path: { workspaceId: params.workspaceId } } });
    if (packages.data === undefined) return toFailure(packages);
    return toReady(packages.data);
  },
  component: PackagesRoute,
});
