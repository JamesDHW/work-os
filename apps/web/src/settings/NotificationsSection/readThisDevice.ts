export type ThisDevice = {
  /** "unsupported" when the page is not a secure context or the browser has no push. */
  readonly permission: NotificationPermission | "unsupported";
  readonly endpoint: string | null;
};

const isPushSupported = (): boolean => "Notification" in window && "serviceWorker" in navigator && "PushManager" in window;

/** Whether this browser may show notifications and which push subscription, if any, it holds. */
export const readThisDevice = async (): Promise<ThisDevice> => {
  if (!isPushSupported()) return { permission: "unsupported", endpoint: null };

  const registration = await navigator.serviceWorker.getRegistration();
  if (registration === undefined) return { permission: Notification.permission, endpoint: null };
  const subscription = await registration.pushManager.getSubscription();
  return { permission: Notification.permission, endpoint: subscription?.endpoint ?? null };
};
