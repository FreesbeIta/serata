/* =====================================================================
   Party 18+ — MAZZI: IL PIÙ PROBABILE e NON HO MAI
   Flusso: deckStart(k) → deckCard → dsel (chi beve) → deckNext
   Sorprese: Duelli uno contro uno (solo Più probabile, 25% delle carte),
   e ogni 6 carte una carta evento (Carta doppia / Interrogatorio).
   ===================================================================== */

const DECK={
  prob:{act:'Contate <b>3, 2, 1</b> e puntate tutti il dito. Chi riceve più dita beve.'},
  mai:{act:'Chi <b>l\'ha fatto davvero</b> beve. Gli altri no.'}
};
function deckStart(k){G={k,names:S.players.slice(),r:0,c:0};deckCard()}
const dn=i=>`<div class="dn">${av(G.names[i])}<span>${esc(G.names[i])}</span></div>`;
function deckCard(){
  const d=DECK[G.k],rd=G.names[G.r%G.names.length];G.c++;G.sel=new Set();G.mult=1;
  const special=G.c%6==0;let head='',text,act=d.act;
  if(G.k=='prob'&&!special&&G.c>2&&Math.random()<.25){
    const [a,b]=shuf([...G.names.keys()]);G.mult=2;text=draw('duel',DUEL);
    head=`<div class="center"><span class="event">⚔️ Duello</span></div><div class="duel">${dn(a)}<span class="vs">VS</span>${dn(b)}</div>`;
    act=`Si vota <b>solo tra ${esc(G.names[a])} e ${esc(G.names[b])}</b>: contate 3, 2, 1 e indicate. Chi prende più dita beve due sorsi.`;
  }else{
    text=drawC(G.k);
    if(special){
      G.mult=G.k=='prob'?2:1;
      head=`<div class="center"><span class="event">${G.k=='prob'?'💥 Carta doppia':'🎤 Interrogatorio'}</span></div>`;
      act+=G.k=='prob'?' <b>Questa volta i sorsi sono due.</b>':' <b>Chi beve risponde a 3 domande del gruppo.</b>';
    }
  }
  screen({top:{title:GM[G.k].t,help:G.k},body:`<div class="tbar"><span class="pill">Carta ${G.c}</span><span class="pill ghost">📢 Legge ${esc(rd)}</span></div>
   ${head}<div class="tcard"><p>${esc(text)}</p></div>
   <div class="say">${act}</div>
   <h4 class="lab">Chi beve? <small>tocca i nomi per segnarlo (facoltativo)</small></h4>
   <div class="pick">${G.names.map((n,i)=>`<button id="d${i}" onclick="dsel(${i})">${esc(n)}</button>`).join('')}</div>`,
   foot:`<button class="btn big" onclick="deckNext()">Prossima carta →</button>`});
  if(head){vib([40,40,40]);tune([660,880])}
}
function dsel(i){G.sel.has(i)?G.sel.delete(i):G.sel.add(i);$('#d'+i).classList.toggle('on',G.sel.has(i))}
function deckNext(){
  G.sel.forEach(i=>{drink(G.names[i],G.mult);stat(G.k=='prob'?'sus':'lived',G.names[i])});G.r++;
  if(serStep())return;
  if(deckEmpty(G.k))toast('Mazzo finito: rimescolo le carte');else if(G.sel.size)toast('🍺 Sorsi segnati');
  deckCard();
}
