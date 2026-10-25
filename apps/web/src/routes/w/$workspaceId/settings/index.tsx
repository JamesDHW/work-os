import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/w/$workspaceId/settings/")({
  beforeLoad: ({ params }) => {
    // oxlint-disable-next-line architecture/no-raw-exceptions -- TanStack Router redirects from beforeLoad by throwing the redirect.
    throw redirect({ to: "/w/$workspaceId/settings/general", params });
  },
});
