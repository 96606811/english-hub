/* 英语学习台 · 离线加速 Service Worker
   策略：网络优先（1.5 秒内响应则用网络保证内容最新），超时或断网立即回退本地缓存。
   效果：学生第二次打开起秒开；教师推送云端更新后，学生联网时自动拉新，下次打开即最新。 */
const CACHE = 'enghub-v53';
const ASSETS = ['./', './daily-content.js', './vocab-data.js', './vocab-data-adv.js', './vocab-data-book.js', './vocab-module.js', './assets/hok-skill.wav', './assets/hok-victory.wav', './assets/hero-icons.webp'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.location.origin)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(req, { ignoreSearch: true });
    const network = fetch(req).then(res => { if (res && res.ok) cache.put(req, res.clone()); return res; }).catch(() => null);
    const timer = new Promise(r => setTimeout(r, 1500));
    const fast = await Promise.race([network, timer.then(() => null)]);
    return fast || cached || network;
  })());
});
