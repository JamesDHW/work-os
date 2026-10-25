import { useRouter } from "@tanstack/react-router";
import { useState, type FC } from "react";

import type { UnroutedOrigin } from "../../api/apiTypes.ts";
import { apiClient } from "../../api/client.ts";
import { describeFailure } from "../../api/describeFailure.ts";
import { Button } from "../../ui/Button/Button.tsx";
import { showToast } from "../../ui/Toast/toasts.state.ts";
import { originDetail, originList, originRow, originText } from "./UnroutedOrigins.css.ts";

export type UnroutedOriginsProps = {
  readonly workspaceId: string;
  readonly origins: readonly UnroutedOrigin[];
};

const describeOrigin = (origin: UnroutedOrigin): string => `${origin.source} ${origin.filter.field} ${origin.filter.value}`;

/** The question the Home agent answers by proposing a routing rule (D66). */
export const askToRoute = (origin: UnroutedOrigin): string =>
  `${String(origin.signalCount)} signals from ${describeOrigin(origin)} are not in any project (latest: "${origin.lastTitle}"). Ask me which project they belong to, then propose a routing rule.`;

/** Origins of recent signals that no project claims, each with a button that asks the Home agent to route it. */
export const UnroutedOrigins: FC<UnroutedOriginsProps> = ({ workspaceId, origins }) => {
  const router = useRouter();
  const [busyOrigin, setBusyOrigin] = useState<string | null>(null);

  const ask = async (origin: UnroutedOrigin): Promise<void> => {
    setBusyOrigin(describeOrigin(origin));
    const result = await apiClient.POST("/api/w/{workspaceId}/home/messages", { params: { path: { workspaceId } }, body: { text: askToRoute(origin) } });
    setBusyOrigin(null);
    const failure = describeFailure(result);
    if (failure !== null) {
      showToast({ tone: "danger", message: failure });
      return;
    }
    await router.invalidate({ filter: (match) => match.routeId === "/w/$workspaceId/" });
  };

  const handleRoute = (origin: UnroutedOrigin) => (): void => void ask(origin);

  return (
    <ul className={originList}>
      {origins.map((origin) => (
        <li key={describeOrigin(origin)} className={originRow}>
          <span className={originText}>
            <strong>{describeOrigin(origin)}</strong>
            <span className={originDetail}>
              {origin.signalCount} signals · {origin.lastTitle}
            </span>
          </span>
          <Button size="small" isBusy={busyOrigin === describeOrigin(origin)} onClick={handleRoute(origin)}>
            Route
          </Button>
        </li>
      ))}
    </ul>
  );
};
