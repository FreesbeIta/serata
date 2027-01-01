/* =====================================================================
   Party 18+ — MAZZI: IL PIÙ PROBABILE e NON HO MAI
   Flusso: deckStart(k) → deckCard → dsel (chi beve) → deckNext
   Sorprese: Duelli uno contro uno (solo Più probabile, 25% delle carte),
   e ogni 6 carte una carta evento (Carta doppia / Interrogatorio).
   Voto segreto (solo Più probabile, S.secret): voteStart → voteTurn → voteAsk
   → votePick → voteReveal. Il telefono passa di mano e alla fine si scopre
   chi ha preso più voti; chi ha votato chi si vede solo se lo si chiede.
   ===================================================================== */

const DECK={
  prob:{act:'Contate <b>3, 2, 1</b> e puntate tutti il dito. Chi riceve più dita beve.'},
  mai:{act:'Chi <b>l\'ha fatto davvero</b> beve. Gli altri no.'}
};
function deckStart(k){if(S.secret==null)S.secret=true;G={k,names:S.players.slice(),r:0,c:0};deckCard()}
const dn=i=>`<div class="dn">${av(G.names[i])}<span>${esc(G.names[i])}</span></div>`;
function deckCard(){
  const d=DECK[G.k],rd=G.names[G.r%G.names.length];G.c++;G.sel=new Set();G.mult=1;
  const special=G.c%6==0;let head='',text,act=d.act,cand=[...G.names.keys()],duel=false;
  if(G.k=='prob'&&!special&&G.c>2&&Math.random()<.25){
    const [a,b]=shuf([...G.names.keys()]);G.mult=2;text=draw('duel',DUEL);cand=[a,b];duel=true;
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
  G.q={text,head,act,cand,duel};deckShow();
  if(head){vib([40,40,40]);tune([660,880])}
}
function deckShow(){
  const q=G.q,rd=G.names[G.r%G.names.length],sec=G.k=='prob'&&S.secret;
  screen({top:{title:GM[G.k].t,help:G.k},body:`<div class="tbar"><span class="pill">Carta ${G.c}</span><span class="pill ghost">📢 Legge ${esc(rd)}</span></div>
   ${q.head}<div class="tcard"><p>${esc(q.text)}</p></div>
   ${sec?`<div class="say">🤫 <b>Voto segreto.</b> Il telefono fa il giro: ognuno vota di nascosto${q.duel?' tra i due sfidanti':''}. Chi prende più voti beve${G.mult>1?' <b>due sorsi</b>':''}.</div>`
     :`<div class="say">${q.act}</div><h4 class="lab">Chi beve? <small>tocca i nomi per segnarlo (facoltativo)</small></h4>
   <div class="pick">${G.names.map((n,i)=>`<button id="d${i}" onclick="dsel(${i})">${esc(n)}</button>`).join('')}</div>`}
   ${G.k=='prob'?sw('secret','🤫 Voto segreto sul telefono','deckShow()'):''}`,
   foot:sec?`<button class="btn big" onclick="voteStart()">🤫 Votate in segreto</button><button class="btn sec" onclick="deckNext()">Salta questa carta</button>`:`<button class="btn big" onclick="deckNext()">Prossima carta →</button>`});
}
/* ---------- Voto segreto ---------- */
function voteStart(){G.v={k:0,votes:[]};voteTurn()}
const voteWho=()=>(G.r+G.v.k)%G.names.length;
function voteTurn(){const n=G.names[voteWho()],tot=G.names.length;
  screen({top:{title:GM[G.k].t},body:`<div class="tbar"><span class="pill">Voto ${G.v.k+1} di ${tot}</span><span class="pill ghost">🤫 Segreto</span></div>
   <div class="center" style="padding-top:5vh">${av(n,'xl')}<p class="muted" style="margin:0">Passa il telefono a</p><div class="name">${esc(n)}</div><p class="sub">Gli altri non guardano.</p></div>`,
   foot:`<button class="btn big" onclick="voteAsk()">Sono ${esc(n)}: voto</button>`});vib(15)}
function voteAsk(){const q=G.q,n=G.names[voteWho()];
  screen({top:{title:GM[G.k].t},body:`<div class="center"><p class="kicker">${esc(n)}, secondo te</p></div><div class="tcard vq"><p>${esc(q.text)}</p></div>
   <div class="vcand${q.cand.length<=2?' two':''}">${q.cand.map(i=>`<button onclick="votePick(${i})">${av(G.names[i])}<span>${esc(G.names[i])}</span></button>`).join('')}</div>
   <p class="center muted">Puoi votare anche te stesso.</p>`})}
function votePick(i){const V=G.v;if(V.lock)return;V.lock=1;V.votes.push([voteWho(),i]);beep(880,.04,.1,'triangle');vib(15);V.k++;
  setTimeout(()=>{if(G.v!==V)return;V.lock=0;V.k>=G.names.length?voteDrum():voteTurn()},180)}
function voteDrum(){const go=()=>{clearTimeout(TB);clearTimeout(TK);voteReveal()};G.go=go;let i=0;const tk=()=>{beep(180+i*14,.05,.12,'square');vib(12);i++;TK=setTimeout(tk,Math.max(60,190-i*9))};
  screen({top:{title:GM[G.k].t},body:`<button class="idrum" onclick="G.go()"><b>🥁</b><span>Rimettete il telefono al centro…</span><i></i></button>`});tk();TB=setTimeout(go,1900)}
function voteReveal(){const q=G.q,V=G.v,cnt={};q.cand.forEach(i=>cnt[i]=0);V.votes.forEach(([,t])=>cnt[t]++);
  const mx=Math.max(...Object.values(cnt)),win=q.cand.filter(i=>cnt[i]==mx),tot=V.votes.length,self=V.votes.filter(([a,b])=>a==b).length,ord=q.cand.slice().sort((a,b)=>cnt[b]-cnt[a]);
  if(!V.done){V.done=1;win.forEach(i=>{drink(G.names[i],G.mult);stat('sus',G.names[i])});save()}
  const nm=win.map(i=>esc(G.names[i])),note=mx==tot&&tot>2?'🗳️ Plebiscito: tutti d\'accordo!':win.length>1?'🤝 Pareggio: bevono tutti i pareggiati.':mx==1&&tot>2?'🌪️ Nessuno è d\'accordo con nessuno.':'';
  screen({top:{title:GM[G.k].t},body:`<div class="center"><p class="kicker">${esc(q.text)}</p><div class="logo">${win.length>1?'🤝':'👆'}</div><h1>${nm.join(' e ')}</h1><p class="sub">🍺 ${win.length>1?'bevono':'beve'} ${G.mult>1?'due sorsi':'un sorso'}${win.length>1?' a testa':''}</p></div>
   <section class="card vres">${ord.map((i,k)=>`<div class="vr${cnt[i]==mx?' top':''}"><span>${esc(G.names[i])}</span><div><i style="width:${tot?cnt[i]/tot*100:0}%;animation-delay:${k*.08}s"></i></div><b>${cnt[i]}</b></div>`).join('')}</section>
   ${note?`<div class="say">${note}</div>`:''}${self?`<p class="center muted">🪞 ${self==1?'Qualcuno si è votato':self+' si sono votati'} da sol${self==1?'o':'i'}.</p>`:''}
   <div id="vwho">${V.show?`<section class="card"><h3 class="cap">Chi ha votato chi</h3>${V.votes.map(([a,b])=>`<p class="vw"><b>${esc(G.names[a])}</b> → ${esc(G.names[b])}</p>`).join('')}</section>`:`<button class="link" onclick="G.v.show=1;voteReveal()">👀 Svela chi ha votato chi</button>`}</div>`,
   foot:`<button class="btn big" onclick="deckNext()">Prossima carta →</button>`});
  if(!V.show){tune([523,659,784,1047]);if(mx==tot&&tot>2)confetti()}}
function dsel(i){G.sel.has(i)?G.sel.delete(i):G.sel.add(i);$('#d'+i).classList.toggle('on',G.sel.has(i))}
function deckNext(){
  G.sel.forEach(i=>{drink(G.names[i],G.mult);stat(G.k=='prob'?'sus':'lived',G.names[i])});G.r++;
  if(serStep())return;
  if(deckEmpty(G.k))toast('Mazzo finito: rimescolo le carte');else if(G.sel.size)toast('🍺 Sorsi segnati');
  deckCard();
}
