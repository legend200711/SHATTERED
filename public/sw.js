const CACHE="shattered-shell-v102";
const ASSETS=[
  "./",
  "./index.html",
  "./login.html",
  "./styles.css",
  "./retro.css",
  "./tv.css",
  "./boombox.css",
  "./login.css",
  "./app.js",
  "./tv.js",
  "./boombox.js",
  "./programs.js",
  "./admin.js",
  "./chat.js",
  "./chat.css",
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
  if(url.pathname.startsWith("/api/")||url.pathname.includes("/programs/"))return;
  e.respondWith(
    caches.match(e.request,{ignoreSearch:e.request.mode==="navigate"}).then(hit=>
      hit||fetch(e.request).then(resp=>{
        if(resp.ok){const copy=resp.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));}
        return resp;
      }).catch(()=>caches.match("./index.html"))
    )
  );
});

// Phone alerts for the administrator. The message itself is empty; the wording lives here.
self.addEventListener("push",e=>e.waitUntil(self.registration.showNotification("New submission for your station",{
  body:"Someone sent in something for TV. Tap to watch it and decide.",
  icon:"./assets/icon.svg",tag:"submission",renotify:true
})));
self.addEventListener("notificationclick",e=>{
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(pages=>{
    const page=pages.find(p=>p.url.startsWith(self.registration.scope)&&!p.url.includes("login.html"));
    if(!page)return self.clients.openWindow("./index.html?page=admin");
    page.postMessage({open:"admin"});
    return page.focus();
  }));
});
