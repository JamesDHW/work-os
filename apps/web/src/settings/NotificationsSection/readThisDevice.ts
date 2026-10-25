export type ThisDevice = {
  /** "unsupported" when the page is not a secure context or the browser has no push. */
  readonly permission: NotificationPermission | "unsupported";
  readonly endpoint: string | null;
  /** Whether work-os's service worker is registered in this browser; it is what receives pushes. */
  readonly hasServiceWorker: boolean;
};

const isPushSupported = (): boolean => "Notification" in window && "serviceWorker" in navigator && "PushManager" in window;

/** Whether this browser may show notifications and which push subscription, if any, it holds. */
export const readThisDevice = async (): Promise<ThisDevice> => {
  if (!isPushSupported()) return { permission: "unsupported", endpoint: null, hasServiceWorker: false };

  const registration = await navigator.serviceWorker.getRegistration();
  if (registration === undefined) return { permission: Notification.permission, endpoint: null, hasServiceWorker: false };
  const subscription = await registration.pushManager.getSubscription();
  return { permission: Notification.permission, endpoint: subscription?.endpoint ?? null, hasServiceWorker: true };
};
