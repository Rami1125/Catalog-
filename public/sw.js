// ============================================================================
// Service Worker: Saban Smart Signage PWA & OneSignal Push Integration
// Version: 4.0.0
// ============================================================================

const STATIC_CACHE = "saban-static-v4.0.1";
const STATIC_ASSETS = [
  "/manifest.webmanifest",
  "/offline.html",
  "/pwa-192x192.png",
  "/pwa-512x512.png",
  "/pwa-maskable-512x512.png",
  "/apple-touch-icon.png",
  "/icon.svg",
  "/favicon.ico",
];

// Register synchronous message listener at initial worker script evaluation
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

// OneSignal Web Push SDK
try {
  importScripts("https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js");
} catch {
  // Ignore if OneSignal script cannot be imported offline
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => Promise.allSettled(STATIC_ASSETS.map((url) => cache.add(url)))),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((key) => {
          if (key !== STATIC_CACHE) return caches.delete(key);
          return Promise.resolve(false);
        }),
      ),
    ),
  );
  self.clients.claim();
});

function isLiveApiRequest(url) {
  if (url.pathname.startsWith("/api/")) return true;
  if (url.hostname === "script.google.com" || url.hostname === "script.googleusercontent.com")
    return true;
  if (url.hostname === "docs.google.com" && url.pathname.includes("/gviz/")) return true;
  return false;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Never intercept non-GET mutations (POST/PATCH/DELETE) or live API/Apps Script endpoints
  if (request.method !== "GET" || isLiveApiRequest(url)) {
    return;
  }

  // Navigation requests: Network-first with offline.html fallback
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(async () => {
        const cachedOffline = await caches.match("/offline.html");
        return cachedOffline || Response.error();
      }),
    );
    return;
  }

  // Same-origin static assets: Stale-While-Revalidate
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.open(STATIC_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const networkPromise = fetch(request)
          .then((response) => {
            if (response && response.ok && response.type === "basic") {
              cache.put(request, response.clone()).catch(() => {});
            }
            return response;
          })
          .catch(() => cached || new Response("", { status: 504 }));

        return cached || networkPromise;
      }),
    );
  }
});

// OneSignal Push Notification Event Handler
self.addEventListener("push", (event) => {
  if (!event.data) return;
  let payload = {};
  try {
    payload = event.data.json();
  } catch {
    payload = { body: event.data.text() };
  }
  const title = payload.title || "ח. סבן — עדכון הזמנה";
  const options = {
    body: payload.body || "ישנו עדכון סטטוס בהזמנתך בדלפק.",
    icon: "/pwa-192x192.png",
    badge: "/pwa-192x192.png",
    dir: "rtl",
    lang: "he",
    data: payload.data || {},
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ("focus" in client) return client.focus();
      }
      if (clients.openWindow) return clients.openWindow("/?source=pwa");
      return undefined;
    }),
  );
});
