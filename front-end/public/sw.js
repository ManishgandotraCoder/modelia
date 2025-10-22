// Service Worker for advanced caching strategies
const CACHE_VERSION = 'v2.0.0';
const STATIC_CACHE = `static-${CACHE_VERSION}`;
const DYNAMIC_CACHE = `dynamic-${CACHE_VERSION}`;
const API_CACHE = `api-${CACHE_VERSION}`;

// Cache strategies
const CACHE_STRATEGIES = {
    STATIC: 'cache-first',      // For static assets (JS, CSS, images)
    DYNAMIC: 'network-first',   // For dynamic content (API responses)
    STALE_WHILE_REVALIDATE: 'stale-while-revalidate' // For frequently updated content
};

// Static assets to cache immediately
const STATIC_ASSETS = [
    '/',
    '/manifest.json',
    '/favicon.ico'
];

// API endpoints that should be cached
const API_ENDPOINTS = [
    '/api/auth/user',
    '/api/settings'
];

// Cache duration settings (in milliseconds)
const CACHE_DURATIONS = {
    STATIC: 365 * 24 * 60 * 60 * 1000,    // 1 year
    DYNAMIC: 24 * 60 * 60 * 1000,         // 1 day
    API: 5 * 60 * 1000,                   // 5 minutes
    IMAGES: 30 * 24 * 60 * 60 * 1000      // 30 days
};

// Install event - cache static assets
self.addEventListener('install', (event) => {
    console.log('Service Worker installing...');
    event.waitUntil(
        Promise.all([
            // Cache static assets
            caches.open(STATIC_CACHE).then((cache) => {
                console.log('Caching static assets');
                return cache.addAll(STATIC_ASSETS);
            }),
            // Skip waiting to activate immediately
            self.skipWaiting()
        ]).catch((error) => {
            console.error('Failed to cache static assets:', error);
        })
    );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
    console.log('Service Worker activating...');
    event.waitUntil(
        Promise.all([
            // Clean up old caches
            caches.keys().then((cacheNames) => {
                return Promise.all(
                    cacheNames.map((cacheName) => {
                        if (!cacheName.includes(CACHE_VERSION)) {
                            console.log('Deleting old cache:', cacheName);
                            return caches.delete(cacheName);
                        }
                    })
                );
            }),
            // Take control of all clients immediately
            self.clients.claim()
        ])
    );
});

// Helper function to determine cache strategy
function getCacheStrategy(request) {
    const url = new URL(request.url);

    // Static assets (JS, CSS, images, fonts)
    if (url.pathname.match(/\.(js|css|png|jpg|jpeg|gif|svg|woff2?|ttf|ico)$/)) {
        return CACHE_STRATEGIES.STATIC;
    }

    // API endpoints
    if (url.pathname.startsWith('/api/')) {
        return CACHE_STRATEGIES.DYNAMIC;
    }

    // HTML pages
    if (request.destination === 'document') {
        return CACHE_STRATEGIES.STALE_WHILE_REVALIDATE;
    }

    return CACHE_STRATEGIES.DYNAMIC;
}

// Helper function to check if response is cacheable
function isCacheableResponse(response) {
    return response &&
        response.status === 200 &&
        response.type === 'basic' &&
        response.headers.get('content-type') !== 'text/html';
}

// Cache-first strategy
async function cacheFirst(request, cacheName) {
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
        return cachedResponse;
    }

    const networkResponse = await fetch(request);
    if (isCacheableResponse(networkResponse)) {
        const cache = await caches.open(cacheName);
        cache.put(request, networkResponse.clone());
    }

    return networkResponse;
}

// Network-first strategy
async function networkFirst(request, cacheName) {
    try {
        const networkResponse = await fetch(request);
        if (isCacheableResponse(networkResponse)) {
            const cache = await caches.open(cacheName);
            cache.put(request, networkResponse.clone());
        }
        return networkResponse;
    } catch (error) {
        const cachedResponse = await caches.match(request);
        if (cachedResponse) {
            return cachedResponse;
        }
        throw error;
    }
}

// Stale-while-revalidate strategy
async function staleWhileRevalidate(request, cacheName) {
    const cachedResponse = await caches.match(request);

    const fetchPromise = fetch(request).then(networkResponse => {
        if (isCacheableResponse(networkResponse)) {
            const cache = caches.open(cacheName);
            cache.then(c => c.put(request, networkResponse.clone()));
        }
        return networkResponse;
    }).catch(() => cachedResponse);

    return cachedResponse || fetchPromise;
}

// Fetch event - advanced caching strategies
self.addEventListener('fetch', (event) => {
    // Skip non-GET requests
    if (event.request.method !== 'GET') {
        return;
    }

    // Skip requests to external domains
    if (!event.request.url.startsWith(self.location.origin)) {
        return;
    }

    const strategy = getCacheStrategy(event.request);
    let cacheName;

    // Determine appropriate cache
    if (strategy === CACHE_STRATEGIES.STATIC) {
        cacheName = STATIC_CACHE;
    } else if (event.request.url.includes('/api/')) {
        cacheName = API_CACHE;
    } else {
        cacheName = DYNAMIC_CACHE;
    }

    event.respondWith(
        (async () => {
            try {
                switch (strategy) {
                    case CACHE_STRATEGIES.STATIC:
                        return await cacheFirst(event.request, cacheName);
                    case CACHE_STRATEGIES.DYNAMIC:
                        return await networkFirst(event.request, cacheName);
                    case CACHE_STRATEGIES.STALE_WHILE_REVALIDATE:
                        return await staleWhileRevalidate(event.request, cacheName);
                    default:
                        return await fetch(event.request);
                }
            } catch (error) {
                console.error('Fetch failed:', error);

                // Return offline page for navigation requests
                if (event.request.destination === 'document') {
                    const offlinePage = await caches.match('/');
                    if (offlinePage) {
                        return offlinePage;
                    }
                }

                // Return a generic offline response
                return new Response('Offline', { status: 503 });
            }
        })()
    );
});

// Background sync for offline functionality
self.addEventListener('sync', (event) => {
    if (event.tag === 'background-sync') {
        event.waitUntil(
            // Handle background sync tasks
            console.log('Background sync triggered')
        );
    }
});

// Push notifications (if needed in the future)
self.addEventListener('push', (event) => {
    if (event.data) {
        const data = event.data.json();
        const options = {
            body: data.body,
            icon: '/icon-192x192.png',
            badge: '/badge-72x72.png',
            vibrate: [100, 50, 100],
            data: {
                dateOfArrival: Date.now(),
                primaryKey: 1
            }
        };

        event.waitUntil(
            self.registration.showNotification(data.title, options)
        );
    }
});
