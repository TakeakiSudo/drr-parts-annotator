// Shell cache of the tooth-parts app (own scope, own cache; copied from mobile_app/public/sw.js). Pages: network first (so a new build is picked up when online), cache as fallback.
// Other files of this site (hashed JS/CSS, icons): cache first. The panoramas are not here: they are in IndexedDB.
const CACHE = 'drr-parts-shell-v2'   // only drr-parts-* caches are removed: the panorama app shares this origin

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', './manifest.webmanifest', './icon-180.png', './icon-192.png'])))
  self.skipWaiting()
})
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('drr-parts-') && k !== CACHE).map(k => caches.delete(k)))))
  self.clients.claim()
})
self.addEventListener('fetch', e => {
  const r = e.request
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(res => {
      const copy = res.clone()
      caches.open(CACHE).then(c => c.put('./', copy))
      return res
    }).catch(() => caches.match('./')))
    return
  }
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)) }
    return res
  })))
})
