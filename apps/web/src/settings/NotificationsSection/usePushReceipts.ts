import { useEffect, useState } from "react";

/** The last push this browser's service worker reported (public/sw.js posts one message per push). */
export const usePushReceipts = (): string | null => {
  const [lastReceivedAt, setLastReceivedAt] = useState<string | null>(null);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return undefined;

    const handleMessage = (event: MessageEvent<unknown>): void => {
      const receivedAt = readReceivedAt(event.data);
      if (receivedAt !== null) {
        setLastReceivedAt(receivedAt);
      }
    };
    navigator.serviceWorker.addEventListener("message", handleMessage);
    return () => navigator.serviceWorker.removeEventListener("message", handleMessage);
  }, []);

  return lastReceivedAt;
};

const readReceivedAt = (message: unknown): string | null => (isPushReceipt(message) ? message.receivedAt : null);

const isPushReceipt = (value: unknown): value is { readonly kind: string; readonly receivedAt: string } =>
  typeof value === "object" && value !== null && "kind" in value && value.kind === "work-os-push-received" && "receivedAt" in value && typeof value.receivedAt === "string";
