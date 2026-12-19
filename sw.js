/* 英语学习台 · Service Worker（v71 加固版）
   修复重点：
   1) 旧版在网络超时（1.5s）且本地也没有缓存时，respondWith 会拿到 null，
      浏览器直接报 ERR_FAILED —— 表现就是「网页打不开 / 白屏」。
      新版保证任何请求都返回有效响应：网络 → 缓存 → 离线兜底页。
   2) 云端接口（/rest/v1/）与第三方站点一律不接管，避免拦截 Supabase 与外链。
   3) install 时逐个预缓存，单个文件失败不影响整体注册。
   4) 页面每次打开强制检查更新（updateViaCache:none），换版后无需手动清缓存。 */
const CACHE = 'enghub-v92';
const ASSETS = [
  './',
  './daily-content.js',
  './vocab-data.js',
  './vocab-data-adv.js',
  './vocab-data-book.js',
  './vocab-data-high.js',
  './vocab-module.js',
  './vocab-darkzone.html',
  './vocab-darkzone-pk.html',
  './vocab-darkzone-zz.html',
  './assets/hok-skill.wav',
  './assets/hok-victory.wav',
  './assets/hero-icons.webp'
];
const NET_TIMEOUT = 6000;

const OFFLINE_HTML = '<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8">'
  + '<meta name="viewport" content="width=device-width,initial-scale=1"><title>暂时无法联网 · 英语学习台</title>'
  + '<style>body{margin:0;font:16px/1.8 -apple-system,system-ui,"Microsoft YaHei",sans-serif;background:#0f172a;color:#e6edf7;'
  + 'display:flex;align-items:center;justify-content:center;min-height:100vh;padding:24px}'
  + 'div.box{max-width:420px;text-align:center}h1{font-size:20px;margin:14px 0 8px}p{color:#9fb0c9;margin:0 0 18px}'
  + 'button{width:100%;padding:13px;border:0;border-radius:11px;background:#4f46e5;color:#fff;font-size:15px;font-weight:700;margin-bottom:9px}'
  + 'button.g{background:transparent;border:1px solid #334155;color:#c7d3e6}</style></head><body><div class="box">'
  + '<div style="font-size:40px">📶</div><h1>暂时连不上网络</h1>'
  + '<p>本机还没有缓存过页面，联网后即可正常打开。</p>'
  + '<button onclick="location.reload()">🔄 重试</button>'
  + '<button class="g" onclick="location.href=\'./\'">返回首页</button>'
  + '</div></body></html>';

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.all(ASSETS.map(u =>
      c.add(new Request(u, { cache: 'reload' })).catch(() => {})
    ));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const ks = await caches.keys();
    await Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', e => {
  if (e.data === 'SKIP_WAITING') self.skipWaiting();
});

function waitResolve(ms) {
  return new Promise(r => setTimeout(() => r(null), ms));
}

async function handleNavigate(req) {
  const cache = await caches.open(CACHE);
  try {
    const res = await Promise.race([fetch(req, { cache: 'no-store' }), waitResolve(NET_TIMEOUT)]);
    if (res && res.ok) {
      try {
        const u = new URL(req.url);
        const isApp = u.pathname.endsWith('/') || u.pathname.endsWith('/index.html');
        cache.put(isApp ? './' : req, res.clone()).catch(() => {});
      } catch (_) { cache.put('./', res.clone()).catch(() => {}); }
      return res;
    }
    throw new Error('slow');
  } catch (_) {
    const hit = (await cache.match(req, { ignoreSearch: true })) || (await cache.match('./'));
    if (hit) return hit;
    return new Response(OFFLINE_HTML, {
      status: 200,
      headers: { 'Content-Type': 'text/html;charset=utf-8' }
    });
  }
}

async function handleAsset(req) {
  const cache = await caches.open(CACHE);
  try {
    const res = await Promise.race([fetch(req), waitResolve(NET_TIMEOUT)]);
    if (res && res.ok) {
      cache.put(req, res.clone()).catch(() => {});
      return res;
    }
    throw new Error('slow');
  } catch (_) {
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    /* 绝不返回 null：返回空响应让页面继续渲染，而不是整页 ERR_FAILED */
    return new Response('', {
      status: 200,
      headers: { 'Content-Type': 'text/plain;charset=utf-8' }
    });
  }
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (_) { return; }
  if (url.origin !== self.location.origin) return;        // 第三方站点（外链）不接管
  if (url.pathname.indexOf('/rest/v1/') >= 0) return;     // 云端 Supabase 接口不缓存
  if (req.headers.get('range')) return;                   // 音频分段请求不接管
  if (url.pathname.indexOf('/sw.js') >= 0) return;        // 不缓存自身
  e.respondWith(req.mode === 'navigate' ? handleNavigate(req) : handleAsset(req));
});
