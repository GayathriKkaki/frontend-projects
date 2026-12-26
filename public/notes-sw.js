// Lets Offline Notes open without a connection. It controls /notes only, not the other projects.
// The network always comes first, so an online visitor never sees an old version.
const CACHE = "notes-v1";
const PAGE = "/notes";

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(names.filter((name) => name.startsWith("notes-") && name !== CACHE).map((name) => caches.delete(name)));
      await self.clients.claim();
    })(),
  );
});

// The first visit loads before this file does, so the page sends a list of what it used.
self.addEventListener("message", (event) => {
  if (event.data?.type !== "save") return;
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      const urls = [PAGE, ...event.data.urls.filter((url) => new URL(url, self.location.origin).origin === self.location.origin)];
      await Promise.all(
        urls.map(async (url) => {
          try {
            const response = await fetch(url);
            if (response.ok && !response.redirected) await cache.put(url, response);
          } catch {
            // One missing file shouldn't stop the others being saved.
          }
        }),
      );
      // Tells the page that it can now open offline.
      event.source?.postMessage({ type: "saved" });
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;
  const isPage = request.mode === "navigate";
  // Next.js also fetches page data from the same address. Only whole pages and static files are saved.
  if (!isPage && !url.pathname.startsWith("/_next/static/") && !url.pathname.startsWith("/notes-app/")) return;
  const key = isPage ? PAGE : request;

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      try {
        const response = await fetch(request);
        // Logged out: the saved page shows the old name, so forget it.
        if (isPage && response.type === "opaqueredirect") event.waitUntil(cache.delete(PAGE));
        else if (response.ok) event.waitUntil(cache.put(key, response.clone()));
        return response;
      } catch (error) {
        const saved = await cache.match(key);
        if (saved) return saved;
        throw error;
      }
    })(),
  );
});
