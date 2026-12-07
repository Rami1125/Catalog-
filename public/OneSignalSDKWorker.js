// Isolated OneSignal Push Service Worker (scoped to /push/onesignal/)
try {
  importScripts("https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js");
} catch {
  // Ignore if OneSignal CDN is unreachable offline
}
