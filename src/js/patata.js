/* =====================================================================
   Party 18+ — PATATA BOLLENTE
   Flusso: patStart → patReady → patRun (ticchettio + timer segreto)
           → patPass × n → patBoom → patReady / patRefuse
   Con le categorie attive, chi ha il telefono deve dire una parola a
   tema prima di passarlo.
   ===================================================================== */

const patTop=()=>({title:'Patata bollente',help:'pat'});
function patStart(){G={names:S.players.slice(),h:0};patReady()}
function patReady(){
  stopAll();INGAME=true;const n=G.names[G.h],nx=G.names[(G.h+1)%G.names.length];
  screen({top:patTop(),body:`<div class="center"><div class="logo">💣</div><h1>Pronti?</h1><p class="sub">Mettetevi in cerchio, nell'ordine dei nomi.</p></div>
   <section class="card"><ol class="how">
    <li><span class="n">1</span><p>Il telefono parte da <b>${esc(n)}</b>, poi va a ${esc(nx)}.</p></li>
    <li><span class="n">2</span><p>${S.patCat?'Di\' a voce una <b>parola della categoria</b>, tocca il pulsante giallo e passa il telefono.':'Tocca il <b>pulsante giallo</b> e passa subito il telefono.'}</p></li>
    <li><span class="n">3</span><p>Quando esplode, chi lo tiene <b>paga pegno</b>.</p></li></ol>
    ${sw('patCat','🗣️ Con categorie','patReady()')}</section>
   <p class="center muted">${S.sound?'🔊 Alzate il volume per sentire il ticchettio':'🔇 Suoni spenti: si gioca solo a vista'}</p>`,
   foot:`<button class="btn big" onclick="patRun()">🔥 Accendi la miccia</button>`});
}
function patRun(){
  ac();G.st=Date.now();G.last=0;G.passes=0;G.dir=1;G.skip=0;G.cat=S.patCat?draw('pcat',PAT_CAT):null;
  const n=G.names[G.h],nx=G.names[patNx()];
  screen({top:{title:'Patata bollente'},body:`<div class="center bombz${G.cat?' withcat':''}">
   ${G.cat?`<div class="cat-big"><small>Prima di passare, di' a voce</small><span id="pcat">${esc(G.cat)}</span></div>`:''}<div class="ptw" id="ptw"></div>
   <div class="bomb" id="bo">💣</div><p class="muted" style="margin:0">Ce l'ha</p><div class="name" id="ph">${esc(n)}</div></div>`,
   foot:`<button class="btn pass" onclick="patPass()">${G.cat?'Detto! ':''}Passa a<br><span id="pn2">${esc(nx)}</span> →</button>`});
  const tick=()=>{const el=(Date.now()-G.st)/1000,iv=Math.max(140,650-el*30);beep(Math.floor(el*4)%2?700:900,.04,.12);document.documentElement.style.setProperty('--sp',(iv/1000*.9)+'s');{const z=document.querySelector('.bombz');if(z)z.style.setProperty('--ht',Math.min(1,el/18).toFixed(2))}TK=setTimeout(tick,iv)};
  tick();TB=setTimeout(patBoom,10000+Math.random()*15000);
}
const patNx=()=>{const n=G.names.length;return ((G.h+(G.dir||1)*(G.skip?2:1))%n+n)%n};
function patPass(){
  const now=Date.now();if(now-G.last<300)return;G.last=now;G.passes++;
  G.h=patNx();G.skip=0;vib(20);beep(1400,.03,.1);
  /* colpi di scena: il giro si inverte, salta un giocatore o cambia la categoria */
  if(G.passes>=2&&G.names.length>2&&Math.random()<.15){const k=pick(G.cat?['inv','salta','cat']:['inv','salta']),w=$('#ptw');if(k=='inv')G.dir=-G.dir;if(k=='salta')G.skip=1;if(k=='cat'){G.cat=draw('pcat',PAT_CAT);$('#pcat').textContent=G.cat}
    w.textContent=k=='inv'?'🔄 Si inverte il giro!':k=='salta'?'⏭️ Il prossimo passaggio salta un giocatore!':'🎯 Cambio categoria!';w.classList.remove('on');void w.offsetWidth;w.classList.add('on');tune([880,660,990]);vib([30,30,30])}
  $('#ph').textContent=G.names[G.h];$('#pn2').textContent=G.names[patNx()];
  const b=$('#bo');b.classList.remove('hop');void b.offsetWidth;b.classList.add('hop');
}
function patBoom(){
  stopAll();vib([300,100,300]);boom();
  const n=G.names[G.h],p=drawC('pen');stat('boom',n);
  screen({top:patTop(),body:`<div class="center"><div class="logo xl">💥</div><h1><span>BOOM!</span></h1><p class="muted" style="margin:0">È esplosa in mano a</p><div class="name">${esc(n)}</div>
   <p class="muted">${G.passes} passaggi${G.cat?' · categoria: '+esc(G.cat):''}</p></div>
   <div class="tcard bad"><p>${fillH(p,[G.h])}</p></div><div class="say"><b>${esc(n)}</b>, esegui la penitenza. Se ti rifiuti bevi due sorsi.</div>`,
   foot:`<button class="btn big" onclick="patAfter()">✅ Fatto, avanti</button><button class="btn sec" onclick="patRefuse()">🍺 Rifiuto e bevo due sorsi</button>`});
  document.body.classList.add('flash');setTimeout(()=>document.body.classList.remove('flash'),500);
}
function patRefuse(){const n=G.names[G.h];drink(n,2);stat('ref',n);toast('🍺🍺 '+n+' beve due sorsi');patAfter()}
function patAfter(){if(serStep())return;patReady()}
