const family='windsky-site-english-',version=family+'9.1.0';
const base=self.registration.scope,home=base+'?v=9.1';
const files=['manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','voices9.js'].map(path=>base+path);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version);
 await cache.addAll([home,...files].map(url=>new Request(url,{cache:'reload'})));
 await self.skipWaiting()
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(family)&&key!==version)await caches.delete(key);
 await self.clients.claim()
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const address=req.url.split('?')[0];
 const target=address===base||address===base+'index.html'?home:files.includes(address)?address:null;
 if(!target)return;
 const cached=caches.open(version).then(cache=>cache.match(target));
 if(target===base+'voices9.js'){event.respondWith(cached.then(hit=>hit||fetch(req)));return}
 const update=async()=>{const response=await fetch(new Request(target,{cache:'no-cache'}));
 if(response.ok&&!response.redirected&&(target!==home||response.headers.get('Content-Type')?.includes('text/html'))){
 const cache=await caches.open(version);await cache.put(target,response.clone())
 }return response};
 const refresh=update();
 event.waitUntil(refresh.then(()=>{},()=>{}));
 event.respondWith(cached.then(hit=>hit||refresh))
});
