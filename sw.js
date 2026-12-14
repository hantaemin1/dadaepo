/* 다대포특별시 PWA 서비스 워커 — 오프라인 실행 + 빠른 재방문
   모든 경로는 상대경로라 GitHub Pages 의 /레포명/ 서브패스에서도 그대로 동작한다. */
const VERSION = 'v1';
const CACHE = 'dadaepo-' + VERSION;

/* 프리캐시 목록 (build_pwa.py 가 assets/ 를 훑어 자동 생성) */
const PRECACHE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-512-maskable.png',
  './apple-touch-icon.png',
  './assets/art-lr.webp',
  './assets/art-mythic.webp',
  './assets/art-n.webp',
  './assets/art-r.webp',
  './assets/art-sr.webp',
  './assets/art-ssr.webp',
  './assets/art-ur.webp',
  './assets/bg-sunset.webp',
  './assets/enemy-boss.webp',
  './assets/enemy-guard.webp',
  './assets/girl-1.webp',
  './assets/girl-2.webp',
  './assets/girl-3.webp',
  './assets/girl-4.webp',
  './assets/girl-5.webp',
  './assets/girl-6.webp',
  './assets/girl-7.webp',
  './assets/girl-8.webp'
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // 한 파일이 실패해도 나머지는 캐시되도록 개별 처리
    await Promise.all(PRECACHE.map((url) =>
      cache.add(new Request(url, { cache: 'reload' })).catch((err) =>
        console.warn('[SW] precache miss', url, err))
    ));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;   // 외부 요청은 건드리지 않음

  // 화면 이동: 네트워크 우선(업데이트 반영) → 실패하면 캐시된 index.html
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const fresh = await fetch(req);
        const cache = await caches.open(CACHE);
        cache.put('./index.html', fresh.clone());
        return fresh;
      } catch (err) {
        const cache = await caches.open(CACHE);
        return (await cache.match('./index.html')) ||
               (await cache.match('./')) ||
               new Response('오프라인 상태입니다. 한 번 접속한 뒤에는 설치된 앱으로 열 수 있어요.',
                            { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      }
    })());
    return;
  }

  // 그 밖의 자산: 캐시 우선 → 없으면 네트워크 후 캐시에 저장
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res && res.status === 200) cache.put(req, res.clone());
      return res;
    } catch (err) {
      return new Response('', { status: 504 });
    }
  })());
});
