// Service worker: shows web push notifications for blocking inbox items and opens the inbox on click.
// Each push is also reported to open pages, so Settings → Notifications can say a test arrived.
self.addEventListener("push", (event) => {
  const message = event.data ? event.data.json() : { title: "work-os", body: "Something needs you.", url: "/" };
  const reportReceipt = async () => {
    const pages = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const page of pages) {
      page.postMessage({ kind: "work-os-push-received", receivedAt: new Date().toISOString(), title: message.title });
    }
  };
  event.waitUntil(Promise.all([self.registration.showNotification(message.title, { body: message.body, data: { url: message.url } }), reportReceipt()]));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow(event.notification.data.url));
});
