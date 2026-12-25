const CACHE = 'holdem-gto-v6';
const CORE = ['./', './index.html', './manifest.json', './icon.svg'];
const SOLVES = ["./solves/pf_dry_a.json","./solves/pf_paired_low.json","./solves/pf_wet_jt.json","./solves/pf_low_conn.json","./solves/pf_monotone.json","./solves/pf_broadway.json","./solves/pf_face_small.json","./solves/pf_face_big.json","./solves/pf_3bp_btn_a.json","./solves/pf_3bp_btn_low.json","./solves/pf_3bp_bb_oop.json","./solves/pf_3bp_face_cbet.json","./solves/pf_paired_high.json","./solves/pf_low_rainbow.json","./solves/pf_mid_twotone.json","./solves/pf_sb_oop_cbet.json","./solves/pf_turn_barrel.json","./solves/pf_turn_face.json"];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(CORE).then(() => c.addAll(SOLVES).catch(() => {})))
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (url.pathname.includes('/solves/')) {
    e.respondWith(
      caches.match(e.request).then(cached => {
        if (cached) return cached;
        return fetch(e.request).then(res => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then(c => c.put(e.request, copy));
          }
          return res;
        });
      })
    );
    return;
  }
  e.respondWith(
    fetch(e.request).then(res => {
      if (res.ok && e.request.method === 'GET') {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request))
  );
});
