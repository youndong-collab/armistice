// 온라인이면 항상 최신 화면을 받고, 오프라인이면 저장해 둔 파일로 실행한다.
// CACHE와 FILES는 배포할 때 자동으로 채운다. 제비호, 악보넘김과 주소가 같으므로 저장 이름은 반드시 armi- 로 시작한다
const CACHE = 'armi-a9bcefdbe7';
const FILES = ['./', 'js/math.js?v=aa5973adb4', 'js/gl.js?v=0bf678fddb', 'js/models.js?v=5cf0daf010', 'js/level.js?v=1d68786ac6', 'js/factory.js?v=6a3e341f32', 'js/audio.js?v=661aa56d7e', 'js/foes.js?v=394c664103', 'js/factoryfoes.js?v=e835e96e8e', 'js/trench.js?v=5bf29ab7ad', 'js/mill.js?v=2849f5c85c', 'js/water.js?v=4dc306fcf8', 'js/city.js?v=6307734fae', 'js/seafoes.js?v=d433303bfc', 'js/rescue.js?v=97680eeb70', 'js/lift.js?v=1744d3ee77', 'js/webfoes.js?v=26bff41e95', 'js/loom.js?v=6dc494fe6d', 'js/post.js?v=1bb6dd17f7', 'js/postfoes.js?v=ae43a27050', 'js/command.js?v=329a3fbbde', 'js/grav.js?v=c1bb5fe864', 'js/ending.js?v=036424c812', 'js/game.js?v=e082b39c53', 'manifest.webmanifest', 'logo.webp', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
const fresh = r => fetch(r, { cache: 'no-cache' });
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => fresh(f).then(r => { if (!r.ok) throw Error(f); return c.put(f, r); })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('armi-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), page = e.request.mode === 'navigate';
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const key = page ? './' : e.request, saved = () => caches.open(CACHE).then(c => c.match(key));
  const load = () => fresh(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(key, copy))); }
    return r;
  });
  // 내용 표시(?v=)가 붙은 파일은 바뀌지 않으므로 저장해 둔 것을 먼저 쓴다
  if (u.searchParams.has('v')) e.respondWith(saved().then(m => m || load()));
  else e.respondWith(load().catch(() => saved().then(m => m || Response.error())));
});
