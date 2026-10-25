import { createFileRoute } from "@tanstack/react-router";
import type { FC } from "react";

import { apiClient } from "#web/api/client.ts";
import { toFailure } from "#web/api/toFailure.ts";
import { toReady } from "#web/api/toReady.ts";
import { localDayRange } from "#web/dashboard/Today/localDayRange.ts";
import { HomeScreen } from "#web/dashboard/HomeScreen/HomeScreen.tsx";
import { ErrorNotice } from "#web/ui/ErrorNotice/ErrorNotice.tsx";

const HomeRoute: FC = () => {
  const loaded = Route.useLoaderData();
  const { workspaceId } = Route.useParams();
  const { project } = Route.useSearch();
  if (loaded.kind === "failed") return <ErrorNotice message={loaded.message} />;

  const { home, inboxItems, runs, projects, runners, models, speech, triggers, unroutedOrigins, agenda, signals } = loaded.value;
  return (
    <HomeScreen
      workspaceId={workspaceId}
      home={home}
      inboxItems={inboxItems}
      runs={runs}
      projects={projects}
      runners={runners}
      models={models}
      speech={speech}
      triggers={triggers}
      unroutedOrigins={unroutedOrigins}
      agenda={agenda}
      signals={signals}
      scopeProjectId={project ?? null}
    />
  );
};

export const Route = createFileRoute("/w/$workspaceId/")({
  loader: async ({ params }) => {
    const path = { path: { workspaceId: params.workspaceId } };
    const today = localDayRange(new Date());
    const [home, inboxItems, runs, projects, runners, models, triggers, unroutedOrigins, agenda, signals, speech] = await Promise.all([
      apiClient.GET("/api/w/{workspaceId}/home", { params: path }),
      apiClient.GET("/api/w/{workspaceId}/inbox", { params: path }),
      apiClient.GET("/api/w/{workspaceId}/runs", { params: path }),
      apiClient.GET("/api/w/{workspaceId}/projects", { params: path }),
      apiClient.GET("/api/w/{workspaceId}/runners", { params: path }),
      apiClient.GET("/api/models"),
      apiClient.GET("/api/w/{workspaceId}/triggers", { params: path }),
      apiClient.GET("/api/w/{workspaceId}/signals/unrouted", { params: path }),
      apiClient.GET("/api/w/{workspaceId}/agenda", { params: { ...path, query: today } }),
      apiClient.GET("/api/w/{workspaceId}/signals", { params: path }),
      apiClient.GET("/api/speech"),
    ]);
    if (home.data === undefined) return toFailure(home);
    if (inboxItems.data === undefined) return toFailure(inboxItems);
    if (runs.data === undefined) return toFailure(runs);
    if (projects.data === undefined) return toFailure(projects);
    if (runners.data === undefined) return toFailure(runners);
    if (models.data === undefined) return toFailure(models);
    if (triggers.data === undefined) return toFailure(triggers);
    if (unroutedOrigins.data === undefined) return toFailure(unroutedOrigins);
    if (agenda.data === undefined) return toFailure(agenda);
    if (signals.data === undefined) return toFailure(signals);
    if (speech.data === undefined) return toFailure(speech);
    const loaded = { home: home.data, inboxItems: inboxItems.data, runs: runs.data, projects: projects.data, runners: runners.data, models: models.data.models };
    return toReady({ ...loaded, triggers: triggers.data, unroutedOrigins: unroutedOrigins.data, agenda: agenda.data, signals: signals.data, speech: speech.data });
  },
  component: HomeRoute,
});
