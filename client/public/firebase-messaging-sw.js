// Firebase Cloud Messaging Service Worker for background push notifications
importScripts("https://www.gstatic.com/firebasejs/10.14.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.14.0/firebase-messaging-compat.js");

self.addEventListener("push", function (event) {
  if (event.data) {
    let payload;
    try {
      payload = event.data.json();
    } catch {
      payload = { notification: { title: "Hastivo Alert", body: event.data.text() } };
    }

    const title = payload.notification?.title || "Hastivo Notification";
    const options = {
      body: payload.notification?.body || "You have a new update in Hastivo.",
      icon: "/favicon.ico",
      badge: "/favicon.ico",
      data: payload.data || {},
    };

    event.waitUntil(self.registration.showNotification(title, options));
  }
});

self.addEventListener("notificationclick", function (event) {
  event.notification.close();
  const urlToOpen = event.notification.data?.url || "/";
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (windowClients) {
      for (let i = 0; i < windowClients.length; i++) {
        const client = windowClients[i];
        if (client.url === urlToOpen && "focus" in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen);
      }
    }),
  );
});
