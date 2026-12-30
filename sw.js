// 여행브로셔 오프라인 도우미 (서비스 워커)
// - 인터넷이 될 때: 항상 새 파일을 먼저 받아 와요. 그래서 파일을 고쳐서 다시 올리면 바로 반영돼요.
// - 인터넷이 끊겼을 때: 마지막으로 받아 둔 파일을 보여 줘요. (일본에서 데이터가 끊겨도 열림)
// 파일 목록을 바꾸면 아래 VERSION 숫자만 올려 주세요.
const VERSION = 'v3';
const CACHE = 'travel-brochure-' + VERSION;
const SHELL = ['./', './index.html', './style.css', './pics.js', './data.js', './app.js', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];

// 설치할 때 기본 파일을 미리 저장
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

// 예전 버전 저장소 지우기
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('travel-brochure-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// 요청이 올 때: 새 파일 먼저 → 실패하면 저장해 둔 파일
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // 구글 지도 같은 바깥 링크는 건드리지 않음 (글꼴만 저장)
  const isFont = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (url.origin !== location.origin && !isFont) return;
  e.respondWith(
    // 우리 파일은 서버에 새것이 있는지 매번 확인 (예전 data.js와 새 app.js가 섞이는 것을 막음)
    fetch(req, isFont ? undefined : { cache: 'no-cache' })
      .then(res => {
        if (res.ok || res.type === 'opaque') {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then(hit => hit || caches.match('./index.html')))
  );
});
