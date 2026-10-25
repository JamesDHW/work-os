import { TOAST_LIFETIME_MILLISECONDS } from "./Toast.constants.ts";

export type ToastTone = "info" | "success" | "danger";

export type Toast = {
  readonly id: string;
  readonly tone: ToastTone;
  readonly message: string;
};

type ToastListener = () => void;

const toasts = new Map<string, Toast>();
const listeners = new Set<ToastListener>();
const snapshots = new Map<"current", readonly Toast[]>([["current", []]]);

const publish = (): void => {
  snapshots.set("current", [...toasts.values()]);
  for (const listener of listeners) {
    listener();
  }
};

/** Shows a short message in the corner; it goes away on its own after a few seconds. */
export const showToast = (toast: Omit<Toast, "id">): void => {
  const id = crypto.randomUUID();
  toasts.set(id, { ...toast, id });
  publish();
  setTimeout(() => dismissToast(id), TOAST_LIFETIME_MILLISECONDS);
};

export const dismissToast = (id: string): void => {
  if (!toasts.delete(id)) return;
  publish();
};

export const subscribeToToasts = (listener: ToastListener): (() => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const readToasts = (): readonly Toast[] => snapshots.get("current") ?? [];
