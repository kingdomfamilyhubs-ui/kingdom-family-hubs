importScripts(
  "https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js"
);

importScripts(
  "https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js"
);

// TACTICAL INJECTION: Configuration will be synchronized with the grid config
firebase.initializeApp({
  apiKey: "AIzaSyBaaupZdbggKgx63V_WAoqG5b2U8CUwUYk",
  authDomain: "studio-4046980660-1884b.firebaseapp.com",
  projectId: "studio-4046980660-1884b",
  messagingSenderId: "1097942026285",
  appId: "1:1097942026285:web:63be29d7f240785c64d0a4"
});

const messaging = firebase.messaging();

/**
 * Institutional Background Signal Dispatcher
 * Handles incoming intelligence alerts when the terminal is inactive.
 */
messaging.onBackgroundMessage((payload) => {
  const data = payload.data || {};
  const title = payload.notification?.title || "Family Hubs Grid Alert";
  const body = payload.notification?.body || "A new Kingdom signal has been detected.";

  // Deep-Link Mapping Logic
  const destination = data.destination || "notifications";
  const id = data.destinationId || "";

  let url = "/dashboard";
  if (destination === 'post') url = `/dashboard/feed?post=${id}`;
  else if (destination === 'course') url = `/dashboard/academy/${id}`;
  else if (id) url = `/dashboard/${destination}/${id}`;
  else url = `/dashboard/${destination}`;

  self.registration.showNotification(title, {
    body,
    icon: "/icon-192.png", // Ensure icon exists in public
    badge: "/icon-192.png",
    data: { url }
  });
});

/**
 * Signal Engagement Handler
 * Redirects the citizen terminal to the exact grid coordinate upon interaction.
 */
self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const url = new URL(
    event.notification.data?.url || "/dashboard",
    self.location.origin
  ).href;

  event.waitUntil(
    clients.matchAll({
      type: "window",
      includeUncontrolled: true
    }).then((windows) => {
      // If a terminal window is already open, sync it to the new coordinate
      for (const client of windows) {
        if (client.url.startsWith(self.location.origin)) {
          return client.navigate(url).then(c => c.focus());
        }
      }
      // Otherwise, establish a new connection
      return clients.openWindow(url);
    })
  );
});