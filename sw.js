const C='kareema-sw-4';
const ASET=['manifest.json','icon-192.png','icon-512.png','icon-maskable.png'];
/* halaman hanya disimpan bila isinya utuh sampai </html> */
async function simpanHalaman(res){const t=await res.text();if(!res.ok||!t.trimEnd().endsWith('</html>'))throw new Error('tidak lengkap');
const c=await caches.open(C);await c.put('index.html',new Response(t,{headers:{'Content-Type':'text/html; charset=utf-8'}}))}
self.addEventListener('install',e=>e.waitUntil((async()=>{await simpanHalaman(await fetch('index.html',{cache:'reload'}));await(await caches.open(C)).addAll(ASET);await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('kareema-sw-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
const utama=r.mode==='navigate'&&(u.pathname.endsWith('/')||u.pathname.endsWith('/index.html'));
/* halaman utama: tampil dari simpanan dulu, pembaruan diunduh di belakang */
if(utama){const baru=fetch(r,{cache:'no-cache'}).then(async res=>{if(res.ok)await simpanHalaman(res.clone()).catch(()=>{});return res});e.waitUntil(baru.catch(()=>{}));e.respondWith(caches.match('index.html').then(c=>c||baru));return}
e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{if(res.ok){const s=res.clone();e.waitUntil((utama?simpanHalaman(s):caches.open(C).then(c=>c.put(r,s))).catch(()=>{}))}return res})
.catch(async()=>(utama&&await caches.match('index.html'))||(await caches.match(r,{ignoreSearch:true}))||Response.error()))});
