// Primero busca la versión nueva; sin internet (o si tarda) usa la guardada.
const C='paris-app',A='paris-audio',F=['./','index.html','datos.js','audio.js','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==A).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
if(u.pathname.endsWith('.mp3')){e.respondWith(caches.match(e.request.url).then(r=>r||fetch(e.request)));return}
e.respondWith((async()=>{const c=await caches.open(C),old=await c.match(e.request,{ignoreSearch:true});
const net=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok)c.put(e.request,r.clone());return r});
if(!old)return net;net.catch(()=>{});
return Promise.race([net.then(r=>r.ok?r:old).catch(()=>old),new Promise(r=>setTimeout(()=>r(old),2500))])})())});
