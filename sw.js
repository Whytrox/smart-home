const CACHE='smart-home-v1'
const files=['./','./index.html','./style.css','./plan.js','./main.js','./scene.js','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png']
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting())))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('smart-home-')&&key!==CACHE)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET'||!event.request.url.startsWith(self.registration.scope))return
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE)
  try {
   const response=await fetch(event.request)
   if(response.ok&&files.some(f=>new URL(f,self.registration.scope).href===event.request.url))await cache.put(event.request,response.clone())
   return response
  } catch {
   return await cache.match(event.request,{ignoreSearch:true})||await cache.match('./')
  }
 })())
})
