const CACHE="shattered-shell-v15";
const ASSETS=[
  "./",
  "./index.html",
  "./login.html",
  "./styles.css",
  "./retro.css",
  "./tv.css",
  "./login.css",
  "./app.js",
  "./tv.js",
  "./admin.js",
  "./login.js",
  "./auth-guard.js",
  "./firestore-service.js",
  "./storage-service.js",
  "./firebase-config.js",
  "./worker-config.js",
  "./manifest.webmanifest",
  "./assets/icon.svg",
  "./assets/fonts/vt323.woff2"
];
self.addEventListener("install",e=>e.waitUntil(
  // "reload" skips the browser's own saved copies, which can be from the previous version
  caches.open(CACHE).then(c=>c.addAll(ASSETS.map(a=>new Request(a,{cache:"reload"})))).then(()=>self.skipWaiting())
));
self.addEventListener("activate",e=>e.waitUntil(
  caches.keys().then(async keys=>{
    const old=keys.filter(k=>k!==CACHE);
    await Promise.all(old.map(k=>caches.delete(k)));
    await self.clients.claim();
    // Versions before 15 can't refresh themselves, so refresh them from here
    if(old.some(k=>Number(k.split("-v")[1])<15)){
      const pages=await self.clients.matchAll({type:"window"});
      pages.forEach(p=>p.navigate(p.url).catch(()=>{}));
    }
  })
));
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  const url=new URL(e.request.url);
  // Don't intercept Firebase API calls — always go network
  if(url.hostname.endsWith(".googleapis.com")||url.hostname.endsWith(".firebaseio.com")||url.hostname.endsWith(".firebasestorage.app")){
    return;
  }
  if(url.origin!==location.origin)return;
  // Songs are streamed in byte ranges; a cached copy would break tuning in mid-song
  if(url.pathname.startsWith("/api/"))return;
  e.respondWith(
    caches.match(e.request,{ignoreSearch:e.request.mode==="navigate"}).then(hit=>
      hit||fetch(e.request).then(resp=>{
        if(resp.ok){const copy=resp.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));}
        return resp;
      }).catch(()=>caches.match("./index.html"))
    )
  );
});
