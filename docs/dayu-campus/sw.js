self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 if(new URL(self.registration.scope).pathname!=='/dayu-campus/')return
 await self.clients.claim()
 await self.registration.unregister()
})()))
