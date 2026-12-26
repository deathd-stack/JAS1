const CACHE='jas-v56';
self.addEventListener('install', event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(['./index.html'])).then(()=>self.skipWaiting()));
});
self.addEventListener('activate', event=>{event.waitUntil(self.clients.claim());});
self.addEventListener('fetch', event=>{
  const request=event.request;
  if(request.method!=='GET'||new URL(request.url).origin!==self.location.origin)return;
  // Network-first navigation picks up new builds. Old caches and all IndexedDB/
  // localStorage are left untouched; cached app remains available offline.
  if(request.mode==='navigate'){
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE);
      try{
        const response=await fetch(request);
        if(response.ok)await cache.put('./index.html',response.clone());
        return response;
      }catch(_){return await cache.match('./index.html')||await caches.match('./index.html')||Response.error();}
    })());return;
  }
  event.respondWith(fetch(request).catch(async()=>await caches.match(request)||Response.error()));
});
