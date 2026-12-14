/* Service worker: offline shell + fast repeat visits.
   Same-origin GET only. Firebase / Google requests are never touched (they are cross-origin).
   Bump VERSION when you want every visitor to drop old caches. */
const VERSION = 'v5';
const CORE = `ta-core-${VERSION}`;
const RUNTIME = `ta-run-${VERSION}`;
const SCOPE = self.registration.scope;
const PRECACHE = ['./', '404.html', 'assets/css/fonts.css', 'assets/css/main.css', 'assets/css/store.css', 'assets/js/boot.js', 'assets/js/app.js', 'assets/js/core.js', 'assets/js/layout.js', 'assets/js/home-hero.js', 'assets/js/home-page.js', 'assets/js/page-parts.js', 'assets/js/tool-pages.js', 'assets/js/pages.js', 'assets/js/store.js', 'assets/js/db.js', 'assets/js/config.js', 'assets/js/auth-ui.js', 'assets/js/lib.js', 'assets/js/md.js', 'assets/js/tools.js', 'assets/js/tools-ui.js', 'assets/vendor/firebase.js', 'data/apps.json', 'data/skills.json', 'data/faq.json', 'data/resume.json', 'data/articles.json', 'assets/icons/favicon.svg', 'assets/icons/sprite.svg', 'assets/icons/icon-192.png', 'data/site.json'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CORE).then((c) => Promise.allSettled(PRECACHE.map((u) => c.add(new Request(u, { cache: 'reload' }))))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('ta-') && k !== CORE && k !== RUNTIME).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
const staticAsset = (p) => /\.(woff2?|png|jpe?g|webp|svg|ico)$/i.test(p) || p.includes('/assets/vendor/');
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin || !u.href.startsWith(SCOPE)) return;
  if (u.pathname.endsWith('/sw.js')) return;
  if (staticAsset(u.pathname)) {
    e.respondWith(caches.match(r).then((hit) => hit || fetch(r).then((res) => { if (res.ok) { const c = res.clone(); caches.open(RUNTIME).then((x) => x.put(r, c)); } return res; })));
    return;
  }
  /* pages, scripts, styles, data: network first so updates show immediately, cache as offline fallback */
  e.respondWith(fetch(r).then((res) => { if (res.ok) { const c = res.clone(); caches.open(RUNTIME).then((x) => x.put(r, c)); } return res; })
    .catch(() => caches.match(r, { ignoreSearch: r.mode === 'navigate' }).then((hit) => hit || (r.mode === 'navigate' ? caches.match('./').then((h) => h || caches.match('404.html')) : Response.error()))));
});
