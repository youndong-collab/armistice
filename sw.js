// 온라인이면 항상 최신 화면을 받고, 오프라인이면 저장해 둔 파일로 실행한다.
// CACHE와 FILES는 배포할 때 자동으로 채운다. 제비호, 악보넘김과 주소가 같으므로 저장 이름은 반드시 armi- 로 시작한다
const CACHE = 'armi-a7d4c30af4';
const FILES = ['./', 'js/math.js?v=aa5973adb4', 'js/gl.js?v=0bf678fddb', 'js/models.js?v=d2211dd23d', 'js/level.js?v=2de6bfa52b', 'js/factory.js?v=734132561c', 'js/audio.js?v=c34b376020', 'js/foes.js?v=d871a95aab', 'js/factoryfoes.js?v=2e3e2cd15d', 'js/trench.js?v=4a6e19eecf', 'js/mill.js?v=487837a7be', 'js/water.js?v=5f9dfdd62f', 'js/city.js?v=50cc6f430d', 'js/seafoes.js?v=629a912c07', 'js/rescue.js?v=97680eeb70', 'js/lift.js?v=12f28e027c', 'js/webfoes.js?v=e175b397ce', 'js/loom.js?v=6dc494fe6d', 'js/post.js?v=88f6ca4227', 'js/postfoes.js?v=edc411a0ec', 'js/command.js?v=329a3fbbde', 'js/block.js?v=3722a098bc', 'js/grav.js?v=458c8c4930', 'js/ending.js?v=fde3823abc', 'js/game.js?v=469095eca1', 'manifest.webmanifest', 'logo.webp', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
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
