// Existing installations may still have the old cache-first worker.
// Never serve stored HTML, account responses, API results or third-party files.
const LAB_CACHE = 'asa-lab-v2';
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => {
    event.waitUntil(Promise.all([caches.delete('asa-v1'), self.clients.claim()]));
});

self.addEventListener('fetch', event => {
    const request = event.request;
    if (request.method !== 'GET') return;
    const url = new URL(request.url);
    if (url.origin !== self.location.origin || !url.pathname.startsWith('/static/academy-lab/')) return;
    // Lab modules are public. Always try the current source before an offline fallback.
    event.respondWith((async () => {
        let response;
        try {
            response = await fetch(request);
        } catch {
            const cache = await caches.open(LAB_CACHE);
            return (await cache.match(request)) || Response.error();
        }
        if (response.ok && !response.redirected && !/text\/html/i.test(response.headers.get('content-type') || '')) {
            try {
                const cache = await caches.open(LAB_CACHE);
                await cache.put(request, response.clone());
            } catch { /* Storage can be disabled or full. */ }
        }
        return response;
    })());
});
