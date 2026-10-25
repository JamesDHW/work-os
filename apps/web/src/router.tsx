import { createRouter } from "@tanstack/react-router";

import { routeTree } from "./routeTree.gen.ts";
import { PendingPage } from "./ui/PendingPage/PendingPage.tsx";
import { PENDING_MIN_MS, PENDING_MS } from "./ui/PendingPage/pendingPage.constants.ts";

export const router = createRouter({ routeTree, defaultPreload: "intent", defaultPendingComponent: PendingPage, defaultPendingMs: PENDING_MS, defaultPendingMinMs: PENDING_MIN_MS });

declare module "@tanstack/react-router" {
  // oxlint-disable-next-line typescript/consistent-type-definitions -- TanStack Router registers the router type through interface merging.
  interface Register {
    router: typeof router;
  }
}
