// Opens from the phone first, then refreshes the saved copy in the background.
const C='emergency-1',A=['./','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(A)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('emergency-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||!q.url.startsWith(self.registration.scope))return;
const key=q.mode==='navigate'?'./':q;
const net=fetch(q).then(async r=>{if(r.ok)await(await caches.open(C)).put(key,r.clone());return r});
e.waitUntil(net.catch(()=>{}));e.respondWith(caches.open(C).then(c=>c.match(key)).then(m=>m||net))});
