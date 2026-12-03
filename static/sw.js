// Service Worker لـ PWA - دعم iPhone

const CACHE_NAME = 'asa-v1';
const ASSETS = [
  '/',
  '/static/manifest.json',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css',
  'https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800;900&family=Outfit:wght@400;700;800;900&display=swap'
];

// The lab is integrated into the Flask page; never retain outdated or gated HTML.
function isLabPage(url) {
  return url.origin === self.location.origin &&
    (url.pathname === '/simulators' || url.pathname === '/simulators/library');
}
function isLabAsset(url) {
  return url.origin === self.location.origin && url.pathname.startsWith('/static/academy-lab/');
}

// تثبيت الـ Service Worker
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('✅ تم فتح الكاش');
        return cache.addAll(ASSETS);
      })
      .catch(err => console.error('❌ خطأ في التثبيت:', err))
  );
  self.skipWaiting();
});

// تفعيل الـ Service Worker
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.map(async key => {
      if (key !== CACHE_NAME) return caches.delete(key);
      const cache = await caches.open(key);
      const requests = await cache.keys();
      return Promise.all(requests.filter(request => {
        const url = new URL(request.url);
        return isLabPage(url) || isLabAsset(url);
      }).map(request => cache.delete(request)));
    })))
  );
  self.clients.claim();
});

// اعتراض الطلبات
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (isLabPage(url)) {
    event.respondWith(fetch(event.request));
    return;
  }
  if (isLabAsset(url)) {
    event.respondWith(fetch(event.request).then(async response => {
      if (response.ok) {
        try {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(event.request, response.clone());
        } catch {} // The live response still works if cache storage is full or restricted.
      }
      return response;
    }).catch(async () => (await caches.match(event.request)) || Response.error()));
    return;
  }

  // تجاهل طلبات الـ API (لا نخزنها في الكاش)
  if (event.request.url.includes('/api/') || 
      event.request.url.includes('/admin/') ||
      event.request.url.includes('/student/') ||
      event.request.url.includes('/webauthn/')) {
    event.respondWith(fetch(event.request));
    return;
  }

  // تجاهل طلبات البصمة (WebAuthn)
  if (event.request.url.includes('/webauthn/')) {
    event.respondWith(fetch(event.request));
    return;
  }

  // استراتيجية: Cache First ثم Network
  event.respondWith(
    caches.match(event.request)
      .then(cachedResponse => {
        if (cachedResponse) {
          return cachedResponse;
        }
        return fetch(event.request)
          .then(response => {
            // لا نخزن الصفحات الديناميكية
            if (event.request.url.includes('/planner') || 
                event.request.url.includes('?')) {
              return response;
            }
            // تخزين الملفات الثابتة
            const clone = response.clone();
            caches.open(CACHE_NAME).then(cache => {
              cache.put(event.request, clone);
            });
            return response;
          })
          .catch(() => {
            // عرض صفحة خطأ عند فقدان الاتصال (اختياري)
            return caches.match('/offline');
          });
      })
  );
});
