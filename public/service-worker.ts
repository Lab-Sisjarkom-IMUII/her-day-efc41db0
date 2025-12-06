/// <reference lib="webworker" />
declare const self: ServiceWorkerGlobalScope;

const CACHE_NAME = 'herday-v1';
const ASSETS_CACHE = 'herday-assets-v1';
const API_CACHE = 'herday-api-v1';

const CACHE_URLS = [
  '/',
  '/index.html',
  '/src/main.tsx',
];

// Install event - cache essential resources
self.addEventListener('install', (event: ExtendableEvent) => {
  event.waitUntil(
    (async () => {
      try {
        const cache = await caches.open(CACHE_NAME);
        await cache.addAll(CACHE_URLS);
        console.log('Service Worker: Assets cached on install');
        self.skipWaiting();
      } catch (err) {
        console.error('Service Worker: Install failed', err);
      }
    })()
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event: ExtendableEvent) => {
  event.waitUntil(
    (async () => {
      const cacheNames = await caches.keys();
      await Promise.all(
        cacheNames
          .filter(name => name !== CACHE_NAME && name !== ASSETS_CACHE && name !== API_CACHE)
          .map(name => caches.delete(name))
      );
      console.log('Service Worker: Old caches cleaned');
      self.clients.claim();
    })()
  );
});

// Fetch event - handle offline by serving cached assets
self.addEventListener('fetch', (event: FetchEvent) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip cross-origin requests
  if (url.origin !== self.location.origin) {
    return;
  }

  // Handle GET requests
  if (request.method === 'GET') {
    // API requests - network first, cache as fallback
    if (url.pathname.includes('/api/')) {
      event.respondWith(
        (async () => {
          try {
            const response = await fetch(request);
            if (response.ok) {
              const cache = await caches.open(API_CACHE);
              cache.put(request, response.clone());
            }
            return response;
          } catch (err) {
            console.log('Service Worker: API request failed, trying cache', url.pathname);
            const cached = await caches.match(request);
            if (cached) return cached;
            
            return new Response('Offline - API not available', {
              status: 503,
              statusText: 'Service Unavailable',
            });
          }
        })()
      );
      return;
    }

    // Static assets - cache first, network as fallback
    event.respondWith(
      (async () => {
        const cached = await caches.match(request);
        if (cached) return cached;

        try {
          const response = await fetch(request);
          if (response.ok) {
            const cache = await caches.open(ASSETS_CACHE);
            cache.put(request, response.clone());
          }
          return response;
        } catch (err) {
          console.log('Service Worker: Asset fetch failed, offline mode', url.pathname);
          // Return a generic offline page or cached version
          return new Response('Offline - Resource not available', {
            status: 503,
            statusText: 'Service Unavailable',
          });
        }
      })()
    );
    return;
  }

  // For non-GET requests, try network only
  event.respondWith(
    fetch(request).catch(() => 
      new Response('Offline - Request failed', {
        status: 503,
        statusText: 'Service Unavailable',
      })
    )
  );
});

// Handle messages from clients
self.addEventListener('message', (event: ExtendableMessageEvent) => {
  if (event.data?.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// Periodic background sync for notifications (optional)
self.addEventListener('sync', (event: any) => {
  if (event.tag === 'sync-notifications') {
    event.waitUntil(syncNotifications());
  }
});

async function syncNotifications() {
  try {
    // Try to sync any pending notifications
    console.log('Service Worker: Syncing notifications...');
    // Add your sync logic here
  } catch (err) {
    console.error('Service Worker: Sync failed', err);
  }
}

// Push notifications (optional)
self.addEventListener('push', (event: PushEvent) => {
  if (event.data) {
    const data = event.data.json();
    const options: NotificationOptions = {
      body: data.body || 'Notifikasi dari HerDay',
      icon: '/placeholder.svg',
      badge: '/placeholder.svg',
      tag: 'herday-notification',
      requireInteraction: false,
    };

    event.waitUntil(
      self.registration.showNotification(data.title || 'HerDay', options)
    );
  }
});

// Notification click handler
self.addEventListener('notificationclick', (event: NotificationEvent) => {
  event.notification.close();
  event.waitUntil(
    (async () => {
      const clients = await self.clients.matchAll({ type: 'window' });
      for (let client of clients) {
        if (client.url === '/' && 'focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow('/');
      }
    })()
  );
});

console.log('Service Worker: Ready');
