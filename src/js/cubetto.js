/* =====================================================================
   Party 18+ — 🧊 CUBETTO (gioco da solo a livelli infiniti)
   Il cubetto di ghiaccio scivola finché non sbatte contro qualcosa:
   portalo nel bicchiere 🍸. I livelli sono generati da un seme fisso
   (stesso livello = stessa mappa su ogni telefono) e verificati con
   una ricerca in ampiezza che calcola anche le mosse minime (3 stelle).
   Ogni mondo da 8 livelli aggiunge un elemento nuovo.
   Salvataggio in S.cub: {max, stars:{n:1..3}, hints}
   ===================================================================== */

const CUB_W=[
 {n:'Il bancone',e:'🍸',c:'#7c5cff',new:null},
 {n:'Il limone',e:'🍋',c:'#ffc933',new:['🍋','Limoni','Raccoglili tutti prima di entrare nel bicchiere. Ci passi sopra senza fermarti.']},
 {n:'I buchi',e:'🕳️',c:'#ff3d68',new:['🕳️','Buchi','Se ci scivoli dentro il cubetto cade e riparti dalla mossa prima.']},
 {n:'La birra',e:'🍺',c:'#ff9f1c',new:['🍺','Birra versata','È appiccicosa: il cubetto si ferma lì sopra.']},
 {n:'I portali',e:'🌀',c:'#4fc3f7',new:['🌀','Portali','Entri in uno, esci dall\'altro e continui a scivolare nella stessa direzione.']},
 {n:'Le frecce',e:'➡️',c:'#4ff0a8',new:['➡️','Frecce','Ti fanno cambiare direzione e continui a scivolare.']},
 {n:'Il caos',e:'🌪️',c:'#ff5fd2',new:['🌪️','Tutto insieme','Da qui in poi i livelli mescolano tutto e diventano sempre più grandi. Non finiscono mai.']}
];
const CUB_PER=8;
const cubWorld=n=>Math.min(CUB_W.length-1,Math.floor((n-1)/CUB_PER));
const DIRS={U:[-1,0],D:[1,0],L:[0,-1],R:[0,1]},ARW={'^':'U','v':'D','<':'L','>':'R'},ARW_T={U:'▲',D:'▼',L:'◀',R:'▶'};

/* ---------- Motore: una mossa ---------- */
function cubSlide(Lv,pos,mask,d){
  const {w,h,g}=Lv;let [r,c]=pos,dir=d,path=[[r,c]],seen=new Set(),m=mask;
  for(let step=0;step<400;step++){
    const [dr,dc]=DIRS[dir],nr=r+dr,nc=c+dc;
    if(nr<0||nc<0||nr>=h||nc>=w||g[nr][nc]=='#')break;
    r=nr;c=nc;path.push([r,c]);const t=g[r][c];
    const key=r*64+c*4+'UDLR'.indexOf(dir);if(seen.has(key))return null;seen.add(key);
    if(t=='L')m|=1<<Lv.li[r*w+c];
    else if(t=='O')return {dead:true,path,pos:[r,c],mask:m};
    else if(t=='P'||t=='G')break;
    else if(t=='A'||t=='B'){const o=Lv.port[t=='A'?'B':'A'];r=o[0];c=o[1];path.push(['tp',r,c])}
    else if(ARW[t])dir=ARW[t];
  }
  return {path,pos:[r,c],mask:m};
}
const cubWon=(Lv,p,m)=>Lv.g[p[0]][p[1]]=='G'&&m===Lv.full;

/* ---------- Ricerca in ampiezza: mosse minime e mossa migliore ---------- */
function cubSolve(Lv,pos,mask){
  const K=(p,m)=>(p[0]*Lv.w+p[1])*16+m,start=K(pos,mask);
  if(cubWon(Lv,pos,mask))return {d:0,first:null};
  const q=[[pos,mask,0,null]],vis=new Set([start]);
  for(let i=0;i<q.length;i++){
    const [p,m,d,f]=q[i];
    for(const k of 'UDLR'){const s=cubSlide(Lv,p,m,k);if(!s||s.dead)continue;
      const key=K(s.pos,s.mask);if(vis.has(key))continue;vis.add(key);
      if(cubWon(Lv,s.pos,s.mask))return {d:d+1,first:f||k};
      q.push([s.pos,s.mask,d+1,f||k])}
  }
  return null;
}

/* ---------- Generatore di livelli ---------- */
function cubRng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const CUB_CACHE={};
/* Difficoltà: sale piano (radice quadrata), e i primi 2 livelli di ogni mondo sono più facili per imparare l'elemento nuovo */
const cubWant=n=>Math.max(2,Math.min(14,2+Math.floor(Math.sqrt(n)*1.2))-((n-1)%CUB_PER<2&&n>8?2:0));
function cubLevel(n){
  if(CUB_CACHE[n])return CUB_CACHE[n];
  const wd=cubWorld(n),w=Math.min(7,5+Math.floor(n/14)),h=Math.min(10,6+Math.floor(n/9));
  const want=cubWant(n),wantMax=want+3;let best=null;
  for(let att=0;att<500;att++){
    const R=cubRng(n*7919+att*104729+13),ri=k=>Math.floor(R()*k);
    const g=Array.from({length:h},()=>Array(w).fill('.'));
    const free=()=>{for(let t=0;t<200;t++){const r=ri(h),c=ri(w);if(g[r][c]=='.')return [r,c]}return null};
    const put=(ch,k)=>{const out=[];for(let i=0;i<k;i++){const p=free();if(!p)break;g[p[0]][p[1]]=ch;out.push(p)}return out};
    put('#',Math.round(w*h*(.14+R()*.1)));
    const mix=wd>=6,has=x=>mix?R()<.6:wd>=x;
    const lem=wd>=1&&(!mix||R()<.75)?put('L',1+(n>20?1:0)+(n>45&&R()<.5?1:0)):[];
    if(has(2))put('O',2+ri(2+Math.floor(n/25)));
    if(has(3))put('P',1+ri(3));
    let port=null;if(has(4)&&(wd==4||R()<.7)){const a=put('A',1),b=put('B',1);if(a.length&&b.length)port={A:a[0],B:b[0]}}
    if(has(5))for(let i=0,k=1+ri(3);i<k;i++){const p=free();if(p)g[p[0]][p[1]]='^v<>'[ri(4)]}
    const gp=put('G',1)[0],sp=free();if(!gp||!sp)continue;
    if(wd==4&&!port)continue;
    const li={};lem.forEach((p,i)=>li[p[0]*w+p[1]]=i);
    const Lv={n,w,h,g,start:sp,li,full:(1<<lem.length)-1,port:port||{},world:wd};
    const sol=cubSolve(Lv,sp,0);if(!sol)continue;
    Lv.opt=sol.d;
    if(sol.d>=want&&sol.d<=wantMax){best=Lv;break}
    if(!best||Math.abs(sol.d-want)<Math.abs(best.opt-want))best=Lv;
  }
  CUB_CACHE[n]=best;return best;
}

/* ---------- Salvataggio ---------- */
function cubSave(){S.cub=S.cub||{max:1,stars:{},hints:3};return S.cub}
const cubStarsOf=(opt,mv)=>mv<=opt?3:mv<=opt+2?2:1;
const cubTotal=()=>Object.values(cubSave().stars).reduce((a,b)=>a+b,0);

/* ---------- Mappa dei livelli ---------- */
/* Livello del giorno: uno per tutti, difficile, non tocca i progressi. La prima volta regala un aiuto */
const cubDayN=()=>120+soloDayN()%600;
function cubDayCard(){const C=cubSave(),id=soloDayN(),d=C.day&&C.day.id==id?C.day:null;return `<button class="sday${d?' ok':''}" onclick="cubPlay(cubDayN(),1)"><b>${d?'✅':'📅'}</b><span><strong>Livello del giorno</strong><small>${d?'Fatto con '+'★'.repeat(d.st)+'☆'.repeat(3-d.st)+'. Riprova per le 3 stelle.':'Un livello difficile, uguale per tutti. La prima volta vale 💡 +1 aiuto.'}</small></span></button>`}
function cubMap(){
  stopAll();CUR=null;INGAME=false;closeSheets();const C=cubSave();
  const lastW=cubWorld(C.max),showW=Math.max(1,Math.floor((C.max-1)/CUB_PER)+2);
  let html='';
  for(let wi=0;wi<showW;wi++){const W=CUB_W[Math.min(wi,CUB_W.length-1)],first=wi*CUB_PER+1,locked=first>C.max;
    const got=Array.from({length:CUB_PER},(_,k)=>C.stars[first+k]||0).reduce((a,b)=>a+b,0);
    html+=`<section class="card cubw${locked?' lock':''}" style="--wc:${W.c}"><div class="ch"><h2>${W.e} Mondo ${wi+1}${wi>=CUB_W.length-1?'':''} · ${W.n}</h2><small class="muted">${locked?'🔒':'⭐ '+got+'/'+CUB_PER*3}</small></div>
     <div class="cublv">${Array.from({length:CUB_PER},(_,k)=>{const n=first+k,st=C.stars[n]||0,op=n<=C.max;
       return `<button ${op?`onclick="cubPlay(${n})"`:'disabled'} class="${n==C.max?'cur':''}${st?' done':''}"><b>${op?n:'🔒'}</b><i>${st?'★'.repeat(st)+'☆'.repeat(3-st):op?'':'&nbsp;'}</i></button>`}).join('')}</div></section>`}
  screen({top:{title:''},body:`<div class="hero sm"><div class="logo">🧊</div><h1>Cubetto</h1><p class="sub">Il cubetto scivola finché non sbatte contro qualcosa. Portalo nel bicchiere 🍸 con meno mosse possibili.</p></div>
   <div class="cubstat"><span>⭐ <b>${cubTotal()}</b> stelle</span><span>🏁 Livello <b>${C.max}</b></span><span>💡 <b>${C.hints}</b> aiuti</span></div>${cubDayCard()}${html}
   <p class="center muted">I livelli non finiscono mai: ogni 8 si apre un mondo nuovo. I progressi si salvano da soli su questo telefono.</p>`,
   foot:`<button class="btn big" onclick="cubPlay(${C.max})">▶️ ${C.max>1?'Continua dal livello '+C.max:'Inizia'}</button>`});
  setTimeout(()=>{const b=document.querySelector('.cublv .cur');if(b&&C.max>8)b.scrollIntoView({block:'center'})},60);
}

/* ---------- Partita ---------- */
let CB=null;
function cubPlay(n,day){
  stopAll();ac();const Lv=cubLevel(n),C=cubSave(),wd=Lv.world;
  const firstOfWorld=!day&&(n-1)%CUB_PER==0&&CUB_W[wd].new&&!C['seen'+wd];
  if(firstOfWorld){const t=CUB_W[wd].new;
    return screen({top:{title:'🧊 Cubetto'},body:`<div class="center"><p class="kicker">Mondo ${wd+1} · ${CUB_W[wd].n}</p><div class="logo xl">${t[0]}</div><h1>${t[1]}</h1><p class="sub">${t[2]}</p></div>`,
      foot:`<button class="btn big" onclick="cubSave().seen${wd}=1;save();cubPlay(${n})">Ho capito, giochiamo</button>`})}
  CB={day:!!day,n,Lv,pos:Lv.start.slice(),mask:0,moves:0,hist:[],busy:false,hint:null};G=CB;
  screen({top:{title:day?'📅 Livello del giorno':'🧊 Livello '+n},body:`<div class="hud"><span>Mosse <b id="cm">0</b></span><span>⭐⭐⭐ in <b>${Lv.opt}</b></span><span>${Lv.full?'🍋 <b id="cl">0/'+Object.keys(Lv.li).length+'</b>':CUB_W[wd].e+' Mondo '+(wd+1)}</span></div>
    <div class="cubwrap" id="cw"><div class="cubboard" id="cb"></div></div>
    <div class="cubbar"><button onclick="cubUndo()" aria-label="Annulla">↩️<small>Annulla</small></button><button onclick="cubPlay(${n},${day?1:0})" aria-label="Ricomincia">🔄<small>Ricomincia</small></button><button onclick="cubHint()" aria-label="Aiuto">💡<small>Aiuto (${cubSave().hints})</small></button><button onclick="cubMap()" aria-label="Livelli">🗺️<small>Livelli</small></button></div>
    <p class="center muted" style="margin:6px 0 0">Scorri sul tabellone per far scivolare il cubetto.</p>`});
  cubDraw();
  const cw=$('#cw');let sx=0,sy=0,act=false;
  cw.addEventListener('pointerdown',e=>{e.preventDefault();sx=e.clientX;sy=e.clientY;act=true});
  const up=e=>{if(!act)return;act=false;const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))<20)return;cubMove(Math.abs(dx)>Math.abs(dy)?(dx>0?'R':'L'):(dy>0?'D':'U'))};
  cw.addEventListener('pointerup',up);cw.addEventListener('pointercancel',()=>act=false);
  cw.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
  window.onkeydown=e=>{const m={ArrowLeft:'L',ArrowRight:'R',ArrowUp:'U',ArrowDown:'D'}[e.key];if(m&&G===CB){e.preventDefault();cubMove(m)}};
}
function cubTileSize(){const Lv=CB.Lv,vw=Math.min(window.innerWidth||390,560)-28,vh=(window.innerHeight||800)-300;return Math.max(30,Math.min(64,Math.floor(Math.min(vw/Lv.w,vh/Lv.h))))}
function cubDraw(){
  const {Lv}=CB,T=cubTileSize(),b=$('#cb');CB.T=T;
  b.style.width=Lv.w*T+'px';b.style.height=Lv.h*T+'px';b.style.setProperty('--t',T+'px');
  let html='';
  for(let r=0;r<Lv.h;r++)for(let c=0;c<Lv.w;c++){const t=Lv.g[r][c];let cls='ct',inner='';
    if(t=='#')cls+=' wall';else if(t=='G')inner='🍸';else if(t=='L'){const got=CB.mask>>Lv.li[r*Lv.w+c]&1;inner=got?'':'🍋'}
    else if(t=='O'){cls+=' hole'}else if(t=='P'){cls+=' beer';inner='🍺'}else if(t=='A'||t=='B'){cls+=' port';inner='🌀'}
    else if(ARW[t]){cls+=' arw';inner=ARW_T[ARW[t]]}
    html+=`<div class="${cls}" style="left:${c*T}px;top:${r*T}px" id="t${r}_${c}">${inner}</div>`}
  html+=`<div class="cube" id="cu" style="transform:translate(${CB.pos[1]*T}px,${CB.pos[0]*T}px)">🧊</div>`;
  b.innerHTML=html;
}
function cubHud(){$('#cm').textContent=CB.moves;const l=$('#cl');if(l){let k=0,m=CB.mask;while(m){k+=m&1;m>>=1}l.textContent=k+'/'+Object.keys(CB.Lv.li).length}}
function cubAnim(path,done){
  const cu=$('#cu'),T=CB.T;let i=0;CB.busy=true;
  const pts=[];path.forEach(p=>{if(p[0]=='tp')pts.push({tp:true,r:p[1],c:p[2]});else pts.push({r:p[0],c:p[1]})});
  const go=()=>{
    if(!cu||G!==CB)return;
    if(i>=pts.length-1){CB.busy=false;cu.style.transition='none';return done()}
    i++;const p=pts[i];
    if(p.tp){cu.style.transition='none';cu.classList.add('tp');cu.style.transform=`translate(${p.c*T}px,${p.r*T}px)`;beep(900,.08,.08,'sine');setTimeout(()=>{cu.classList.remove('tp');go()},120);return}
    cu.style.transition='transform 55ms linear';cu.style.transform=`translate(${p.c*T}px,${p.r*T}px)`;
    const t=CB.Lv.g[p.r][p.c];
    if(t=='L'){const el=$('#t'+p.r+'_'+p.c);if(el&&el.textContent){el.textContent='';floatTxt(el,'🍋',true);beep(1200,.05,.09,'triangle')}}
    if(ARW[t])beep(700,.04,.06,'triangle');
    TB=setTimeout(go,55);
  };
  go();
}
function cubMove(d){
  if(!CB||CB.busy)return;const s=cubSlide(CB.Lv,CB.pos,CB.mask,d);
  if(!s||(!s.dead&&s.pos[0]==CB.pos[0]&&s.pos[1]==CB.pos[1]&&s.mask==CB.mask)){shake($('#cb'));vib(15);return}
  CB.hint=null;document.querySelectorAll('.ct.hintc').forEach(e=>e.classList.remove('hintc'));
  CB.hist.push({pos:CB.pos,mask:CB.mask,moves:CB.moves});CB.moves++;cubHud();beep(420,.04,.05,'sine');
  cubAnim(s.path,()=>{
    if(s.dead){const cu=$('#cu');cu.classList.add('fall');vib([60,40,60]);beep(180,.35,.14,'sawtooth');toast('🕳️ Caduto! Torni alla mossa prima');
      TB=setTimeout(()=>{const h=CB.hist.pop();CB.pos=h.pos;CB.mask=h.mask;CB.moves=h.moves+1;cubDraw();cubHud()},650);return}
    CB.pos=s.pos;CB.mask=s.mask;
    if(s.mask!==CB.hist[CB.hist.length-1].mask)cubHud();
    beep(260,.06,.1,'triangle');vib(8);
    if(cubWon(CB.Lv,CB.pos,CB.mask))return cubWin();
    if(CB.Lv.g[CB.pos[0]][CB.pos[1]]=='G')toast('🍋 Mancano dei limoni!');
  });
}
function cubUndo(){if(!CB||CB.busy||!CB.hist.length)return;const h=CB.hist.pop();CB.pos=h.pos;CB.mask=h.mask;CB.moves=h.moves;cubDraw();cubHud()}
function cubHint(){
  if(!CB||CB.busy)return;const C=cubSave();
  if(C.hints<=0)return toast('Niente aiuti: li guadagni finendo i livelli con ⭐⭐⭐');
  const s=cubSolve(CB.Lv,CB.pos,CB.mask);
  if(!s)return toast('Da qui non si arriva al bicchiere: tocca 🔄 o ↩️');
  C.hints--;save();
  const lab={U:'⬆️ Su',D:'⬇️ Giù',L:'⬅️ Sinistra',R:'➡️ Destra'}[s.first];
  const sl=cubSlide(CB.Lv,CB.pos,CB.mask,s.first);sl.path.forEach(p=>{if(p[0]!=='tp'){const e=$('#t'+p[0]+'_'+p[1]);if(e)e.classList.add('hintc')}});
  toast(`💡 Prossima mossa: ${lab}`);document.querySelector('.cubbar button:nth-child(3) small').textContent=`Aiuto (${C.hints})`;
}
function cubWin(){
  if(CB.day)return cubDayWin();
  const C=cubSave(),n=CB.n,st=cubStarsOf(CB.Lv.opt,CB.moves),prev=C.stars[n]||0,firstClear=!prev;
  if(st>prev)C.stars[n]=st;if(n>=C.max)C.max=n+1;S.best=S.best||{};S.best.cubetto=C.max-1;
  let bonus='';if(firstClear&&n%4==0){C.hints++;bonus='💡 +1 aiuto'}
  if(st==3&&prev<3&&n%3==0){C.hints++;bonus=bonus?'💡 +2 aiuti':'💡 +1 aiuto'}
  save();const cu=$('#cu');if(cu)cu.classList.add('win');
  confetti();tune(st==3?[523,659,784,1047]:[523,659,784]);vib([30,30,30]);
  const nextNew=n%CUB_PER==0;
  TB=setTimeout(()=>screen({top:{title:'🧊 Livello '+n},body:`<div class="center"><div class="logo xl">🍸</div><h1>${['','Fatto!','Bravo!','Perfetto!'][st]}</h1>
    <div class="cubstars">${[1,2,3].map(k=>`<span class="${k<=st?'on':''}" style="animation-delay:${k*.15}s">★</span>`).join('')}</div>
    <p class="sub">${CB.moves} mosse · il minimo è ${CB.Lv.opt}${st<3?`<br>Rifallo in ${CB.Lv.opt} mosse per le 3 stelle`:''}</p>
    ${bonus?`<p class="pill" style="display:inline-block">${bonus}</p>`:''}${nextNew?`<p class="sub">🔓 Si apre il <b>Mondo ${cubWorld(n+1)+1}: ${CUB_W[cubWorld(n+1)].n}</b></p>`:''}</div>`,
    foot:`<button class="btn big" onclick="cubPlay(${n+1})">▶️ Livello ${n+1}</button><div class="row2"><button class="btn sec" onclick="cubPlay(${n})">🔄 Rigioca</button><button class="btn sec" onclick="cubMap()">🗺️ Livelli</button></div>`}),700);
}

function cubDayWin(){const C=cubSave(),id=soloDayN(),st=cubStarsOf(CB.Lv.opt,CB.moves),first=!C.day||C.day.id!=id;if(first){C.hints++;C.dayN=(C.dayN||0)+1}C.day={id,st:Math.max(st,first?0:C.day.st)};save();
  const cu=$('#cu');if(cu)cu.classList.add('win');confetti();tune([523,659,784,1047]);vib([30,30,30]);const mv=CB.moves,opt=CB.Lv.opt,n=CB.n;
  TB=setTimeout(()=>screen({top:{title:'📅 Livello del giorno'},body:`<div class="center"><div class="logo xl">🍸</div><h1>${['','Fatto!','Bravo!','Perfetto!'][st]}</h1>
    <div class="cubstars">${[1,2,3].map(k=>`<span class="${k<=st?'on':''}" style="animation-delay:${k*.15}s">★</span>`).join('')}</div>
    <p class="sub">${mv} mosse · il minimo è ${opt}</p>${first?'<p class="pill" style="display:inline-block">💡 +1 aiuto</p>':''}<p class="muted">Livelli del giorno completati: <b>${C.dayN||1}</b>. Domani ce n'è uno nuovo.</p></div>`,
    foot:`${st<3?`<button class="btn big" onclick="cubPlay(${n},1)">🔄 Riprova per le 3 stelle</button>`:''}<button class="btn ${st<3?'sec':'big'}" onclick="cubMap()">🗺️ Torna ai livelli</button>`}),700)}
