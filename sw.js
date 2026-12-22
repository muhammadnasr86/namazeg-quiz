const V = 'namadji-v4';
const BASE_PATH = new URL('./', self.location.href).pathname;
const SHELL = ['./', './index.html', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png', './icons/hero-banner.jpg'];
const FIGS = ["./fig/a10x.jpg", "./fig/a11x.jpg", "./fig/a12x.jpg", "./fig/a1x.jpg", "./fig/a2x.jpg", "./fig/a3x.jpg", "./fig/a4x.jpg", "./fig/a5x.jpg", "./fig/a6x.jpg", "./fig/a7x.jpg", "./fig/a8x.jpg", "./fig/a9x.jpg", "./fig/art1_q2.jpg", "./fig/art1_q3.jpg", "./fig/art1_q4fig.jpg", "./fig/art1_q5.jpg", "./fig/art2_q2.jpg", "./fig/art2_q3.jpg", "./fig/art2_q4.jpg", "./fig/art2_q5.jpg", "./fig/art3_q2.jpg", "./fig/art3_q3.jpg", "./fig/art3_q4.jpg", "./fig/art3_q5.jpg", "./fig/art4_q2.jpg", "./fig/art4_q3.jpg", "./fig/art4_q4fig.jpg", "./fig/art4_q5.jpg", "./fig/art5_q2.jpg", "./fig/art5_q3.jpg", "./fig/art5_q4.jpg", "./fig/art5_q5.jpg", "./fig/grid.jpg", "./fig/p100.jpg", "./fig/p101.jpg", "./fig/p102.jpg", "./fig/p104.jpg", "./fig/p105.jpg", "./fig/p106.jpg", "./fig/p107.jpg", "./fig/p108.jpg", "./fig/p109.jpg", "./fig/p110.jpg", "./fig/p112.jpg", "./fig/p113.jpg", "./fig/p114.jpg", "./fig/p115.jpg", "./fig/p117.jpg", "./fig/p119.jpg", "./fig/p120.jpg", "./fig/p49.jpg", "./fig/p50.jpg", "./fig/p51.jpg", "./fig/p53.jpg", "./fig/p54.jpg", "./fig/p55.jpg", "./fig/p57.jpg", "./fig/p59.jpg", "./fig/p61.jpg", "./fig/p62.jpg", "./fig/p63.jpg", "./fig/p65.jpg", "./fig/p66.jpg", "./fig/p67.jpg", "./fig/p69.jpg", "./fig/p71.jpg", "./fig/p97.jpg", "./fig/p98.jpg", "./fig/p99.jpg", "./fig/sc6q13.jpg", "./fig/ss10map.jpg", "./fig/ss11map.jpg", "./fig/ss12map.jpg", "./fig/ss1map.jpg", "./fig/ss2map.jpg", "./fig/ss3map.jpg", "./fig/ss4map.jpg", "./fig/ss5map.jpg", "./fig/ss6map.jpg", "./fig/ss7map.jpg", "./fig/ss8map.jpg", "./fig/ss9map.jpg"];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(V);
    await Promise.all(SHELL.map(u => c.add(new Request(u, {cache: 'reload'})).catch(() => {})));
    self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== V).map(k => caches.delete(k)));
    await self.clients.claim();
    warmFigures();
  })());
});

async function warmFigures() {
  const c = await caches.open(V);
  const queue = FIGS.slice();
  const worker = async () => {
    while (queue.length) {
      const u = queue.shift();
      try {
        if (await c.match(u)) continue;
        const r = await fetch(u, {cache: 'reload'});
        if (r && r.ok) await c.put(u, r);
      } catch (err) {}
    }
  };
  await Promise.all([worker(), worker()]);
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate' || url.pathname === BASE_PATH || url.pathname === BASE_PATH + 'index.html') {
    e.respondWith((async () => {
      try {
        const fresh = await fetch(req);
        const c = await caches.open(V);
        c.put('./index.html', fresh.clone());
        return fresh;
      } catch (err) {
        const c = await caches.open(V);
        return (await c.match('./index.html')) || (await c.match('./')) || Response.error();
      }
    })());
    return;
  }
  if (url.pathname.startsWith(BASE_PATH + 'fig/') || url.pathname.startsWith(BASE_PATH + 'icons/')) {
    e.respondWith((async () => {
      const c = await caches.open(V);
      const hit = await c.match(req);
      if (hit) return hit;
      try {
        const r = await fetch(req);
        if (r && r.ok) c.put(req, r.clone());
        return r;
      } catch (err) {
        return hit || Response.error();
      }
    })());
    return;
  }
});
