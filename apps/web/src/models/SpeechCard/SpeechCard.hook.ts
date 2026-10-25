import { useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import type { SpeechStatus } from "#web/api/apiTypes.ts";
import { apiClient } from "#web/api/client.ts";
import { describeFailure } from "#web/api/describeFailure.ts";
import { showToast } from "#web/ui/Toast/toasts.state.ts";
import { SPEECH_REFRESH_MS } from "./speechCard.constants.ts";

export type SpeechCardModel = {
  readonly isStarting: boolean;
  readonly handleFetch: () => void;
};

/** D78: starts the server's fetch of the speech model and reloads the page's data while it runs. */
export const useSpeechCard = (speech: SpeechStatus): SpeechCardModel => {
  const router = useRouter();
  const [isStarting, setIsStarting] = useState(false);
  useRefreshWhileFetching(speech.fetch.status === "fetching");

  const startFetch = async (): Promise<void> => {
    setIsStarting(true);
    const result = await apiClient.POST("/api/speech/fetch");
    setIsStarting(false);
    const failure = describeFailure(result);
    if (failure !== null) {
      showToast({ tone: "danger", message: failure });
    }
    await router.invalidate();
  };

  return { isStarting, handleFetch: () => void startFetch() };
};

// The fetch runs on the server; its progress reaches the page by reloading the route's data once a second.
const useRefreshWhileFetching = (isFetching: boolean): void => {
  const router = useRouter();
  useEffect(() => {
    if (!isFetching) return undefined;
    const timer = setInterval(() => void router.invalidate(), SPEECH_REFRESH_MS);
    return () => clearInterval(timer);
  }, [isFetching, router]);
};
