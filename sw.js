/* ============================================
   ZYVREN ROBLOX HUB - SERVICE WORKER
   Complete Offline Support & Caching Strategy
   Version: 2.0.0
   ============================================ */

// Configuration
const CONFIG = {
    CACHE_NAME: 'zyvren-hub-v2',
    CACHE_VERSION: '2.0.0',
    
    // Assets to cache immediately on install
    PRECACHE_ASSETS: [
        '/',
        '/index.html',
        '/style.css',
        '/script.js',
        '/tools.js',
        '/translations.js',
        '/manifest.json',
        '/sw.js'
    ],
    
    // Cache strategies
    STRATEGIES: {
        HTML: 'network-first',
        CSS: 'cache-first',
        JS: 'cache-first',
        JSON: 'network-first',
        IMAGE: 'cache-first',
        FONT: 'cache-first',
        DEFAULT: 'network-first'
    },
    
    // Cache limits
    MAX_AGE: 7 * 24 * 60 * 60 * 1000, // 7 days
    MAX_ENTRIES: 200,
    
    // Routes that should always be fetched from network
    NETWORK_ONLY: [
        '/api/',
        '/analytics/',
        '/tracking/'
    ],
    
    // Offline fallback page content
    OFFLINE_PAGE: '/index.html'
};

// ========== UTILITY FUNCTIONS ==========

/**
 * Log with timestamp and emoji
 */
function log(message, type = 'info') {
    const emojis = {
        info: '📘',
        success: '✅',
        warning: '⚠️',
        error: '❌',
        cache: '💾',
        fetch: '🌐',
        cleanup: '🧹',
        update: '🔄'
    };
    
    const timestamp = new Date().toLocaleTimeString();
    console.log(`${emojis[type] || '📌'} [${timestamp}] ${message}`);
}

/**
 * Determine cache strategy based on request type
 */
function getStrategy(request) {
    const url = new URL(request.url);
    const path = url.pathname;
    
    // Check network-only routes first
    if (CONFIG.NETWORK_ONLY.some(route => path.startsWith(route))) {
        return 'network-only';
    }
    
    // Determine by file extension
    if (path.endsWith('.html') || path === '/') return CONFIG.STRATEGIES.HTML;
    if (path.endsWith('.css')) return CONFIG.STRATEGIES.CSS;
    if (path.endsWith('.js')) return CONFIG.STRATEGIES.JS;
    if (path.endsWith('.json')) return CONFIG.STRATEGIES.JSON;
    if (path.match(/\.(png|jpg|jpeg|gif|svg|ico|webp)$/)) return CONFIG.STRATEGIES.IMAGE;
    if (path.match(/\.(woff|woff2|ttf|eot)$/)) return CONFIG.STRATEGIES.FONT;
    
    // Check if it's a navigation request
    if (request.mode === 'navigate') return CONFIG.STRATEGIES.HTML;
    
    return CONFIG.STRATEGIES.DEFAULT;
}

/**
 * Check if response is valid for caching
 */
function isValidResponse(response) {
    return response && response.status === 200 && response.type === 'basic';
}

/**
 * Clean old cache entries
 */
async function trimCache(cache) {
    const keys = await cache.keys();
    
    if (keys.length > CONFIG.MAX_ENTRIES) {
        log(`Cache has ${keys.length} entries, trimming to ${CONFIG.MAX_ENTRIES}`, 'cleanup');
        
        // Get entries with their timestamps
        const entries = await Promise.all(
            keys.map(async (request) => {
                const response = await cache.match(request);
                const dateHeader = response?.headers?.get('date');
                const timestamp = dateHeader ? new Date(dateHeader).getTime() : 0;
                return { request, timestamp };
            })
        );
        
        // Sort by timestamp (oldest first)
        entries.sort((a, b) => a.timestamp - b.timestamp);
        
        // Remove oldest entries
        const toRemove = entries.slice(0, entries.length - CONFIG.MAX_ENTRIES);
        await Promise.all(toRemove.map(entry => cache.delete(entry.request)));
        
        log(`Removed ${toRemove.length} old cache entries`, 'success');
    }
}

// ========== CACHE STRATEGIES ==========

/**
 * Cache First Strategy
 * Return from cache, update cache in background
 */
async function cacheFirst(request) {
    const cache = await caches.open(CONFIG.CACHE_NAME);
    const cachedResponse = await cache.match(request);
    
    if (cachedResponse) {
        // Check if cache is expired
        const cachedDate = cachedResponse.headers.get('sw-cache-date');
        if (cachedDate) {
            const age = Date.now() - new Date(cachedDate).getTime();
            if (age < CONFIG.MAX_AGE) {
                // Update cache in background
                fetch(request).then(response => {
                    if (isValidResponse(response)) {
                        const responseToCache = response.clone();
                        const headers = new Headers(responseToCache.headers);
                        headers.set('sw-cache-date', new Date().toISOString());
                        
                        cache.put(request, new Response(responseToCache.body, {
                            status: responseToCache.status,
                            statusText: responseToCache.statusText,
                            headers: headers
                        }));
                    }
                }).catch(() => {});
                
                return cachedResponse;
            }
        } else {
            // No cache date, serve cached but update
            fetch(request).then(response => {
                if (isValidResponse(response)) {
                    const responseToCache = response.clone();
                    const headers = new Headers(responseToCache.headers);
                    headers.set('sw-cache-date', new Date().toISOString());
                    cache.put(request, new Response(responseToCache.body, {
                        status: responseToCache.status,
                        statusText: responseToCache.statusText,
                        headers: headers
                    }));
                }
            }).catch(() => {});
            
            return cachedResponse;
        }
    }
    
    // Not in cache, fetch from network
    try {
        const response = await fetch(request);
        if (isValidResponse(response)) {
            const responseToCache = response.clone();
            const headers = new Headers(responseToCache.headers);
            headers.set('sw-cache-date', new Date().toISOString());
            
            cache.put(request, new Response(responseToCache.body, {
                status: responseToCache.status,
                statusText: responseToCache.statusText,
                headers: headers
            }));
            
            await trimCache(cache);
        }
        return response;
    } catch (error) {
        log(`Fetch failed for ${request.url}, returning offline fallback`, 'error');
        return caches.match(CONFIG.OFFLINE_PAGE);
    }
}

/**
 * Network First Strategy
 * Try network first, fallback to cache
 */
async function networkFirst(request) {
    try {
        const response = await fetch(request);
        
        if (isValidResponse(response)) {
            const cache = await caches.open(CONFIG.CACHE_NAME);
            const responseToCache = response.clone();
            const headers = new Headers(responseToCache.headers);
            headers.set('sw-cache-date', new Date().toISOString());
            
            cache.put(request, new Response(responseToCache.body, {
                status: responseToCache.status,
                statusText: responseToCache.statusText,
                headers: headers
            }));
            
            await trimCache(cache);
        }
        
        return response;
    } catch (error) {
        log(`Network failed for ${request.url}, trying cache`, 'warning');
        const cachedResponse = await caches.match(request);
        
        if (cachedResponse) {
            return cachedResponse;
        }
        
        // If it's a navigation request, return offline page
        if (request.mode === 'navigate') {
            return caches.match(CONFIG.OFFLINE_PAGE);
        }
        
        // Return a custom offline response
        return new Response(
            JSON.stringify({
                error: true,
                message: 'You are offline. Please check your internet connection.',
                offline: true,
                timestamp: new Date().toISOString()
            }),
            {
                status: 503,
                statusText: 'Service Unavailable',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Offline': 'true'
                }
            }
        );
    }
}

/**
 * Network Only Strategy
 */
async function networkOnly(request) {
    try {
        return await fetch(request);
    } catch (error) {
        return new Response('Network request failed', { status: 408 });
    }
}

/**
 * Stale While Revalidate Strategy
 */
async function staleWhileRevalidate(request) {
    const cache = await caches.open(CONFIG.CACHE_NAME);
    const cachedResponse = await cache.match(request);
    
    const fetchPromise = fetch(request).then(async (response) => {
        if (isValidResponse(response)) {
            const responseToCache = response.clone();
            const headers = new Headers(responseToCache.headers);
            headers.set('sw-cache-date', new Date().toISOString());
            
            cache.put(request, new Response(responseToCache.body, {
                status: responseToCache.status,
                statusText: responseToCache.statusText,
                headers: headers
            }));
        }
        return response;
    }).catch((error) => {
        log(`Background fetch failed: ${error.message}`, 'warning');
    });
    
    return cachedResponse || fetchPromise;
}

// ========== EVENT LISTENERS ==========

/**
 * Install Event
 */
self.addEventListener('install', (event) => {
    log(`Service Worker v${CONFIG.CACHE_VERSION} installing...`, 'info');
    
    event.waitUntil(
        (async () => {
            try {
                const cache = await caches.open(CONFIG.CACHE_NAME);
                
                // Pre-cache all essential assets
                log('Pre-caching essential assets...', 'cache');
                
                const cachePromises = CONFIG.PRECACHE_ASSETS.map(async (asset) => {
                    try {
                        const response = await fetch(asset, { cache: 'no-cache' });
                        if (response.ok) {
                            const headers = new Headers(response.headers);
                            headers.set('sw-cache-date', new Date().toISOString());
                            headers.set('sw-precached', 'true');
                            
                            const responseToCache = new Response(response.body, {
                                status: response.status,
                                statusText: response.statusText,
                                headers: headers
                            });
                            
                            await cache.put(asset, responseToCache);
                            log(`Cached: ${asset}`, 'success');
                        }
                    } catch (error) {
                        log(`Failed to pre-cache: ${asset}`, 'error');
                    }
                });
                
                await Promise.allSettled(cachePromises);
                log(`Installation complete. ${CONFIG.PRECACHE_ASSETS.length} assets cached`, 'success');
                
            } catch (error) {
                log(`Installation failed: ${error.message}`, 'error');
            }
        })()
    );
    
    // Activate immediately
    self.skipWaiting();
});

/**
 * Activate Event
 */
self.addEventListener('activate', (event) => {
    log('Service Worker activating...', 'info');
    
    event.waitUntil(
        (async () => {
            try {
                // Get all cache names
                const cacheNames = await caches.keys();
                
                // Delete old caches
                const deletePromises = cacheNames
                    .filter(cacheName => cacheName !== CONFIG.CACHE_NAME)
                    .map(async (cacheName) => {
                        log(`Deleting old cache: ${cacheName}`, 'cleanup');
                        await caches.delete(cacheName);
                        return cacheName;
                    });
                
                const deletedCaches = await Promise.all(deletePromises);
                
                if (deletedCaches.length > 0) {
                    log(`Cleaned up ${deletedCaches.length} old cache(s)`, 'success');
                } else {
                    log('No old caches to clean', 'info');
                }
                
                // Take control of all clients
                await self.clients.claim();
                
                // Notify all clients about the update
                const clients = await self.clients.matchAll();
                clients.forEach(client => {
                    client.postMessage({
                        type: 'SW_ACTIVATED',
                        version: CONFIG.CACHE_VERSION,
                        timestamp: Date.now()
                    });
                });
                
                log('Service Worker activated and controlling all clients', 'success');
                
            } catch (error) {
                log(`Activation failed: ${error.message}`, 'error');
            }
        })()
    );
});

/**
 * Fetch Event
 */
self.addEventListener('fetch', (event) => {
    // Skip non-GET requests
    if (event.request.method !== 'GET') return;
    
    // Skip chrome-extension and other non-http(s) requests
    const url = new URL(event.request.url);
    if (!url.protocol.startsWith('http')) return;
    
    const strategy = getStrategy(event.request);
    
    log(`${strategy.toUpperCase()}: ${url.pathname}`, 'fetch');
    
    switch (strategy) {
        case 'cache-first':
            event.respondWith(cacheFirst(event.request));
            break;
            
        case 'network-first':
            event.respondWith(networkFirst(event.request));
            break;
            
        case 'network-only':
            event.respondWith(networkOnly(event.request));
            break;
            
        case 'stale-while-revalidate':
            event.respondWith(staleWhileRevalidate(event.request));
            break;
            
        default:
            event.respondWith(networkFirst(event.request));
    }
});

/**
 * Message Event - Handle messages from the page
 */
self.addEventListener('message', (event) => {
    log(`Received message: ${event.data?.type || 'unknown'}`, 'info');
    
    switch (event.data?.type) {
        case 'SKIP_WAITING':
            self.skipWaiting();
            log('Skipping waiting phase', 'update');
            break;
            
        case 'CLEAR_CACHE':
            event.waitUntil(
                (async () => {
                    const cache = await caches.open(CONFIG.CACHE_NAME);
                    const keys = await cache.keys();
                    await Promise.all(keys.map(key => cache.delete(key)));
                    log('Cache cleared by user request', 'cleanup');
                    
                    // Notify client
                    if (event.source) {
                        event.source.postMessage({
                            type: 'CACHE_CLEARED',
                            timestamp: Date.now()
                        });
                    }
                })()
            );
            break;
            
        case 'GET_CACHE_STATS':
            event.waitUntil(
                (async () => {
                    const cache = await caches.open(CONFIG.CACHE_NAME);
                    const keys = await cache.keys();
                    const stats = {
                        totalEntries: keys.length,
                        cacheName: CONFIG.CACHE_NAME,
                        version: CONFIG.CACHE_VERSION,
                        maxEntries: CONFIG.MAX_ENTRIES,
                        maxAge: CONFIG.MAX_AGE,
                        entries: keys.map(key => key.url)
                    };
                    
                    if (event.source) {
                        event.source.postMessage({
                            type: 'CACHE_STATS',
                            stats: stats,
                            timestamp: Date.now()
                        });
                    }
                })()
            );
            break;
            
        case 'UPDATE_NOW':
            self.skipWaiting();
            log('Force update requested', 'update');
            break;
            
        default:
            log(`Unknown message type: ${event.data?.type}`, 'warning');
    }
});

/**
 * Push Event - For future notification support
 */
self.addEventListener('push', (event) => {
    log('Push notification received', 'info');
    
    if (event.data) {
        try {
            const data = event.data.json();
            
            const options = {
                body: data.body || 'New update from Zyvren Hub',
                icon: '/icon-192x192.png',
                badge: '/badge-72x72.png',
                vibrate: [200, 100, 200],
                data: {
                    url: data.url || '/',
                    timestamp: Date.now()
                },
                actions: [
                    {
                        action: 'open',
                        title: 'Open'
                    },
                    {
                        action: 'close',
                        title: 'Close'
                    }
                ]
            };
            
            event.waitUntil(
                self.registration.showNotification(
                    data.title || 'Zyvren Hub Update',
                    options
                )
            );
        } catch (e) {
            log(`Push notification error: ${e.message}`, 'error');
        }
    }
});

/**
 * Notification Click Event
 */
self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    
    if (event.action === 'close') return;
    
    const urlToOpen = event.notification.data?.url || '/';
    
    event.waitUntil(
        clients.matchAll({
            type: 'window',
            includeUncontrolled: true
        }).then((windowClients) => {
            // Check if there is already a window open
            for (const client of windowClients) {
                if (client.url === urlToOpen && 'focus' in client) {
                    return client.focus();
                }
            }
            // If not, open a new window
            if (clients.openWindow) {
                return clients.openWindow(urlToOpen);
            }
        })
    );
});

/**
 * Background Sync Event
 */
self.addEventListener('sync', (event) => {
    log(`Background sync: ${event.tag}`, 'info');
    
    if (event.tag === 'sync-favorites') {
        event.waitUntil(
            (async () => {
                // Sync favorites data (if needed in future)
                log('Syncing favorites data...', 'update');
                // Implementation would go here
            })()
        );
    }
});

/**
 * Periodic Sync Event (if supported)
 */
self.addEventListener('periodicsync', (event) => {
    log(`Periodic sync: ${event.tag}`, 'info');
    
    if (event.tag === 'check-updates') {
        event.waitUntil(
            (async () => {
                log('Checking for updates...', 'update');
                // Check for new version and update cache
                try {
                    const response = await fetch('/version.json', { cache: 'no-cache' });
                    if (response.ok) {
                        const data = await response.json();
                        if (data.version !== CONFIG.CACHE_VERSION) {
                            log(`New version available: ${data.version}`, 'update');
                            // Notify all clients
                            const clients = await self.clients.matchAll();
                            clients.forEach(client => {
                                client.postMessage({
                                    type: 'NEW_VERSION',
                                    version: data.version,
                                    currentVersion: CONFIG.CACHE_VERSION
                                });
                            });
                        }
                    }
                } catch (error) {
                    log(`Update check failed: ${error.message}`, 'warning');
                }
            })()
        );
    }
});

/**
 * Error Handler
 */
self.addEventListener('error', (event) => {
    log(`Service Worker Error: ${event.message}`, 'error');
});

/**
 * Unhandled Promise Rejection
 */
self.addEventListener('unhandledrejection', (event) => {
    log(`Unhandled rejection: ${event.reason}`, 'error');
    event.preventDefault();
});

// Log that Service Worker is ready
log(`Service Worker v${CONFIG.CACHE_VERSION} loaded and ready!`, 'success');
