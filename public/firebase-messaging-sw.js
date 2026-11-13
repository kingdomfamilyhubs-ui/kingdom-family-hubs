
importScripts(
  "https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js"
);

importScripts(
  "https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js"
);

firebase.initializeApp({
  apiKey: "AIzaSyBaaupZdbggKgx63V_WAoqG5b2U8CUwUYk",
  authDomain: "studio-4046980660-1884b.firebaseapp.com",
  projectId: "studio-4046980660-1884b",
  messagingSenderId: "1097942026285",
  appId: "1:1097942026285:web:63be29d7f240785c64d0a4"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const data = payload.data || {};

  const title = payload.notification?.title || "Family Hubs";
  const body = payload.notification?.body || "You have a new notification.";

  const destination = data.destination || "notifications";
  const id = data.destinationId || "";

  const url = id
    ? `/${destination}/${id}`
    : "/notifications";

  self.registration.showNotification(title, {
    body,
    icon: "/icon-192.png",
    data: { url }
  });
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const url = new URL(
    event.notification.data?.url || "/notifications",
    self.location.origin
  ).href;

  event.waitUntil(
    clients.matchAll({
      type: "window",
      includeUncontrolled: true
    }).then((windows) => {
      for (const client of windows) {
        if (client.url.startsWith(self.location.origin)) {
          return client.navigate(url).then(c => c.focus());
        }
      }

      return clients.openWindow(url);
    })
  );
});
