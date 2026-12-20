/* =====================================================================
   Party 18+ — LE VOSTRE CARTE
   I giocatori scrivono carte proprie (obbligo, verità, più probabile,
   non ho mai, penitenza). Si salvano in S.custom e cardPool() le mescola
   nei mazzi a ogni livello di piccantezza.
   ===================================================================== */

let CT_SEL='obb';
const CUSTOM_PH={obb:'Es. Imita {A} appena sveglio',ver:'Es. Cosa pensi davvero di {A}?',prob:'Es. Chi è il più probabile a…',mai:'Es. Non ho mai…',pen:'Es. Bevi un sorso per ogni ex che hai'};
function cardsPage(keep){
  stopAll();CUR=null;INGAME=false;
  const L=S.custom;
  screen({keep,top:{title:'Le vostre carte'},body:`<div class="hero sm"><div class="logo">✍️</div><h1>Le vostre <span>carte</span></h1>
   <p class="sub">Sfide, domande e penitenze su misura. Finiscono nei mazzi insieme alle altre, a ogni livello.</p></div>
   <section class="card"><h3 class="cap">Che tipo di carta?</h3>
    <div class="ctype">${Object.entries(CUSTOM_T).map(([k,v])=>`<button class="${CT_SEL==k?'on':''}" onclick="CT_SEL='${k}';cardsPage(1)">${v.e} ${v.t}</button>`).join('')}</div>
    <form onsubmit="addCard(event)"><textarea id="cx" maxlength="140" rows="3" placeholder="${CUSTOM_PH[CT_SEL]}"></textarea>
     <p class="muted" style="margin:6px 0 12px;font-size:14px">Scrivi <b>{A}</b> per mettere nella carta un giocatore a caso, <b>{B}</b> per un secondo.</p>
     <button class="btn">Aggiungi la carta</button></form></section>
   ${L.length?`<section class="card"><h3 class="cap">Le carte che avete scritto (${L.length})</h3><ul class="clist">${L.map((c,i)=>`<li><span>${CUSTOM_T[c.t].e}</span><p>${esc(c.x)}</p><button aria-label="Elimina" onclick="rmCard(${i})">✕</button></li>`).join('')}</ul></section>`:''}`});
}
function addCard(e){
  e.preventDefault();const v=$('#cx').value.trim().replace(/\s+/g,' ').slice(0,140);
  if(v.length<4)return toast('Scrivi almeno qualche parola');
  if(S.custom.length>=200)return toast('Massimo 200 carte');
  S.custom.push({t:CT_SEL,x:v});save();DK={};cardsPage(1);toast('Carta aggiunta ✓');
}
function rmCard(i){S.custom.splice(i,1);save();DK={};cardsPage(1)}
