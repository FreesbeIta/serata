/* =====================================================================
   Party 18+ — NUCLEO
   Stato e salvataggio, utilità, audio e vibrazione, componenti UI
   (schermate, pannelli, avvisi, classifiche), menu e pagina di ogni gioco.
   ===================================================================== */

const app=document.getElementById('app');
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pick=a=>a[Math.floor(Math.random()*a.length)];
function shuf(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

/* ---------- Stato persistente (localStorage, chiave p18_S) ---------- */
const store={
  get(k,d){try{const v=localStorage.getItem('p18_'+k);return v?JSON.parse(v):d}catch(e){return d}},
  set(k,v){try{localStorage.setItem('p18_'+k,JSON.stringify(v))}catch(e){}}
};
let S=Object.assign({
  players:[],        // nomi dei giocatori, condivisi da tutti i giochi
  imp:1,time:4,      // Impostore: numero di impostori, minuti di discussione
  cats:Object.keys(CATS),showCat:true,showClue:true,
  mode:'classic',    // 'classic' | 'inf' (Infiltrato)
  paranoia:false,    // a volte nessun impostore
  patCat:true,       // Patata bollente con categorie
  luImp:true,luMatto:true,luReveal:true,luTime:3,luExtra:true,luVoce:true, // Lupus in Tabula
  spice:2,           // livello di piccantezza: 1 Soft, 2 Hot, 3 Estremo
  custom:[],         // carte scritte dai giocatori: [{t:'obb'|'ver'|'prob'|'mai'|'pen', x:'testo'}]
  sound:true,ok:false,
  pts:{},drinks:{},  // classifica punti Impostore e conteggio sorsi
  best:{},           // record dei giochi da solo: {gioco: valore}
  st:{},             // statistiche per i premi di fine serata: {chiave:{nome:valore}}
  night:null         // dati della serata in corso: {start, stages}
},store.get('S',{}));
S.cats=(S.cats||[]).filter(c=>CATS[c]);if(!S.cats.length)S.cats=Object.keys(CATS);
if(!SPICE[S.spice])S.spice=2;
function save(){store.set('S',S)}
function stat(k,n,x){(S.st[k]=S.st[k]||{})[n]=(S.st[k][n]||0)+(x||1);save()}

/* ---------- Stato della partita in corso ---------- */
let G=null,        // dati del round corrente (diversi per ogni gioco)
    CUR=null,      // gioco aperto
    INGAME=false,  // true se c'è un round in corso (il tasto indietro chiede conferma)
    TI=null,TB=null,TK=null, // timer: intervallo, timeout, ticchettio
    DK={};         // mazzi mescolati: le carte non si ripetono finché il mazzo non finisce
function draw(k,arr){if(!DK[k]||!DK[k].length)DK[k]=shuf(arr);return DK[k].pop()}
/* Pesca da un mazzo di carte (obb, ver, prob, mai, pen) secondo il livello scelto, più le carte scritte dai giocatori */
const CT={obb:OBB,ver:VER,prob:PROB,mai:MAI,pen:PEN},DKK={};
function cardPool(k){return SPICE[S.spice].lv.flatMap(l=>CT[k][l]).concat(S.custom.filter(c=>c.t==k).map(c=>c.x))}
function drawC(k){const key=k+'_'+S.spice;DKK[k]=key;return draw(key,cardPool(k))}
function deckEmpty(k){const key=DKK[k];return !DK[key]||!DK[key].length}
let RAF=0; // animazione canvas dei giochi da solo
function stopAll(){clearInterval(TI);clearTimeout(TB);clearTimeout(TK);cancelAnimationFrame(RAF);window.onkeydown=null}

/* ---------- Nomi nelle carte: {A} e {B} ---------- */
function pickOthers(ex){
  let c=G.names.map((_,i)=>i).filter(i=>!ex.includes(i));
  if(!c.length)c=G.names.map((_,i)=>i).filter(i=>i!==ex[0]);
  if(!c.length)c=[0];
  return shuf(c);
}
function fillH(t,ex,fixA){
  ex=[].concat(ex==null?[]:ex);const o=pickOthers(ex);
  const a=fixA!=null?fixA:o[0],b=o.find(i=>i!==a),B=b!=null?b:a;
  const nm=i=>`<b class="nm">${esc(G.names[i])}</b>`;
  return esc(t).replace(/\{A\}/g,nm(a)).replace(/\{B\}/g,nm(B));
}

/* ---------- Vibrazione, schermo acceso, audio sintetizzato ---------- */
function vib(p){try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}}
function wake(){try{navigator.wakeLock&&navigator.wakeLock.request('screen').catch(()=>{})}catch(e){}}
let AC=null;
function ac(){if(!S.sound)return null;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC}catch(e){return null}}
function beep(f,d,v,type){const a=ac();if(!a)return;try{const o=a.createOscillator(),g=a.createGain(),t=a.currentTime;o.type=type||'square';o.frequency.value=f;g.gain.setValueAtTime(v||.12,t);g.gain.exponentialRampToValueAtTime(.0001,t+(d||.06));o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+(d||.06)+.02)}catch(e){}}
function tune(fs){fs.forEach((f,i)=>setTimeout(()=>beep(f,.16,.12,'triangle'),i*130))}
function boom(){const a=ac();if(!a)return;try{const len=a.sampleRate*.9,b=a.createBuffer(1,len,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2);const s=a.createBufferSource(),g=a.createGain(),f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=800;g.gain.value=1;s.buffer=b;s.connect(f);f.connect(g);g.connect(a.destination);s.start()}catch(e){}}

/* ---------- Coriandoli per le vittorie ---------- */
function confetti(){
  try{
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const c=document.createElement('canvas'),x=c.getContext&&c.getContext('2d');if(!x)return;
    const d=window.devicePixelRatio||1,W=innerWidth,H=innerHeight;c.className='confetti';c.width=W*d;c.height=H*d;document.body.appendChild(c);x.scale(d,d);
    const cols=['#ff3d68','#ffc933','#4ff0a8','#7b4dff','#ff7a45'];
    const P=Array.from({length:140},()=>({x:W/2,y:H*.35,vx:(Math.random()-.5)*13,vy:-Math.random()*13-4,r:Math.random()*360,s:Math.random()*6+5,c:pick(cols)}));
    let f=0;(function loop(){x.clearRect(0,0,W,H);P.forEach(p=>{p.vy+=.35;p.x+=p.vx;p.y+=p.vy;p.r+=9;x.save();x.translate(p.x,p.y);x.rotate(p.r*Math.PI/180);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);x.restore()});if(++f<160)requestAnimationFrame(loop);else c.remove()})();
  }catch(e){}
}

/* ---------- Componenti UI ---------- */
function hue(s){let h=0;for(const c of s)h=(h*31+c.codePointAt(0))%360;return h}
function av(n,cls){return `<div class="av ${cls||''}" style="--h:${hue(n)}">${esc([...n][0].toUpperCase())}</div>`}
function drink(n,x){S.drinks[n]=(S.drinks[n]||0)+(x||1);save()}
function toast(m){document.querySelectorAll('.toast').forEach(t=>t.remove());const t=document.createElement('div');t.className='toast';t.textContent=m;document.body.appendChild(t);setTimeout(()=>t.classList.add('out'),2300);setTimeout(()=>t.remove(),2700)}

/* Disegna una schermata: top = {title, help}, body = contenuto, foot = pulsanti fissi in basso, keep = mantieni lo scroll */
let RBACK=null; // azione del tasto indietro per i giochi con più schermate
function screen(o){
  RBACK=null;
  const t=o.top,y=window.scrollY;
  const top=t?`<header class="top"><button class="ib" onclick="leave()" aria-label="Indietro">‹</button><div class="tt">${t.title||''}</div>${t.help?`<button class="ib" onclick="help('${t.help}')" aria-label="Regole">?</button>`:'<span></span>'}</header>`:'';
  const bar=(t&&!o.nobar&&SER&&SER.k)?serBar():'';
  app.innerHTML=top+`<main class="${t?'':'notop'}">${bar}${o.body}</main>`+(o.foot?`<footer class="foot">${o.foot}</footer>`:'');
  if(o.keep)window.scrollTo(0,y);else{window.scrollTo(0,0);app.classList.remove('anim');void app.offsetWidth;app.classList.add('anim')}
}
function sheet(html){const d=document.createElement('div');d.className='sheet';d.innerHTML=`<div class="sbox">${html}</div>`;d.addEventListener('click',e=>{if(e.target===d)d.remove()});document.body.appendChild(d);return d}
function closeSheets(){document.querySelectorAll('.sheet').forEach(x=>x.remove())}
function leave(){
  if(SER){serPause();return}
  if(RBACK){closeSheets();RBACK();return}
  if(INGAME){
    const d=sheet(`<h2>Uscire dalla partita?</h2><p class="muted center">Il round in corso andrà perso.</p><button class="btn" id="sok">Sì, esci</button><button class="btn sec" id="sno">Continua a giocare</button>`);
    d.querySelector('#sok').onclick=()=>{d.remove();stopAll();INGAME=false;openG(CUR)};
    d.querySelector('#sno').onclick=()=>d.remove();return;
  }
  home();
}
function help(k){sheet(howTo(k,true)+`<button class="btn" onclick="closeSheets()">Ho capito</button>`)}
function howTo(k,inSheet){const r=RULES[k],g=GM[k];
  return `<section class="card">${inSheet?`<div class="center"><div class="logo sm">${g.e}</div><h2>${g.t}</h2><p class="muted">${g.p}</p></div>`:''}
  <h3 class="cap">Come si gioca</h3><ol class="how">${r.short.map(([e,t])=>`<li><span class="n">${e}</span><p>${t}</p></li>`).join('')}</ol>
  ${r.ex?`<div class="ex"><b>Esempio</b><p>${r.ex}</p></div>`:''}
  <details><summary>Regole complete e consigli</summary><ul class="full">${r.full.map(x=>`<li>${x}</li>`).join('')}</ul><p class="tip">💡 ${r.tip}</p></details></section>`}
function board(o,u,g){g=g||{};const e=Object.entries(o).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]);if(!e.length)return '<p class="muted">Ancora niente.</p>';
  return `<ol class="board">${e.map(([n,v],i)=>`<li><i>${i==0?'👑':i+1}</i><span>${esc(n)}${g[n]?`<em>+${g[n]}</em>`:''}</span><b>${v} ${u}</b></li>`).join('')}</ol>`}
function sw(k,l,re){return `<label class="sw"><span>${l}</span><input type="checkbox" ${S[k]?'checked':''} onchange="S['${k}']=this.checked;save();${re||''}"><i></i></label>`}

/* ---------- Ingresso e menu ---------- */
/* Menu in due passi: prima si sceglie «In compagnia» o «Da solo», poi si vede la lista.
   HSEC ricorda la sezione aperta, così uscendo da un gioco si torna lì e non alla scelta.
   L'avviso 18+ compare solo dove serve: giochi di gruppo e Notte brava. */
let HSEC=null;
function gate(next){
  screen({top:{title:''},body:`<div class="center gate"><div class="logo xl">🔞</div><h1>Solo per <span>adulti</span></h1><p class="sub">Questi giochi sono pensati per maggiorenni.</p></div>
  <section class="card"><p style="margin:0;font-size:16.5px">⚠️ Contengono <b>volgarità, umorismo nero, alcol e argomenti sessuali</b>. Solo per chi ha 18 anni e non si offende facilmente.</p></section>`,
  foot:`<button class="btn big" onclick="S.ok=true;save();${next||'home()'}">Ho 18 anni o più, entra</button><button class="btn sec" onclick="homeGo(null)">Torna indietro</button>`});RBACK=()=>homeGo(null);
}
function homeGo(s){HSEC=s;home()}
function home(keep){
  if(HSEC=='multi')return homeMulti(keep);if(HSEC=='solo')return homeSolo(keep);
  stopAll();CUR=null;INGAME=false;SER=null;closeSheets();soloMig();
  const hasSt=Object.values(S.drinks).some(v=>v>0)||Object.keys(S.st).length>0,D=soloDay(),dd=(S.sday||{}).id==D.id,P=S.players.length;
  screen({keep,body:`<div class="hero"><div class="logo">🎲</div><h1>Party <span>18+</span></h1><p class="sub">Come giochi oggi?</p></div>
  <div class="hsel">
   <button class="hcho multi" onclick="homeGo('multi')"><b>🎉</b><div><h2>In compagnia</h2><p>${GAMES.length} giochi da festa con un solo telefono che passa di mano, più la Modalità Serata.</p><span class="hch"><i>👥 ${P?P+(P==1?' giocatore':' giocatori'):'da 2 a 12'}</i><i class="x18">🔞 18+</i></span></div><em>›</em></button>
   <button class="hcho solo" onclick="homeGo('solo')"><b>🎮</b><div><h2>Da solo</h2><p>${SOLO.length} giochi: azione, gioco di ruolo, rompicapi e sfide veloci.</p><span class="hch"><i>${dd?'✅ Sfida di oggi fatta':'🎯 Sfida di oggi: '+SG[D.k].t}</i><i>🏅 ${soloMedals()}/18</i></span></div><em>›</em></button>
  </div>
  ${hasSt?`<h2 class="sect">Questa serata</h2><section class="card"><div class="ch"><h2>🍺 Chi ha bevuto di più</h2></div>${board(S.drinks,'🍺')}<button class="btn gold" style="margin-top:12px" onclick="awardsPage()">🏆 Vedi i premi della serata</button></section>`:''}
  <button class="link" onclick="S.sound=!S.sound;save();home(1)">${S.sound?'🔊 Suoni attivi (tocca per spegnere)':'🔇 Suoni spenti (tocca per accendere)'}</button><button class="link sm ver" onclick="updManual()">Versione ${typeof APPV=='undefined'?'':APPV} · cerca aggiornamenti</button>`});
}
function homeMulti(keep){
  if(!S.ok)return gate("homeGo('multi')");
  stopAll();CUR=null;INGAME=false;SER=null;closeSheets();
  const P=S.players,hasSt=Object.values(S.drinks).some(v=>v>0)||Object.keys(S.st).length>0,nc=S.custom.length;
  screen({keep,top:{title:'🎉 In compagnia'},body:`
  <section class="card">
    <div class="ch"><h2>👥 Chi gioca?</h2><span class="pill">${P.length} ${P.length==1?'giocatore':'giocatori'}</span></div>
    <p class="muted" style="margin:0 0 12px">Scrivete i nomi una volta: valgono per tutti i giochi e finiscono dentro le carte.</p>
    ${P.length?`<div class="chips">${P.map((n,i)=>`<span class="pchip">${esc(n)}<button aria-label="Rimuovi" onclick="rmP(${i})">✕</button></span>`).join('')}</div>`:''}
    <form class="add" onsubmit="addP(event)"><input id="pn" type="text" maxlength="16" placeholder="Scrivi un nome e premi +" autocomplete="off" enterkeyhint="done"><button class="addb" aria-label="Aggiungi">+</button></form>
    ${P.length?'':'<button class="link" onclick="quickP()">Niente nomi: usa 4 giocatori anonimi</button>'}
  </section>
  <section class="card"><h2 style="margin-bottom:10px">Quanto piccante?</h2>
    <div class="spice">${[1,2,3].map(l=>`<button class="${S.spice==l?'on':''}" onclick="setSpice(${l})"><b>${SPICE[l].e}</b><span>${SPICE[l].t}</span><small>${SPICE[l].d}</small></button>`).join('')}</div>
    <button class="link sm" style="margin-top:10px" onclick="cardsPage()">✍️ Le vostre carte${nc?' ('+nc+')':''}: scrivete sfide e domande su misura</button>
  </section>
  <button class="game serata" onclick="serIntro()"><b>🎉</b><div><h3>Modalità Serata</h3><p>Premete un tasto e basta: i giochi si alternano da soli e a fine serata arrivano i premi.</p></div><i>›</i></button>
  <h2 class="sect">Oppure scegli un gioco <span class="x18">🔞 18+</span></h2>
  <div class="menu">${GAMES.map(g=>`<button class="game" onclick="openG('${g.k}')"><b>${g.e}</b><div><h3>${g.t}</h3><p>${g.d}</p><small>${g.p}</small></div><i>›</i></button>`).join('')}</div>
  ${hasSt?`<h2 class="sect">Questa serata</h2><section class="card"><div class="ch"><h2>🍺 Chi ha bevuto di più</h2></div>${board(S.drinks,'🍺')}<button class="btn gold" style="margin-top:12px" onclick="awardsPage()">🏆 Vedi i premi della serata</button></section>`:''}`});RBACK=()=>homeGo(null);
}
function homeSolo(keep){
  stopAll();CUR=null;INGAME=false;SER=null;closeSheets();
  screen({keep,top:{title:'🎮 Da solo'},body:`${soloDayCard()}
  <div class="sgrid">${SOLO.map(g=>`<button class="sgame${g.feat?' feat':''}${g.k=='cubetto'?' cub':g.k=='gdr'?' gdr':g.k=='cripta'?' dun':''}" onclick="soloIntro('${g.k}')"><b>${g.e}</b><span>${g.t}${g.k=='notte'?' <i class="x18">🔞</i>':''}</span><small>${g.k=='cripta'&&!bestOf('cripta')?'Azione dal vivo: muoviti e combatti':g.k=='gdr'?(S.rpg?esc(S.rpg.name)+' · Liv. '+S.rpg.lv+' · Piano '+S.rpg.max:'Cresci, armati, scendi: GDR'):g.k=='cubetto'?(S.cub?'Livello '+S.cub.max+' · ⭐ '+cubTotal():'Livelli infiniti, si salva da solo'):bestOf(g.k)!=null?SMI[soloMedal(g.k)]+' Record '+bestOf(g.k)+' '+g.u:'Da provare'}</small></button>`).join('')}</div>
  <p class="center muted">I progressi si salvano da soli su questo telefono.</p>`});RBACK=()=>homeGo(null);
}
function setSpice(l){S.spice=l;save();home(1);toast(SPICE[l].e+' Livello '+SPICE[l].t)}
function addP(e){e.preventDefault();const v=$('#pn').value.trim().slice(0,16);if(!v)return;
  if(S.players.length>=12)return toast('Massimo 12 giocatori');
  if(S.players.some(p=>p.toLowerCase()==v.toLowerCase()))return toast('Questo nome c\'è già');
  S.players.push(v);save();home(1);const n=$('#pn');n&&n.focus()}
function rmP(i){S.players.splice(i,1);save();home(1)}
function quickP(){S.players=['Giocatore 1','Giocatore 2','Giocatore 3','Giocatore 4'];save();home(1)}

/* ---------- Pagina di ogni gioco: regole, impostazioni, avvio ---------- */
function openG(k,keep){
  stopAll();CUR=k;INGAME=false;closeSheets();
  const g=GM[k],n=S.players.length,ok=n>=g.min;
  screen({keep,top:{title:''},body:`<div class="hero sm"><div class="logo">${g.e}</div><h1>${g.t}</h1><p class="sub">${g.p}</p></div>
  ${howTo(k)}
  ${k=='imp'?impSettings():''}
  ${k=='lupus'?lupSettings():''}
  ${k=='pat'?`<section class="card"><h3 class="cap">Impostazioni</h3>${sw('patCat','🗣️ Con categorie: prima di passare devi dire una parola a tema')}</section>`:''}
  <section class="card"><div class="ch"><h2>👥 Giocatori (${n})</h2><button class="link sm" onclick="home()">Modifica</button></div><p class="muted" style="margin:0">${n?S.players.map(esc).join(' · '):'Nessuno: aggiungili dal menu.'}</p></section>
  ${k=='imp'&&Object.keys(S.pts).length?`<section class="card"><div class="ch"><h2>🏆 Classifica</h2><button class="link sm" onclick="S.pts={};save();openG('imp',1)">Azzera</button></div>${board(S.pts,'pt')}</section>`:''}`,
  foot:ok?`<button class="btn big" onclick="startG('${k}')">${g.go}</button>`:`<p class="warn">Servono almeno ${g.min} giocatori (ora ${n}).</p><button class="btn" onclick="home()">Aggiungi i giocatori</button>`});
}
function startG(k){INGAME=true;wake();ac();({lupus:lupStart,imp:impStart,odv:odvStart,ruota:ruotaStart,prob:()=>deckStart('prob'),mai:()=>deckStart('mai'),pat:patStart})[k]()}
