const CACHE_NAME = "mangaverse-cache-v1";

// Cache core files
const PRE_CACHE_ASSETS = [
  "/",
  "/index.html",
  "/src/main.tsx",
  "/src/index.css",
  "/src/App.tsx",
  "/src/data.ts",
  "/src/types.ts"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(PRE_CACHE_ASSETS).catch((err) => {
        console.warn("Pre-cache warning, assets will be cached on demand:", err);
      });
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  // Pass POST requests through naturally (Gemini Chat/Generator are online-only)
  if (event.request.method !== "GET" || event.request.url.includes("/api/")) {
    return;
  }

  const url = new URL(event.request.url);

  // Strategy for Images: Cache-First, update in background if possible
  if (
    url.hostname.includes("picsum.photos") ||
    url.hostname.includes("images.unsplash.com") ||
    url.pathname.endsWith(".png") ||
    url.pathname.endsWith(".jpg") ||
    url.pathname.endsWith(".jpeg") ||
    url.pathname.endsWith(".svg") ||
    url.pathname.endsWith(".webp")
  ) {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) => {
        return cache.match(event.request).then((cachedResponse) => {
          if (cachedResponse) {
            // Optional: update in background
            fetch(event.request)
              .then((networkResponse) => {
                if (networkResponse.status === 200) {
                  cache.put(event.request, networkResponse);
                }
              })
              .catch(() => { /* offline silent fail */ });
            return cachedResponse;
          }

          return fetch(event.request)
            .then((networkResponse) => {
              if (networkResponse.status === 200) {
                cache.put(event.request, networkResponse.clone());
              }
              return networkResponse;
            })
            .catch(() => {
              // Return elegant fallback if needed
              return new Response("Offline image placeholder unavailable", { status: 503 });
            });
        });
      })
    );
    return;
  }

  // Strategy for Document/App UI assets: Stale-While-Revalidate
  event.respondWith(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.match(event.request).then((cachedResponse) => {
        const fetchPromise = fetch(event.request)
          .then((networkResponse) => {
            if (networkResponse.status === 200) {
              cache.put(event.request, networkResponse.clone());
            }
            return networkResponse;
          })
          .catch((err) => {
            if (cachedResponse) {
              return cachedResponse;
            }
            // For general document/HTML navigate requests, fall back to shell index
            if (event.request.headers.get("accept")?.includes("text/html")) {
              return cache.match("/");
            }
            throw err;
          });

        return cachedResponse || fetchPromise;
      });
    })
  );
});
