/* =====================================================================
   Party 18+ — OBBLIGO O VERITÀ
   Flusso: odvStart → odvTurn (scelta) → odvCard (carta + eventuale Jolly)
           → odvNext / odvPass
   Le carte usano i nomi dei giocatori ({A}, {B}). Il 18% delle volte
   esce un Jolly che cambia le regole del turno.
   ===================================================================== */

const odvTop=()=>({title:'Obbligo o Verità',help:'odv'});
function odvStart(){G={names:S.players.slice(),i:0};odvTurn()}
function odvTurn(){
  G.swap=false;const n=G.names[G.i],nx=G.names[(G.i+1)%G.names.length],sk=(G.stk||{})[n]||0,fr=G.fire;G.fire=null;
  screen({top:odvTop(),body:`<div class="center">${av(n,'xl')}<p class="muted" style="margin:0">Tocca a</p><div class="name">${esc(n)}</div>${sk?`<span class="badge stk">🔥 ${sk} di fila senza passare</span>`:''}<p class="sub" style="margin-bottom:10px">Scegli cosa pescare</p></div>${fr?`<div class="say fire">🥂 <b>${esc(fr)}</b> ne ha fatte 3 di fila senza mai passare: <b>brindano tutti gli altri!</b></div>`:''}
   <div class="choice"><button class="ch-o" onclick="odvCard('o')"><b>🔥</b><span>Obbligo</span><small>Una sfida da fare subito</small></button><button class="ch-v" onclick="odvCard('v')"><b>💬</b><span>Verità</span><small>Una domanda a cui rispondere sinceramente</small></button></div>
   <button class="link" onclick="odvCard(Math.random()<.5?'o':'v')">🎲 Non so scegliere: decida il destino</button>
   <p class="center muted">Dopo tocca a <b>${esc(nx)}</b></p>`});
}
function odvCard(t,swp){
  if(swp)G.swap=true;
  const n=G.names[G.i],o=t=='o',j=(!swp&&Math.random()<.18)?pick(JOLLY):null;
  const tA=pickOthers([G.i])[0];  // bersaglio del Jolly, escluso poi dalle carte
  const cards=[];
  if(!j||j.card){const k=j&&j.card==2?2:1;for(let x=0;x<k;x++)cards.push(drawC(o?'obb':'ver'))}
  G.t=t;G.hasCard=cards.length>0;
  screen({top:odvTop(),body:`<div class="center"><p class="kicker">${esc(n)}</p><span class="badge ${o?'bad':''}">${o?'🔥 Obbligo':'💬 Verità'}</span></div>
   ${j?`<div class="jolly"><div class="je">${j.e}</div><b>Jolly: ${j.t}</b><p>${fillH(j.d,[G.i],tA)}</p></div>`:''}
   ${cards.map(c=>`<div class="tcard ${o?'bad':''}"><p>${fillH(c,j?[G.i,tA]:[G.i])}</p></div>`).join('')}
   ${cards.length?`<div class="say">${o?'<b>Fallo adesso.</b> Il gruppo decide se vale.':'<b>Rispondi sinceramente.</b> Se il gruppo pensa che menti, bevi.'}</div>`:''}
   ${G.swap||j?'':`<button class="link" onclick="odvCard('${t}',1)">🔄 Cambia carta (una volta per turno)</button>`}`,
   foot:`<button class="btn big" onclick="odvDone()">✅ Fatto, prossimo</button><button class="btn sec" onclick="odvPass()">🍺 Passo e bevo un sorso</button>`});
  if(j){vib([40,40,40]);tune([660,880,1320])}
}
function odvDone(){const n=G.names[G.i];if(G.hasCard){stat(G.t=='o'?'brave':'honest',n);G.stk=G.stk||{};G.stk[n]=(G.stk[n]||0)+1;if(G.stk[n]%3==0){G.fire=n;G.names.forEach(o=>o!=n&&drink(o));tune([523,659,784])}}odvNext()}
function odvPass(){const n=G.names[G.i];if(G.stk)G.stk[n]=0;drink(n);stat('ref',n);toast('🍺 '+n+' beve un sorso');odvNext()}
function odvNext(){G.i=(G.i+1)%G.names.length;if(serStep())return;odvTurn()}
