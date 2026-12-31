// 온라인이면 항상 최신 화면을 받고, 오프라인이면 저장해 둔 파일로 실행한다.
// CACHE와 FILES는 배포할 때 자동으로 채운다. 제비호, 악보넘김과 주소가 같으므로 저장 이름은 반드시 armi- 로 시작한다
const CACHE = 'armi-cb1365c455';
const FILES = ['./', 'js/math.js?v=aa5973adb4', 'js/gl.js?v=0bf678fddb', 'js/models.js?v=d2211dd23d', 'js/level.js?v=2de6bfa52b', 'js/factory.js?v=734132561c', 'js/audio.js?v=43666cda21', 'js/foes.js?v=158e6dbe16', 'js/factoryfoes.js?v=230a293107', 'js/trench.js?v=4a6e19eecf', 'js/mill.js?v=487837a7be', 'js/water.js?v=5f9dfdd62f', 'js/city.js?v=50cc6f430d', 'js/seafoes.js?v=629a912c07', 'js/rescue.js?v=2f49204647', 'js/lift.js?v=12f28e027c', 'js/webfoes.js?v=e175b397ce', 'js/loom.js?v=f8571c625b', 'js/post.js?v=88f6ca4227', 'js/postfoes.js?v=39fd92c4e4', 'js/command.js?v=88673613b2', 'js/block.js?v=3722a098bc', 'js/grav.js?v=458c8c4930', 'js/record.js?v=d1f81300c0', 'js/ending.js?v=b966be5748', 'js/again.js?v=e3edf99be7', 'js/game.js?v=b8c1cd8e9f', 'manifest.webmanifest', 'logo.webp', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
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
