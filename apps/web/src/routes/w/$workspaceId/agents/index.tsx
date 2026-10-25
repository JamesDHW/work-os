import { createFileRoute } from "@tanstack/react-router";
import type { FC } from "react";

import { apiClient } from "#web/api/client.ts";
import { toFailure } from "#web/api/toFailure.ts";
import { toReady } from "#web/api/toReady.ts";
import { AgentsScreen } from "#web/definitions/AgentsScreen/AgentsScreen.tsx";
import { ErrorNotice } from "#web/ui/ErrorNotice/ErrorNotice.tsx";

const AgentsRoute: FC = () => {
  const loaded = Route.useLoaderData();
  const { workspaceId } = Route.useParams();
  if (loaded.kind === "failed") return <ErrorNotice message={loaded.message} />;

  return (
    <AgentsScreen
      workspaceId={workspaceId}
      agents={loaded.value.agents}
      skills={loaded.value.skills}
    />
  );
};

export const Route = createFileRoute("/w/$workspaceId/agents/")({
  loader: async ({ params }) => {
    const path = { path: { workspaceId: params.workspaceId } };
    const [agents, skills] = await Promise.all([
      apiClient.GET("/api/w/{workspaceId}/agents", { params: path }),
      apiClient.GET("/api/w/{workspaceId}/skills", { params: path }),
    ]);
    if (agents.data === undefined) return toFailure(agents);
    if (skills.data === undefined) return toFailure(skills);
    return toReady({ agents: agents.data, skills: skills.data });
  },
  component: AgentsRoute,
});
