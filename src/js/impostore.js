/* =====================================================================
   Party 18+ — L'IMPOSTORE
   Flusso: impSettings → impStart → (impPass → impReveal) × giocatori
           → impReady → impTalk/talkView → impVote → impCheck → impEnd
   Modalità: Classica (l'impostore sa di esserlo) e Infiltrato (riceve
   una parola gemella e non lo sa). Paranoia: 1 round su 5 senza impostore.
   ===================================================================== */

function maxImp(){return Math.max(1,Math.min(3,Math.floor((S.players.length-1)/3)))}
function stepRow(e,l,v,k,note){return `<div class="srow"><div><span>${e} ${l}</span>${note?`<small>${note}</small>`:''}</div><div class="stepper"><button onclick="stp('${k}',-1)" aria-label="Meno">−</button><b>${v}</b><button onclick="stp('${k}',1)" aria-label="Più">+</button></div></div>`}
function impSettings(){
  const mi=maxImp(),inf=S.mode=='inf';if(S.imp>mi)S.imp=mi;
  return `<section class="card"><h3 class="cap">Modalità</h3>
  <div class="seg"><button class="${inf?'':'on'}" onclick="setMode('classic')"><b>🕵️ Classica</b><small>L'impostore sa di esserlo e non vede la parola</small></button>
  <button class="${inf?'on':''}" onclick="setMode('inf')"><b>🎭 Infiltrato</b><small>Riceve una parola simile e non sa di essere l'impostore</small></button></div>
  ${sw('paranoia',"😱 Paranoia: in un round su cinque l'impostore non c'è")}</section>
  <section class="card"><h3 class="cap">Impostazioni</h3>
  ${stepRow('🎭','Impostori',S.imp,'imp',mi>1?'Massimo '+mi+' con '+S.players.length+' giocatori':'Con 7 o più giocatori puoi metterne 2')}
  ${stepRow('⏱️','Tempo per gli indizi',S.time+' min','time')}
  <h4 class="lab">Temi delle parole <small>(tocca per attivare)</small></h4>
  <div class="cats">${Object.keys(CATS).map((c,i)=>`<button class="cat ${S.cats.includes(c)?'on':''}" onclick="tCat(${i})"><b>${CATS[c].e}</b>${c}</button>`).join('')}</div>
  ${inf?'':`<h4 class="lab">Aiuti per l'impostore</h4>${sw('showCat','Vede il tema della parola')}${sw('showClue','Riceve un indizio vago')}`}</section>`;
}
function setMode(m){S.mode=m;save();openG('imp',1)}
function stp(k,d){if(k=='imp')S.imp=Math.max(1,Math.min(maxImp(),S.imp+d));else S.time=Math.max(1,Math.min(10,S.time+d));save();openG('imp',1)}
function tCat(i){const c=Object.keys(CATS)[i],j=S.cats.indexOf(c);if(j>=0){if(S.cats.length==1)return toast('Lascia attivo almeno un tema');S.cats.splice(j,1)}else S.cats.push(c);save();openG('imp',1)}
function phase(i){return `<div class="phase">${['Parola','Indizi','Voto','Verdetto'].map((p,k)=>`<span class="${k==i?'on':k<i?'done':''}">${k<i?'✓ ':''}${p}</span>`).join('')}</div>`}
const impTop=()=>({title:"L'Impostore",help:'imp'});

function impStart(){
  const names=S.players.slice(),n=names.length,cat=pick(S.cats),exp=Math.min(S.imp,maxImp());
  const ni=(S.paranoia&&Math.random()<.2)?0:exp;
  const word=draw('w_'+cat,Object.keys(CATS[cat].w)),[clue,twin]=CATS[cat].w[word];
  G={names,cat,word,clue,twin,inf:S.mode=='inf',ni,exp,imps:new Set(shuf([...Array(n).keys()]).slice(0,ni)),i:0};
  impPass();
}
function impPass(){
  const nm=G.names[G.i];
  screen({top:impTop(),body:`${phase(0)}<div class="center">
   <p class="kicker">Giocatore ${G.i+1} di ${G.names.length}</p>
   <div class="dots">${G.names.map((_,k)=>`<i class="${k<G.i?'done':k==G.i?'on':''}"></i>`).join('')}</div>
   <p class="muted" style="margin-top:24px">Passa il telefono a</p>${av(nm,'xl')}<div class="name">${esc(nm)}</div>
   <p class="muted">Gli altri non devono guardare lo schermo.</p></div>`,
   foot:`<button class="btn big" onclick="impReveal()">Sono ${esc(nm)}, fammi vedere</button>`});
}
function impReveal(){
  const nm=G.names[G.i],imp=G.imps.has(G.i),last=G.i==G.names.length-1;
  /* In Infiltrato la scheda dell'impostore è identica alle altre: cambia solo la parola */
  const wordFace=w=>`<div class="face secret"><p class="hint" style="margin:0">${G.inf?'La tua parola è':'La parola segreta è'}</p><div class="word">${esc(w)}</div><p class="hint">${CATS[G.cat].e} ${G.cat}</p><p class="note">${G.inf?'Qualcuno ha una parola diversa, forse proprio tu. Resta sul vago.':'Non dirla mai. Dai indizi vaghi: l\'impostore ti ascolta.'}</p></div>`;
  const impFace=`<div class="face secret bad"><div class="emoji">🤫</div><div class="imp">Sei l'impostore</div>
    ${S.showCat?`<p class="hint">Tema: ${CATS[G.cat].e} ${G.cat}</p>`:''}
    ${S.showClue?`<div class="clue"><small>Indizio</small>${esc(G.clue)}</div>`:''}
    <p class="note">Non conosci la parola. Ascolta gli altri e bluffa.${G.ni>1?' C\'è anche un altro impostore.':''}</p></div>`;
  const sec=imp?(G.inf?wordFace(G.twin):impFace):wordFace(G.word);
  screen({top:impTop(),body:`${phase(0)}<p class="center kicker">${esc(nm)}</p>
   <div class="hold" id="hb">${sec}<div class="face cover"><div class="fing">👆</div><b>Tieni premuto qui</b><span>La parola si vede solo finché tieni il dito sullo schermo</span></div></div>
   <p class="center muted" id="hm">Quando hai letto, togli il dito.</p>`,
   foot:`<button class="btn" id="nx" disabled onclick="impNext()">${last?'Ho visto ✓ Siamo tutti pronti':'Ho visto ✓ Passa al prossimo'}</button>`});
  const hb=$('#hb');let seen=false;
  const on=e=>{e.preventDefault();hb.classList.add('show');if(!seen)vib(25);seen=true};
  const off=()=>{hb.classList.remove('show');if(seen){$('#nx').disabled=false;$('#hm').textContent='Fatto. Ora tocca il pulsante qui sotto.'}};
  hb.addEventListener('pointerdown',on);['pointerup','pointercancel','pointerleave'].forEach(t=>hb.addEventListener(t,off));
  hb.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
  hb.addEventListener('contextmenu',e=>e.preventDefault());
}
function impNext(){G.i++;G.i>=G.names.length?impReady():impPass()}
function impReady(){
  screen({top:impTop(),body:`${phase(1)}<div class="center"><div class="logo">✅</div><h1>Tutti pronti</h1><p class="sub">Mettete il telefono al centro, dove tutti lo vedono.</p></div>
  <section class="card"><h3 class="cap">Cosa succede adesso</h3><ol class="how">
   <li><span class="n">1</span><p>L'app dice <b>chi parla</b>. Quella persona dice una parola o una frase sulla ${G.inf?'sua parola':'parola segreta'}.</p></li>
   <li><span class="n">2</span><p>Poi tocca <b>Avanti</b> e parla il prossimo.</p></li>
   <li><span class="n">3</span><p>Dopo 1 o 2 giri, o quando scade il tempo, <b>si vota</b>.</p></li></ol>
   ${G.inf?'<div class="ex"><b>Modalità Infiltrato</b><p>Uno di voi ha una parola simile ma diversa, e non lo sa. Ascoltate bene chi stona.</p></div>':''}
   ${S.paranoia?'<div class="ex"><b>Paranoia attiva</b><p>Forse questa volta l\'impostore non c\'è.</p></div>':''}</section>`,
  foot:`<button class="btn big" onclick="impTalk()">Via agli indizi (${S.time} min)</button>`});
}
function fmt(t){return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
function updT(){const e=$('#tm');if(e){e.textContent=fmt(G.t);e.classList.toggle('low',G.t<=30)}}
function impTalk(){
  const n=G.names.length,s=Math.floor(Math.random()*n);
  G.order=[...Array(n).keys()].map(k=>(s+k)%n);G.sp=0;G.round=1;G.t=S.time*60;G.run=true;
  talkView();
  TI=setInterval(()=>{if(!G.run)return;G.t--;updT();if(G.t<=10&&G.t>0)beep(1200,.05,.08);
    if(G.t<=0){clearInterval(TI);beep(440,.5,.18,'sawtooth');vib([200,100,200]);impVote(true)}},1000);
}
function talkView(){
  const L=G.order.length,cur=G.names[G.order[G.sp]],nx=G.names[G.order[(G.sp+1)%L]];
  screen({top:impTop(),body:`${phase(1)}
   <div class="tbar"><span class="pill">Giro ${G.round}</span><button class="timer-chip" onclick="tgl()" aria-label="Pausa"><span id="tm">${fmt(G.t)}</span><em id="te">${G.run?'⏸':'▶'}</em></button></div>
   <div class="center">${av(cur,'xl')}<p class="muted" style="margin:0">Tocca a</p><div class="name">${esc(cur)}</div></div>
   <div class="say">${G.inf?'Di\' <b>una parola o una frase</b> legata alla tua parola. Ascolta: qualcuno ne ha una diversa.':'Di\' <b>una parola o una frase</b> legata alla parola segreta. Non dirla!'}</div>
   <p class="center muted">Dopo parla <b>${esc(nx)}</b></p>
   <div class="order">${G.order.map((k,j)=>`<span class="${j==G.sp?'on':j<G.sp?'done':''}">${esc(G.names[k])}</span>`).join('')}</div>`,
   foot:`<button class="btn big" onclick="talkNext()">Fatto, avanti →</button><button class="btn ${G.round>=2?'gold':'sec'}" onclick="impVote()">🗳️ Andiamo al voto</button>`});
  updT();
}
function talkNext(){G.sp++;if(G.sp>=G.order.length){G.sp=0;G.round++;toast(G.round==2?'Primo giro finito: fatene un altro o votate':'Giro finito: è ora di votare')}talkView()}
function tgl(){G.run=!G.run;const e=$('#te');if(e)e.textContent=G.run?'⏸':'▶';toast(G.run?'Timer ripartito':'Timer in pausa')}

/* Il voto usa G.exp (il numero di impostori impostato), così la Paranoia non si tradisce */
function impVote(to){
  clearInterval(TI);G.sel=new Set();G.none=false;const k=G.exp,m=k>1;
  screen({top:impTop(),body:`${phase(2)}<div class="center"><div class="logo">${to?'⏰':'🗳️'}</div><h1>${to?'Tempo scaduto!':'Chi è l\'impostore?'}</h1>
   <p class="sub">Contate <b>3, 2, 1</b> e indicate tutti insieme ${m?'i '+k+' sospettati':'il sospettato'}. Poi toccate ${m?'i nomi più votati':'il nome più votato'}.</p></div>
   <div class="vote">${G.names.map((n,i)=>`<button id="v${i}" onclick="vsel(${i})">${av(n,'sm')}<span>${esc(n)}</span></button>`).join('')}</div>
   ${S.paranoia?'<button class="nobody" id="vnone" onclick="vnone()">🙅 Secondo noi non c\'è nessun impostore</button>':''}`,
   foot:`<button class="btn big" id="vok" disabled onclick="impCheck()">Scegli ${m?k+' nomi':'un nome'}</button>`});
}
function vsel(i){
  const k=G.exp;
  if(G.none){G.none=false;$('#vnone').classList.remove('on')}
  if(k==1&&!G.sel.has(i)){G.sel.clear();document.querySelectorAll('.vote button').forEach(b=>b.classList.remove('on'))}
  if(G.sel.has(i))G.sel.delete(i);else{if(G.sel.size>=k)return toast('Hai già scelto '+k+' nomi: togline uno');G.sel.add(i)}
  $('#v'+i).classList.toggle('on',G.sel.has(i));updVok();
}
function vnone(){G.none=!G.none;G.sel.clear();document.querySelectorAll('.vote button').forEach(b=>b.classList.remove('on'));$('#vnone').classList.toggle('on',G.none);updVok()}
function updVok(){const b=$('#vok'),k=G.exp,ok=G.none||G.sel.size==k;b.disabled=!ok;
  b.textContent=G.none?'Confermo: nessun impostore':ok?(k==1?'Confermo: è '+G.names[[...G.sel][0]]:'Confermo questi '+k+' nomi'):'Scegli '+(k>1?k+' nomi':'un nome')}
/* Rullo di tamburi prima del verdetto: si salta con un tocco */
function impCheck(){const go=()=>{clearTimeout(TB);clearTimeout(TK);impCheck0()};G.go=go;let i=0;const tk=()=>{beep(180+i*14,.05,.12,'square');vib(12);i++;TK=setTimeout(tk,Math.max(60,190-i*9))};
  screen({top:impTop(),body:`${phase(3)}<button class="idrum" onclick="G.go()"><b>🥁</b><span>E il verdetto è…</span><i></i></button>`});tk();TB=setTimeout(go,1900)}
function impCheck0(){
  const sel=[...G.sel];
  if(G.ni==0)return impEnd(G.none?'none-ok':'none-bad',sel);
  if(G.none)return impEnd('imp',[],false,true);
  if(!sel.every(i=>G.imps.has(i)))return impEnd('imp',sel);
  const nm=[...G.imps].map(i=>esc(G.names[i])).join(' e '),m=G.ni>1;
  screen({top:impTop(),body:`${phase(3)}<div class="center"><div class="logo">🎯</div><h1>Preso!</h1><p class="sub">${nm} ${m?'erano gli impostori':'era l\'impostore'}.${G.inf?(m?' Non lo sapevano nemmeno loro.':' Non lo sapeva nemmeno lui.'):''}</p></div>
   <section class="card center"><h3 class="cap">Ultima possibilità</h3><p class="big-p">${nm}, ${m?'dite':"di'"} ad alta voce quale ${m?'pensate':'pensi'} che sia la parola degli altri.</p><p class="muted">Gli altri giudicano se è giusta.</p></section>`,
   foot:`<button class="btn big" onclick="impEnd('group')">❌ Sbagliata: vince il gruppo</button><button class="btn sec" onclick="impEnd('imp',null,true)">😈 Indovinata: vince ${m?'chi bluffava':'l\'impostore'}</button>`});
}
function impEnd(w,sel,guessed,votedNone){
  INGAME=false;
  const iN=[...G.imps].map(i=>G.names[i]),inn=G.names.filter((_,i)=>!G.imps.has(i)),m=iN.length>1,gain={};let pay=[];
  const acc=(sel||[]).filter(i=>!G.imps.has(i)).map(i=>esc(G.names[i]));
  let title,why,good;
  if(w=='group'){good=true;title='Vince il gruppo!';why=m?'Scoperti e non hanno indovinato la parola.':'Scoperto e non ha indovinato la parola.';inn.forEach(n=>gain[n]=1);pay=iN.map(n=>[n,2])}
  else if(w=='imp'){good=false;title=m?'Vincono gli impostori!':'Vince l\'impostore!';
    why=guessed?'Scoperto, ma ha indovinato la parola!':votedNone?'Avete detto che non c\'era nessun impostore… e invece c\'era.':`Avete votato ${acc.join(' e ')}: ${acc.length>1?'erano innocenti':'era innocente'}.`;
    iN.forEach(n=>gain[n]=3);pay=inn.map(n=>[n,1])}
  else if(w=='none-ok'){good=true;title='Nessun impostore!';why='Questa volta l\'impostore non esisteva e non vi siete fatti fregare dalla paranoia.';G.names.forEach(n=>gain[n]=1)}
  else{good=false;title='Paranoia! 😱';why=`Non c'era nessun impostore e avete accusato ${acc.join(' e ')}. Bevono tutti.`;pay=G.names.map(n=>[n,1])}
  for(const n in gain)S.pts[n]=(S.pts[n]||0)+gain[n];
  if(w=='imp')iN.forEach(n=>stat('liar',n));if(w=='group')iN.forEach(n=>stat('caught',n));pay.forEach(([n,x])=>drink(n,x));save();
  tune(good?[523,659,784,1047]:[392,311,262,196]);if(good)confetti();
  screen({top:{title:"L'Impostore"},body:`${phase(3)}<div class="center"><div class="logo">${good?'🎉':'😈'}</div>
   <h1 class="${good?'win':'lose'}">${title}</h1><p class="sub">${why}</p></div>
   <section class="card center"><p class="cap">${G.inf?'La parola del gruppo era':'La parola era'}</p><div class="word">${esc(G.word)}</div>
    ${G.inf&&G.ni?`<p class="muted">${m?'Gli infiltrati avevano':'L\'infiltrato aveva'}: <b>${esc(G.twin)}</b></p>`:''}
    <p class="cap" style="margin-top:16px">${G.ni?(m?'Impostori':'Impostore'):'Impostore'}</p><div>${G.ni?iN.map(n=>`<span class="chip bad">${esc(n)}</span>`).join(''):'<span class="chip">Nessuno 👻</span>'}</div></section>
   ${pay.length?`<section class="card"><h3 class="cap">🍺 Chi paga da bere</h3><p style="margin:0;font-size:17px">${pay.map(([n,x])=>`${esc(n)} ${x>1?'(×'+x+')':''}`).join(' · ')}</p></section>`:''}
   <section class="card"><h3 class="cap">🏆 Classifica</h3>${board(S.pts,'pt',gain)}</section>`,
   foot:SER?`<button class="btn big" onclick="serNext()">Prossima tappa →</button><button class="btn sec" onclick="INGAME=true;impStart()">Un'altra partita di Impostore</button>`
     :`<button class="btn big" onclick="INGAME=true;impStart()">Nuova partita</button><button class="btn sec" onclick="openG('imp')">Cambia impostazioni</button>`});
}
