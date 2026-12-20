/* =====================================================================
   Party 18+ — AVVIO
   Va caricato per ultimo: tutti gli altri script definiscono solo funzioni e dati.
   ===================================================================== */
S.ok?home():gate();
/* Uso offline: sul sito pubblicato salva l'app nella memoria del telefono (service worker) */
try{if('serviceWorker' in navigator&&location.protocol==='https:'&&location.hostname.endsWith('github.io'))navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}
