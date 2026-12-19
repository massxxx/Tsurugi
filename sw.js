/* Tsurugi: il gioco funziona anche senza Internet */
const V='tsurugi-2a30cf1d7d', MEDIA='tsurugi-media', CORE=["./", "index.html", "pc.html", "mobile.html", "manifest.webmanifest", "lib/GLTFLoader.js", "lib/firebase-app-compat.js", "lib/firebase-auth-compat.js", "lib/firebase-database-compat.js", "lib/firebase-firestore-compat.js", "lib/fonts.css", "lib/saira-extra-condensed-latin-500-normal.woff2", "lib/saira-extra-condensed-latin-700-normal.woff2", "lib/saira-semi-condensed-latin-400-normal.woff2", "lib/saira-semi-condensed-latin-500-normal.woff2", "lib/saira-semi-condensed-latin-600-normal.woff2", "lib/saira-semi-condensed-latin-700-normal.woff2", "lib/three.min.js", "apple-touch-icon.png", "favicon-32.png", "icon-192.png", "icon-512.png", "icon-maskable-192.png", "icon-maskable-512.png"];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('tsurugi-')&&k!==V&&k!==MEDIA).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
const timeout=(p,ms)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(new Error('timeout')),ms))]);
self.addEventListener('fetch',e=>{ const r=e.request; if(r.method!=='GET') return; const u=new URL(r.url); if(u.origin!==location.origin) return;
  const page=r.mode==='navigate'||/\.html$|\/$|\.webmanifest$/.test(u.pathname);
  if(page){ e.respondWith(timeout(fetch(r),4000).then(res=>{ if(res.ok){ const cp=res.clone(); caches.open(V).then(c=>c.put(r,cp)); } return res; })
      .catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('index.html')))); return; }
  /* models (pers/, auto/) go in a cache that survives updates; everything else in this version's cache */
  const store=/\/(pers|auto)\//.test(u.pathname)?MEDIA:V;
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(m=>m||fetch(r).then(res=>{ if(res.ok){ const cp=res.clone(); caches.open(store).then(c=>c.put(r,cp)); } return res; }))); });
