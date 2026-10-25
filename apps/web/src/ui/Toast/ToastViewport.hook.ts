import { useSyncExternalStore } from "react";

import { dismissToast, readToasts, subscribeToToasts, type Toast } from "./toasts.state.ts";

export type ToastViewportModel = {
  readonly toasts: readonly Toast[];
  readonly handleDismissClick: (id: string) => () => void;
};

export const useToastViewport = (): ToastViewportModel => {
  const toasts = useSyncExternalStore(subscribeToToasts, readToasts);
  return { toasts, handleDismissClick: (id) => () => dismissToast(id) };
};
