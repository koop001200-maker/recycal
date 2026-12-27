/* الصفحات: الشبكة أولًا ثم النسخة المحفوظة. ملفات البناء والخط: المحفوظ أولًا. لا نخزن API ولا الإدارة ولا الحساب. */
const V = "v5", PAGES = "pages-" + V, FILES = "files-" + V;
const PRE = ["/", "/ideas", "/bank", "/offline"];
const SKIP = /^\/(api|admin|auth|login|saved)(\/|$)/;
self.addEventListener("install", (e) => { e.waitUntil(caches.open(PAGES).then((c) => c.addAll(PRE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => ![PAGES, FILES].includes(k)).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || SKIP.test(u.pathname)) return;
  if (u.pathname.startsWith("/_next/static/") || /\.(png|woff2?|svg)$/.test(u.pathname)) {
    e.respondWith(caches.match(r).then((hit) => hit || fetch(r).then((res) => { if (res.ok) { const c = res.clone(); caches.open(FILES).then((k) => k.put(r, c)); } return res; })));
    return;
  }
  if (r.mode === "navigate") {
    /* نحفظ الصفحة بدون الاستعلام، لأن الخطوة الحالية في # أو ? لا تغيّر المحتوى */
    e.respondWith(fetch(r).then((res) => { if (res.ok) { const c = res.clone(); caches.open(PAGES).then((k) => k.put(u.pathname, c)); } return res; })
      .catch(async () => (await caches.match(u.pathname)) || (await caches.match("/offline"))));
  }
});
/* يحفظ أفكار الغرض مسبقًا حتى تكمل الخطوات بدون شبكة */
self.addEventListener("message", (e) => {
  if (e.data?.type !== "keep") return;
  e.waitUntil(caches.open(PAGES).then(async (c) => {
    for (const p of e.data.paths.slice(0, 12)) if (!SKIP.test(p) && !(await c.match(p))) { try {
      const r = await fetch(p); if (!r.ok) continue;
      const html = await r.clone().text(), files = await caches.open(FILES);
      /* الصفحة بدون ملفاتها ما تشتغل، فنحفظها معها */
      await Promise.all([...new Set(html.match(/\/_next\/static\/[^"'\\\s)]+/g) ?? [])].map(async (f) => { if (!(await files.match(f))) await files.add(f); }));
      await c.put(p, r);
    } catch {} }
  }));
});
