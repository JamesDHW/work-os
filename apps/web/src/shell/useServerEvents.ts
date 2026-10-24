import { useRouter } from "@tanstack/react-router";
import { useEffect } from "react";

import { isRouteAffected } from "./isRouteAffected.ts";
import { toServerEvent, type ServerEvent } from "./ServerEvent.ts";
import { createServerEventQueue } from "./serverEventQueue.state.ts";
import { SERVER_EVENT_COALESCE_MILLISECONDS, SERVER_EVENT_KINDS } from "./shell.constants.ts";

// Server events re-run the loaders of the routes they affect, at most once per window. Reloading every route on every
// event re-rendered the whole page several times a second while a run streamed.
export const useServerEvents = (workspaceId: string): void => {
  const router = useRouter();

  useEffect(() => {
    const invalidateAffected = (events: readonly ServerEvent[]): void => {
      void router.invalidate({ filter: (match) => isRouteAffected({ routeId: match.routeId, params: match.params }, events) });
    };
    const queue = createServerEventQueue({ delayMilliseconds: SERVER_EVENT_COALESCE_MILLISECONDS, onFlush: invalidateAffected });
    const source = new EventSource(`/api/w/${workspaceId}/events`, { withCredentials: true });
    const receive = (message: MessageEvent<string>): void => {
      const event = toServerEvent(message.type, message.data);
      if (event !== null) {
        queue.add(event);
      }
    };
    for (const kind of SERVER_EVENT_KINDS) {
      source.addEventListener(kind, receive);
    }
    return () => {
      source.close();
      queue.cancel();
    };
  }, [router, workspaceId]);
};
