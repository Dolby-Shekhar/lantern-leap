const C='lantern-v24',F=['./','index.html','css/style.css','js/setup.js','js/levels.js','js/menu.js','js/leaderboard.js','js/game.js','js/draw.js','js/boss.js','js/fx.js','js/main.js','js/ui.js','manifest.webmanifest','icon.svg','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))});
// Delete only this game's old caches: github.io sites of one user share an origin
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('lantern-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
// Network first, cache as the offline fallback
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||new URL(q.url).origin!==location.origin)return;
 e.respondWith(fetch(q).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(C).then(x=>x.put(q,c)))}return r})
  .catch(()=>caches.match(q,{ignoreSearch:true}).then(m=>m||(q.mode==='navigate'?caches.match('index.html'):Response.error()))))});
