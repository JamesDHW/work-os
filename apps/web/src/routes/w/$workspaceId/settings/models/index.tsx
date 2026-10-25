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

  const { providers, models, tiers, providerUsage, speech } = loaded.value;
  return <ModelsSection workspaceId={workspaceId} providers={providers} models={models} tiers={tiers} providerUsage={providerUsage} speech={speech} />;
};

export const Route = createFileRoute("/w/$workspaceId/settings/models/")({
  loader: async ({ params }) => {
    const path = { path: { workspaceId: params.workspaceId } };
    const [providers, models, tiers, providerUsage, speech] = await Promise.all([
      apiClient.GET("/api/models/providers"),
      apiClient.GET("/api/models"),
      apiClient.GET("/api/w/{workspaceId}/models/tiers", { params: path }),
      apiClient.GET("/api/w/{workspaceId}/usage/providers", { params: { ...path, query: { days: 30 } } }),
      apiClient.GET("/api/speech"),
    ]);
    if (providers.data === undefined) return toFailure(providers);
    if (models.data === undefined) return toFailure(models);
    if (tiers.data === undefined) return toFailure(tiers);
    if (providerUsage.data === undefined) return toFailure(providerUsage);
    if (speech.data === undefined) return toFailure(speech);
    return toReady({ providers: providers.data, models: models.data.models, tiers: tiers.data, providerUsage: providerUsage.data, speech: speech.data });
  },
  component: ModelsRoute,
});
