import { createFileRoute } from "@tanstack/react-router";
import type { FC } from "react";

import { apiClient } from "#web/api/client.ts";
import { toFailure } from "#web/api/toFailure.ts";
import { toReady } from "#web/api/toReady.ts";
import { SkillsScreen } from "#web/definitions/SkillsScreen/SkillsScreen.tsx";
import { ErrorNotice } from "#web/ui/ErrorNotice/ErrorNotice.tsx";

const SkillsRoute: FC = () => {
  const loaded = Route.useLoaderData();
  if (loaded.kind === "failed") return <ErrorNotice message={loaded.message} />;

  return <SkillsScreen skills={loaded.value.skills} />;
};

export const Route = createFileRoute("/w/$workspaceId/skills/")({
  loader: async ({ params }) => {
    const skills = await apiClient.GET("/api/w/{workspaceId}/skills", {
      params: { path: { workspaceId: params.workspaceId } },
    });
    if (skills.data === undefined) return toFailure(skills);
    return toReady({ skills: skills.data });
  },
  component: SkillsRoute,
});
