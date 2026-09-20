// v4: the model/wasm files are now vendored locally instead of fetched from
// jsdelivr/Google Cloud Storage, so they're same-origin and this cache
// actually covers them now (the fetch handler below only ever cached
// same-origin requests -- previously that excluded the model entirely).
// Precached here too so the very first load doesn't need a second visit
// before the offline copy exists.
const CACHE='trichyguard-v4';
const ASSETS=[
  './','./index.html','./manifest.json','./icons/icon-192.png','./icons/icon-512.png',
  './vendor/tasks-vision-0.10.14/vision_bundle.mjs',
  './vendor/tasks-vision-0.10.14/wasm/vision_wasm_internal.js',
  './vendor/tasks-vision-0.10.14/wasm/vision_wasm_internal.wasm',
  './vendor/tasks-vision-0.10.14/wasm/vision_wasm_nosimd_internal.js',
  './vendor/tasks-vision-0.10.14/wasm/vision_wasm_nosimd_internal.wasm',
  './vendor/models/hand_landmarker.task',
  './vendor/models/blaze_face_short_range.tflite',
];

self.addEventListener('install', e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)));
  self.skipWaiting();
});
self.addEventListener('activate', e=>{
  e.waitUntil(
    caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))
  );
  self.clients.claim();
});
self.addEventListener('fetch', e=>{
  if(new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request).then(res=>{
      const copy=res.clone();
      caches.open(CACHE).then(c=>c.put(e.request, copy));
      return res;
    }).catch(()=>caches.match(e.request))
  );
});
