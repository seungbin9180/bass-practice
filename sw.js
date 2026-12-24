const C='bass-lesson-v11',CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-512-maskable.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
/* 같은 주소를 쓰는 다른 앱(기타 연습실)의 저장본은 건드리지 않고, 이 앱의 예전 저장본만 정리해요 */
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('bass-lesson-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const mine=r=>caches.open(C).then(c=>c.match(r));
const keep=(r,res)=>{if(res&&res.ok&&res.status===200){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp)).catch(()=>{})}return res};
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||r.headers.has('range'))return;const u=new URL(r.url);
 if(r.mode==='navigate'){e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put('./index.html',cp))}return res}).catch(()=>mine('./index.html')));return}
 if(u.origin===location.origin&&u.pathname.endsWith('/firebase-config.js')){const none=()=>new Response('',{headers:{'Content-Type':'text/javascript'}});e.respondWith(fetch(r).then(res=>res.ok?keep(r,res):none()).catch(()=>mine(r).then(m=>m||none())));return}
 if(u.origin===location.origin&&u.pathname.includes('/backing/')){e.respondWith(fetch(r).then(res=>keep(r,res)).catch(()=>mine(r)));return}
 if(u.origin===location.origin){e.respondWith(mine(r).then(m=>m||fetch(r).then(res=>keep(r,res))));return}
 if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith(caches.open(C).then(c=>c.match(r).then(m=>{const f=fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res}).catch(()=>m);return m||f})))}
});
