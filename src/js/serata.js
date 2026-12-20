/* =====================================================================
   Party 18+ — MODALITÀ SERATA e PREMI
   Flusso: serIntro → serStart → serNext (slot che estrae il gioco) → serGo
           → il gioco chiama serStep() alla fine di ogni turno; esauriti i
           turni (SER_GAMES.q) si passa da soli al gioco successivo.
   Fine: serPause → serEnd → awardsPage → shareImg (immagine da salvare).
   ===================================================================== */

let SER=null; // {n: numero tappa, k: gioco corrente, q: turni previsti, left: turni rimasti, u: unità}

function serIntro(){
  stopAll();CUR=null;INGAME=false;SER=null;
  const n=S.players.length,cont=!!S.night||Object.keys(S.st).length>0;
  screen({top:{title:'Modalità Serata'},body:`<div class="hero sm"><div class="logo">🎉</div><h1>Modalità <span>Serata</span></h1><p class="sub">Niente scelte: l'app decide il gioco, voi giocate.</p></div>
  <section class="card"><h3 class="cap">Come funziona</h3><ol class="how">
   <li><span class="n">🎰</span><p>L'app estrae un gioco a sorpresa e vi dice <b>quanti turni</b> dura.</p></li>
   <li><span class="n">🔁</span><p>Finiti i turni passa da sola al <b>gioco successivo</b>. Se un gioco non vi va, toccate «Cambia gioco».</p></li>
   <li><span class="n">🏆</span><p>Per smettere toccate <b>‹</b> in alto e poi «Fine serata»: arrivano i <b>premi</b>, da salvare come immagine.</p></li></ol></section>
  <section class="card"><p style="margin:0;font-size:16.5px">Livello <b>${SPICE[S.spice].e} ${SPICE[S.spice].t}</b> · <b>${n}</b> giocatori</p>
   <p class="muted" style="margin:6px 0 0">${n<3?'Con meno di 3 giocatori si alternano solo Obbligo o Verità e la Ruota.':'Si alternano tutti e 6 i giochi.'} Il livello si cambia dal menu.</p></section>`,
  foot:n<2?`<p class="warn">Servono almeno 2 giocatori.</p><button class="btn" onclick="home()">Aggiungi i giocatori</button>`:
   (cont?`<button class="btn big" onclick="serStart(false)">▶️ Continua la serata</button><button class="btn sec" onclick="serStart(true)">🆕 Nuova serata (azzera premi e sorsi)</button>`
        :`<button class="btn big" onclick="serStart(true)">🎉 Inizia la serata</button>`)});
}
function resetNight(){S.drinks={};S.st={};S.pts={};S.night={start:Date.now(),stages:0};save()}
function serStart(fresh){
  if(fresh)resetNight();else if(!S.night){S.night={start:Date.now(),stages:0};save()}
  ac();wake();SER={n:S.night.stages,k:null};serNext();
}
/* Estrae il gioco successivo (pesato, mai lo stesso due volte di fila) e lo presenta con un effetto slot */
function serNext(change){
  stopAll();closeSheets();INGAME=false;
  const n=S.players.length,pool=SER_GAMES.filter(g=>n>=GM[g.k].min&&g.k!==SER.k);
  let r=Math.random()*pool.reduce((a,g)=>a+g.w,0),g=pool[0];for(const x of pool){r-=x.w;if(r<=0){g=x;break}}
  if(!change){SER.n++;S.night.stages=SER.n;save()}
  Object.assign(SER,{k:g.k,q:g.q,left:g.q,u:g.u});CUR=g.k;
  const gm=GM[g.k];
  screen({nobar:1,top:{title:'🎉 Serata'},body:`<div class="center"><p class="kicker">Tappa ${SER.n}</p><div class="slot" id="slot">🎰</div>
   <div class="later" id="lt"><h1>${gm.t}</h1><p class="sub">Per <b>${g.q} ${g.u}</b>, poi si cambia gioco.</p></div></div>
   <div class="later" id="lr">${howTo(g.k)}</div>`,
   foot:`<button class="btn big" id="sgo" disabled onclick="serGo()">Via!</button><button class="btn sec" onclick="serNext(true)">🔀 Cambia gioco</button>`});
  const em=SER_GAMES.map(x=>GM[x.k].e),el=$('#slot');let t=0;
  const spin=()=>{el.textContent=em[t%em.length];beep(700+t*25,.03,.06);t++;
    if(t<14)TK=setTimeout(spin,55+t*12);
    else{el.textContent=gm.e;el.classList.add('land');$('#lt').classList.add('shown');$('#lr').classList.add('shown');$('#sgo').disabled=false;tune([523,659,784]);vib(30)}};
  spin();
}
function serGo(){INGAME=true;startG(SER.k)}
/* Chiamata dai giochi a fine turno: true se la tappa è finita e si è già passati al gioco successivo */
function serStep(){if(!SER)return false;SER.left--;if(SER.left<=0){toast('Tappa finita! Arriva un nuovo gioco');serNext();return true}return false}
function serBar(){const done=SER.q-SER.left;
  return `<div class="serbar"><span>🎉 Tappa ${SER.n}</span><span class="sdots">${Array.from({length:SER.q},(_,i)=>`<i class="${i<done?'on':''}"></i>`).join('')}</span><span>${SER.left<=1?'ultimo turno':'ancora '+SER.left}</span></div>`}
function serPause(){
  const d=sheet(`<h2>Pausa serata</h2><p class="muted center">Tappa ${SER.n} · ${GM[SER.k]?GM[SER.k].t:''}</p><button class="btn" id="s1">⏭️ Passa al prossimo gioco</button><button class="btn gold" id="s2">🏆 Fine serata: vedi i premi</button><button class="btn sec" id="s3">Continua a giocare</button>`);
  d.querySelector('#s1').onclick=()=>serNext();d.querySelector('#s2').onclick=serEnd;d.querySelector('#s3').onclick=()=>d.remove();
}
function serEnd(){stopAll();closeSheets();SER=null;INGAME=false;awardsPage(true)}

/* ---------- Premi ---------- */
function calcAwards(){
  return AWARDS.map(a=>{const o=a.k=='drinks'?S.drinks:(S.st[a.k]||{}),e=Object.entries(o).filter(([,v])=>v>0);
    if(!e.length)return null;const m=Math.max(...e.map(x=>x[1]));return Object.assign({},a,{who:e.filter(x=>x[1]==m).map(x=>x[0]),v:m})}).filter(Boolean);
}
function awardsPage(party){
  stopAll();closeSheets();SER=null;INGAME=false;CUR=null;
  const A=calcAwards(),N=S.night,mins=N?Math.max(1,Math.round((Date.now()-N.start)/60000)):0;
  screen({top:{title:'Premi della serata'},body:`<div class="hero sm"><div class="logo">🏆</div><h1>I <span>premi</span></h1>
   <p class="sub">${N&&N.stages?`${N.stages} ${N.stages==1?'tappa':'tappe'} · ${mins} minuti di peccati`:'Il riepilogo della serata'}</p></div>
   ${A.length?`<div class="awards">${A.map((a,i)=>`<div class="award" style="animation-delay:${(i*.08).toFixed(2)}s"><b>${a.e}</b><div><small>${a.t}</small><h3>${a.who.map(esc).join(' e ')}</h3><p>${a.d(a.v)}</p></div></div>`).join('')}</div>`
     :'<section class="card center"><p style="margin:0">Ancora nessun premio: giocate un po\' e tornate qui.</p></section>'}`,
   foot:`${A.length?'<button class="btn big gold" onclick="shareImg()">📸 Crea l\'immagine da condividere</button>':''}<button class="btn sec" onclick="newNight()">🆕 Nuova serata (azzera tutto)</button>`});
  if(party&&A.length){confetti();tune([523,659,784,1047,1319])}
}
function newNight(){
  const d=sheet(`<h2>Nuova serata?</h2><p class="muted center">Si azzerano premi, sorsi e classifica dell'Impostore. I giocatori e le vostre carte restano.</p><button class="btn" id="n1">Sì, azzera</button><button class="btn sec" id="n2">Annulla</button>`);
  d.querySelector('#n1').onclick=()=>{S.drinks={};S.st={};S.pts={};S.night=null;save();home();toast('Nuova serata: tutto azzerato')};
  d.querySelector('#n2').onclick=()=>d.remove();
}
/* Immagine 1080×1350 (formato post Instagram) con i premi, mostrata in un pannello: si salva tenendo premuto */
function rrect(x,X,Y,w,h,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath()}
function fitText(x,t,w){if(x.measureText(t).width<=w)return t;while(t.length>1&&x.measureText(t+'…').width>w)t=t.slice(0,-1);return t+'…'}
async function shareImg(){
  const A=calcAwards().slice(0,8);try{await document.fonts.ready}catch(e){}
  const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;
  const x=c.getContext&&c.getContext('2d');if(!x)return toast('Questo browser non riesce a creare l\'immagine');
  const F='Fredoka, system-ui, sans-serif';
  let g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#2a1458');g.addColorStop(.55,'#100c1f');g.addColorStop(1,'#5a1030');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.textAlign='center';x.textBaseline='alphabetic';
  x.font=`700 88px ${F}`;const tg=x.createLinearGradient(160,0,920,0);tg.addColorStop(0,'#ff3d68');tg.addColorStop(1,'#ffc933');x.fillStyle=tg;x.fillText('I premi della serata',W/2,150);
  x.font=`500 36px ${F}`;x.fillStyle='#aaa5cc';x.fillText('Party 18+ · '+new Date().toLocaleDateString('it-IT',{day:'numeric',month:'long',year:'numeric'}),W/2,212);
  const top=270,rh=Math.min(130,(H-top-110)/Math.max(A.length,1));
  A.forEach((a,i)=>{const y=top+i*rh,h=rh-16,cy=y+h/2;
    x.fillStyle='rgba(255,255,255,.08)';rrect(x,60,y,W-120,h,28);x.fill();
    x.textAlign='center';x.fillStyle='#ffffff';x.font=`${Math.round(h*.5)}px ${F}`;x.fillText(a.e,140,cy+h*.18);
    x.textAlign='left';x.fillStyle='#ffc933';x.font=`600 28px ${F}`;x.fillText(a.t.toUpperCase(),210,cy-14);
    x.textAlign='right';x.fillStyle='#aaa5cc';x.font=`500 28px ${F}`;x.fillText(a.d(a.v),W-95,cy-14);
    x.textAlign='left';x.fillStyle='#ffffff';x.font=`700 44px ${F}`;x.fillText(fitText(x,a.who.join(' e '),W-320),210,cy+34);
  });
  x.textAlign='center';x.fillStyle='#aaa5cc';x.font=`500 32px ${F}`;x.fillText('🔞 Party 18+ · un telefono, tanti peccati',W/2,H-55);
  const url=c.toDataURL('image/png');
  sheet(`<h2>La vostra serata</h2><img class="shareimg" src="${url}" alt="Premi della serata"><p class="muted center">Tieni premuto sull'immagine per salvarla o condividerla.<br>Da computer: tasto destro e «Salva immagine».</p><button class="btn" onclick="closeSheets()">Fatto</button>`);
}
