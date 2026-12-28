/* Party 18+ — service worker: app giocabile senza internet e sempre aggiornata.
   Con la rete mostra subito la versione nuova; senza rete (o se è lentissima) usa la copia salvata. */
const CACHE='party18-v36';
const FILES=['./','./index.html','./manifest.webmanifest','./apple-touch-icon.png','./icon-512.png'];
const fresca=u=>new Request(u,{cache:'reload'}); // salta la memoria del browser: mai salvare una copia vecchia
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(fresca))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  const old=(await caches.keys()).filter(k=>k!==CACHE);
  await Promise.all(old.map(k=>caches.delete(k)));await self.clients.claim();
  /* fino alla v23 l'app non sapeva ricaricarsi da sola: questa volta la ricarica il service worker */
  if(old.some(k=>/^party18-v(\d+)$/.test(k)&&+k.slice(9)<24))for(const c of await self.clients.matchAll({type:'window'}))c.navigate(c.url).catch(()=>{}); // senza await: aspettarla qui bloccherebbe l'attivazione
})())});
const salva=(q,r)=>{if(r&&r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(q,cp))}return r};
self.addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
  if(u.pathname.endsWith('/sw.js'))return; // il controllo di versione va sempre in rete
  if(q.mode==='navigate'){
    e.respondWith((async()=>{
      const hit=await caches.match('./index.html');
      const net=fetch(u.origin+u.pathname,{cache:'no-store'}).then(r=>{if(!r.ok)throw 0;return salva('./index.html',r)});
      if(!hit)return net;
      return Promise.race([net.catch(()=>hit),new Promise(k=>setTimeout(()=>k(hit),3500))]);
    })());return;
  }
  e.respondWith(caches.match(q,{ignoreSearch:true}).then(hit=>hit||fetch(q).then(r=>salva(q,r))));
});
