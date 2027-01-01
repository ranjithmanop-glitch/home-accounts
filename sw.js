// v23: always take the newest page from the internet; use the saved copy only when offline
const CACHE='home-accounts-v23';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k!==CACHE)await caches.delete(k);
  await self.clients.claim();
  for(const c of await self.clients.matchAll({type:'window'}))c.navigate(c.url).catch(()=>{});
})()));
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    try{const n=await fetch(r.url,{cache:'no-store'});if(n.ok)c.put(r,n.clone());return n}
    catch(x){return (await c.match(r))||Response.error()}
  })());
});
