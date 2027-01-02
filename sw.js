const C='kareema-sw-1';
const ASET=['./','index.html','manifest.json','icon-192.png','icon-512.png','icon-maskable.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(ASET)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('kareema-sw-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
/* jaringan dulu agar pembaruan langsung masuk; cache dipakai saat offline */
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{if(res.ok){const salin=res.clone();e.waitUntil(caches.open(C).then(c=>c.put(r,salin)))}return res})
.catch(async()=>(await caches.match(r,{ignoreSearch:true}))||(r.mode==='navigate'&&await caches.match('index.html'))||Response.error()))});
