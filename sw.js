// Service Worker for Restaurant Pager System
// Provides offline support and caching

const CACHE_NAME = 'restaurant-pager-v2';
const urlsToCache = [
    '/',
    '/index.html'
    // Don't cache /worker and /admin as they're query params, not actual files
];

// Install service worker and cache static assets
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('Opened cache');
                return cache.addAll(urlsToCache);
            })
            .catch((error) => {
                console.log('Cache install failed:', error);
            })
    );
    // Force the waiting service worker to become the active service worker
    self.skipWaiting();
});

// Cache and return requests
self.addEventListener('fetch', (event) => {
    const url = new URL(event.request.url);

    // Handle worker and admin routes by serving index.html
    if (url.pathname === '/worker' || url.pathname === '/admin' || url.search.includes('page=')) {
        event.respondWith(
            caches.match('/index.html')
                .then((response) => {
                    return response || fetch('/index.html');
                })
                .catch(() => {
                    return caches.match('/index.html');
                })
        );
        return;
    }

    // Handle Firebase and external requests (don't cache)
    if (!url.origin.includes(self.location.origin)) {
        event.respondWith(fetch(event.request));
        return;
    }

    // Normal caching strategy for same-origin requests
    event.respondWith(
        caches.match(event.request)
            .then((response) => {
                // Cache hit - return response
                if (response) {
                    return response;
                }

                // Clone the request
                const fetchRequest = event.request.clone();

                return fetch(fetchRequest).then((response) => {
                    // Check if valid response
                    if (!response || response.status !== 200 || response.type !== 'basic') {
                        return response;
                    }

                    // Clone the response
                    const responseToCache = response.clone();

                    // Cache the fetched response
                    caches.open(CACHE_NAME)
                        .then((cache) => {
                            cache.put(event.request, responseToCache);
                        });

                    return response;
                }).catch(() => {
                    // Network failed, try to return cached version
                    return caches.match('/index.html');
                });
            })
    );
});

// Update service worker and clean old caches
self.addEventListener('activate', (event) => {
    const cacheWhitelist = [CACHE_NAME];

    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheWhitelist.indexOf(cacheName) === -1) {
                        console.log('Deleting old cache:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );

    // Claim all clients immediately
    return self.clients.claim();
});

// Background sync for offline order creation
self.addEventListener('sync', (event) => {
    if (event.tag === 'sync-orders') {
        event.waitUntil(syncOrders());
    }
});

async function syncOrders() {
    // Placeholder for syncing queued orders when back online
    // In production, you would retrieve queued operations from IndexedDB
    // and replay them against Firebase
    console.log('Syncing queued orders...');
}

// Push notifications (for future enhancement)
self.addEventListener('push', (event) => {
    const data = event.data ? event.data.json() : {};
    const title = data.title || 'Order Update';
    const options = {
        body: data.body || 'Your order status has changed',
        icon: '/icon.png',
        badge: '/badge.png',
        vibrate: [200, 100, 200],
        data: {
            url: data.url || '/'
        }
    };

    event.waitUntil(
        self.registration.showNotification(title, options)
    );
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
    event.notification.close();

    event.waitUntil(
        clients.openWindow(event.notification.data.url)
    );
});
