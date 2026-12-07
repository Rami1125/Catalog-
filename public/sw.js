// ============================================================================
// Service Worker: Saban Smart Signage PWA
// Version: 4.0.2
// ============================================================================

const STATIC_CACHE = "saban-static-v4.0.2";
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

// Synchronous top-level message listener required on initial worker evaluation
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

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

function isBypassedRequest(url) {
  if (url.pathname.startsWith("/api/")) return true;
  if (url.pathname.startsWith("/enrich")) return true;
  if (url.pathname.startsWith("/push/onesignal/")) return true;
  if (url.hostname === "script.google.com" || url.hostname === "script.googleusercontent.com") {
    return true;
  }
  if (url.hostname === "docs.google.com" && url.pathname.includes("/gviz/")) return true;
  return false;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Never intercept non-GET mutations (POST/PATCH/DELETE), admin routes, or live API/Apps Script endpoints
  if (request.method !== "GET" || isBypassedRequest(url)) {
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
