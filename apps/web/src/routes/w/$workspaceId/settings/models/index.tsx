import { createFileRoute } from "@tanstack/react-router";
import type { FC } from "react";

import { apiClient } from "#web/api/client.ts";
import { toFailure } from "#web/api/toFailure.ts";
import { toReady } from "#web/api/toReady.ts";
import { ModelsSection } from "#web/settings/ModelsSection/ModelsSection.tsx";
import { ErrorNotice } from "#web/ui/ErrorNotice/ErrorNotice.tsx";

const ModelsRoute: FC = () => {
  const loaded = Route.useLoaderData();
  const { workspaceId } = Route.useParams();
  if (loaded.kind === "failed") return <ErrorNotice message={loaded.message} />;

  return <ModelsSection workspaceId={workspaceId} providers={loaded.value.providers} models={loaded.value.models} defaultModel={loaded.value.defaultModel} />;
};

export const Route = createFileRoute("/w/$workspaceId/settings/models/")({
  loader: async ({ params }) => {
    const [providers, models, defaultModel] = await Promise.all([
      apiClient.GET("/api/models/providers"),
      apiClient.GET("/api/models"),
      apiClient.GET("/api/w/{workspaceId}/models/default", { params: { path: { workspaceId: params.workspaceId } } }),
    ]);
    if (providers.data === undefined) return toFailure(providers);
    if (models.data === undefined) return toFailure(models);
    return toReady({ providers: providers.data, models: models.data.models, defaultModel: defaultModel.data?.model ?? null });
  },
  component: ModelsRoute,
});
