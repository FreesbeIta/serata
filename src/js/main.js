/* =====================================================================
   Party 18+ — AVVIO
   Va caricato per ultimo: tutti gli altri script definiscono solo funzioni e dati.
   ===================================================================== */
const APPV=31; // uguale al numero in sw.js
S.ok?home():gate();
/* ---------- Aggiornamento automatico ----------
   Aperta dalla schermata Home, l'app resta in memoria per giorni: a ogni ritorno in primo piano
   guarda se esiste una versione nuova e si ricarica da sola, ma mai durante una partita. */
let UPD=0,UPT=0;
function updBusy(){return INGAME||!!SER||!!document.querySelector('.sheet,#dc')||!document.querySelector('.sgrid,.dmw,.gate')||(document.activeElement&&document.activeElement.tagName=='INPUT'&&!!document.activeElement.value)}
function updGo(){if(!UPD||updBusy())return false;
  try{const k='p18_upd',o=JSON.parse(sessionStorage.getItem(k)||'{}');if(o.v===UPD&&Date.now()-o.t<120000)return false;sessionStorage.setItem(k,JSON.stringify({v:UPD,t:Date.now(),dun:!!document.querySelector('.dmw')}))}catch(e){return false}
  location.reload();return true}
function updCheck(force){if(!force&&Date.now()-UPT<20000)return Promise.resolve();UPT=Date.now();
  return fetch('sw.js?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.text():'').then(t=>{const m=/party18-v(\d+)/.exec(t);if(m&&+m[1]>APPV){UPD=+m[1];updGo()}else if(m)UPD=0}).catch(()=>{})}
function updManual(){toast('Controllo…');updCheck(1).then(()=>{if(!UPD)toast(navigator.onLine===false?'Sei senza rete':'Hai già l\'ultima versione')})}
try{if('serviceWorker' in navigator&&location.protocol==='https:'&&location.hostname.endsWith('github.io')){
  navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>{const f=()=>{if(document.visibilityState=='visible'){updCheck();r.update().catch(()=>{})}};
    document.addEventListener('visibilitychange',f);window.addEventListener('pageshow',f);window.addEventListener('online',f);f();setInterval(()=>{f();updGo()},60000)}).catch(()=>{});
  setInterval(updGo,3000);
  const o=JSON.parse(sessionStorage.getItem('p18_upd')||'{}');if(o.v==APPV&&!o.ok){o.ok=1;sessionStorage.setItem('p18_upd',JSON.stringify(o));if(o.dun&&S.ok)dunMenu();toast('Aggiornata alla versione '+APPV)}
}}catch(e){}
