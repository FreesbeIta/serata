/* =====================================================================
   Party 18+ — GIOCHI DA SOLO
   Sei minigiochi per una persona sola, ognuno con record salvato in S.best
   e un tasto «Sfida un amico» che condivide il risultato con il link dell'app.
   Flusso comune: soloIntro → soloStart → <gioco>Start → soloOver
   ===================================================================== */

const SOLO_URL='https://freesbeita.github.io/serata/';
const SOLO=[
 {k:'cripta',e:'🗡️',t:'Sotterranei',u:'stanze',hi:true,feat:true,d:'Azione in tempo reale: muoviti, schiva e combatti stanza dopo stanza.',how:''},
 {k:'gdr',e:'🍷',t:'Cantina Maledetta',u:'piani',hi:true,feat:true,d:'GDR: fai crescere il tuo eroe e scendi in una cantina senza fine.',how:''},
 {k:'cubetto',e:'🧊',t:'Cubetto',u:'livelli',hi:true,feat:true,d:'Livelli infiniti: fai scivolare il cubetto di ghiaccio fino al bicchiere.',how:''},
 {k:'notte',e:'🌙',t:'Notte brava',u:'scelte',hi:true,feat:true,d:'Una notte, mille scelte sbagliate. Arriva vivo alle 6 di mattina.',how:'Leggi la situazione e scorri la carta a destra o a sinistra, oppure tocca una scelta. Ogni decisione cambia 🍺 Alcol, 💸 Soldi, 😎 Fama e ❤️ Cuore: se uno arriva a zero o al massimo, la serata finisce male. Mentre trascini, i pallini mostrano quali valori cambieranno. Alcune persone ritornano più tardi, gli oggetti nello 🎒 zaino aprono strade nuove e certe scelte sono un azzardo. Ci sono 12 finali da scoprire.'},
 {k:'torre',e:'🧱',t:'Torre',u:'piani',hi:true,d:'Impila i blocchi al momento giusto e costruisci più in alto che puoi.',how:'Il blocco scorre avanti e indietro: tocca lo schermo per farlo cadere. Quello che sporge viene tagliato, quindi il blocco si restringe. Tre incastri perfetti di fila lo fanno ricrescere. Ogni 8 piani arriva un blocco d\'oro: se lo centri, la torre torna larga.'},
 {k:'occhio',e:'🎨',t:'Occhio di falco',u:'livelli',hi:true,d:'Trova il quadrato di un colore diverso. Hai 60 secondi.',how:'Tutti i quadrati sono dello stesso colore tranne uno, appena più chiaro: toccalo. A ogni livello i quadrati aumentano e la differenza si riduce. Ogni errore costa 3 secondi.'},
 {k:'talpa',e:'😈',t:'Acchiappa il diavoletto',u:'punti',hi:true,d:'Colpisci i diavoletti che spuntano dai buchi, evita le bombe.',how:'Hai 30 secondi. 😈 vale 1 punto, 🍑 vale 3, 💣 ne toglie 3. 👑 vale 5 ma scappa subito, ⏱️ regala 3 secondi. Cinque colpi buoni di fila raddoppiano i punti. Più passa il tempo, più vanno veloci.'},
 {k:'g2048',e:'🔢',t:'2048',u:'punti',hi:true,d:'Scorri e unisci i numeri uguali fino ad arrivare a 2048.',how:'Scorri con il dito in una direzione: tutte le tessere si spostano. Due tessere uguali che si toccano diventano una sola, col doppio del valore. Perdi quando la griglia è piena e non ci sono più mosse. Hai due «Annulla» per partita.'},
 {k:'memory',e:'🧠',t:'Memory',u:'mosse',hi:false,d:'Trova tutte le coppie con meno mosse possibili.',how:'Gira due carte alla volta. Se sono uguali restano scoperte, altrimenti si richiudono. Vince chi trova le 8 coppie con meno mosse: qui il record è il numero più basso.'},
 {k:'riflessi',e:'⚡',t:'Riflessi',u:'ms',hi:false,d:'Tocca appena lo schermo diventa verde. Quanto sei veloce?',how:'Lo schermo diventa rosso: aspetta. Quando diventa verde tocca il più veloce possibile. Cinque prove, conta la media in millisecondi: più basso è, meglio è. Se tocchi sul rosso ripeti la prova. Occhio alle finte: ogni tanto lo schermo diventa arancione, ma non è il verde.'}
];
const SG={};SOLO.forEach(g=>SG[g.k]=g);
const bestOf=k=>(S.best||{})[k];
function soloRecord(k,v){S.best=S.best||{};const g=SG[k],b=S.best[k],rec=b==null||(g.hi?v>b:v<b);if(rec){S.best[k]=v;save()}return rec}
const soloTop=k=>({title:SG[k].e+' '+SG[k].t});
function hudBest(k){const b=bestOf(k);return `<span>Record <b>${b==null?'—':b}</b></span>`}

function soloIntro(k){
  if(k=='cripta')return dunMenu();
  if(k=='gdr')return rgStart();
  if(k=='cubetto')return cubMap();
  stopAll();CUR=null;INGAME=false;SER=null;closeSheets();
  const g=SG[k],b=bestOf(k);
  screen({top:{title:''},body:`<div class="hero sm"><div class="logo">${g.e}</div><h1>${g.t}</h1><p class="sub">${g.d}</p></div>
   <section class="card"><h3 class="cap">Come si gioca</h3><p style="margin:0;font-size:16.5px">${g.how}</p></section>
   <section class="card center"><p class="cap" style="margin-bottom:4px">Il tuo record</p><div class="word" style="font-size:38px">${b==null?'—':b+' <small class="unit">'+g.u+'</small>'}</div></section>${k=='notte'?notteEndsGrid():''}`,
   foot:`<button class="btn big" onclick="soloStart('${k}')">▶️ Gioca</button>`});
}
function soloStart(k){stopAll();ac();({cripta:dunMenu,gdr:rgStart,cubetto:cubMap,notte:notteStart,torre:torreStart,occhio:occhioStart,talpa:talpaStart,g2048:g2048Start,memory:memStart,riflessi:riflStart})[k]()}
function soloOver(k,v,line){
  stopAll();const g=SG[k],rec=soloRecord(k,v),b=bestOf(k);
  if(rec){confetti();tune([523,659,784,1047])}else tune([440,392,330]);vib(rec?[40,40,40]:60);
  screen({top:soloTop(k),body:`<div class="center"><div class="logo">${rec?'🏆':g.e}</div><h1>${rec?'Nuovo <span>record!</span>':'Fine partita'}</h1>
    <div class="bigscore">${v}<small>${g.u}</small></div>${line?`<p class="sub">${line}</p>`:''}
    <p class="muted">${rec?'Il tuo miglior risultato di sempre':'Il tuo record: '+b+' '+g.u}</p></div>`,
   foot:`<button class="btn big" onclick="soloStart('${k}')">🔁 Rigioca</button><button class="btn sec" onclick="soloShare('${k}',${v},${rec})">📤 Sfida un amico</button>`});
}
function soloShare(k,v,rec){
  const g=SG[k],t=`${g.e} ${g.t}: ${v} ${g.u}${rec?' (nuovo record!)':''}. Riesci a fare meglio? ${SOLO_URL}`;
  if(navigator.share){navigator.share({text:t}).catch(()=>{});return}
  try{navigator.clipboard.writeText(t).then(()=>toast('Copiato! Incollalo su WhatsApp'),()=>toast(t))}catch(e){toast(t)}
}
function shake(el){if(!el)return;el.classList.remove('shake');void el.offsetWidth;el.classList.add('shake')}
function floatTxt(el,txt,good){const r=el.getBoundingClientRect(),f=document.createElement('div');f.className='float'+(good?'':' bad');f.textContent=txt;f.style.left=(r.left+r.width/2)+'px';f.style.top=r.top+'px';document.body.appendChild(f);setTimeout(()=>f.remove(),700)}

/* ---------- 🧱 TORRE (canvas) ---------- */
function torreStart(){
  screen({top:soloTop('torre'),body:`<div class="hud"><span>Piani <b id="ts">0</b></span><span id="tc"></span>${hudBest('torre')}</div>
   <canvas id="cv" class="cv"></canvas><p class="center muted">Tocca lo schermo per far cadere il blocco</p>`});
  const cv=$('#cv'),W=cv.clientWidth||340,H=cv.clientHeight||480,d=window.devicePixelRatio||1;
  cv.width=W*d;cv.height=H*d;const x=cv.getContext&&cv.getContext('2d');if(!x)return;x.scale(d,d);
  const BH=Math.round(H/17),base=W*.62;
  const T={blocks:[{x:(W-base)/2,w:base}],cur:null,dir:1,sp:W/200,cam:0,deb:[],over:false,combo:0,perf:0,hue:Math.random()*360,flash:0,stars:Array.from({length:46},()=>[Math.random()*W,Math.random()*H*3,Math.random()*1.6+.5])};G=T;const gold=i=>i>0&&i%8==0;
  const newCur=()=>{const p=T.blocks[T.blocks.length-1],left=T.blocks.length%2==0;T.cur={x:left?-p.w*.2:W-p.w*.8,w:p.w};T.dir=left?1:-1};
  newCur();
  const sy=i=>H-(i+1)*BH+T.cam;
  const drop=()=>{
    if(T.over||!T.cur)return;const p=T.blocks[T.blocks.length-1],c=T.cur,l=Math.max(c.x,p.x),r=Math.min(c.x+c.w,p.x+p.w),ov=r-l;
    if(ov<=0){T.deb.push({x:c.x,w:c.w,lvl:T.blocks.length,dy:0,vy:0});T.cur=null;T.over=true;beep(150,.35,.2,'sawtooth');vib(120);
      TB=setTimeout(()=>soloOver('torre',T.blocks.length-1,T.perf?T.perf+(T.perf==1?' incastro perfetto':' incastri perfetti'):'Prova a fermarlo quando è allineato'),1000);return}
    if(Math.abs(c.x-p.x)<Math.max(3,W*.012)){
      T.combo++;T.perf++;const nw=Math.min(base,p.w+(T.combo>=3?W*.04:0));T.blocks.push({x:p.x-(nw-p.w)/2,w:nw});T.flash=1;
      beep(600+T.combo*90,.09,.12,'triangle');vib(15);$('#tc').textContent=T.combo>1?'Perfetto ×'+T.combo:'Perfetto!';
    }else{
      T.combo=0;$('#tc').textContent='';
      T.deb.push(c.x<p.x?{x:c.x,w:p.x-c.x,lvl:T.blocks.length,dy:0,vy:0}:{x:r,w:c.x+c.w-r,lvl:T.blocks.length,dy:0,vy:0});
      T.blocks.push({x:l,w:ov});beep(420,.05,.1);
    }
    /* ogni 8 piani un blocco d'oro: se lo centri bene la torre torna larga */
    if(gold(T.blocks.length-1)){const nb=T.blocks[T.blocks.length-1];if(ov>=p.w*.8){nb.x=Math.max(0,Math.min(W-base,nb.x+nb.w/2-base/2));nb.w=base;T.flash=1;tune([659,880,1175]);$('#tc').textContent='🥇 Blocco d\'oro: torre larga!'}else $('#tc').textContent='Blocco d\'oro mancato'}else if(gold(T.blocks.length))$('#tc').textContent='🥇 Arriva il blocco d\'oro: centralo!';
    $('#ts').textContent=T.blocks.length-1;T.sp=Math.min(T.sp*1.03,W/55);newCur();
  };
  cv.addEventListener('pointerdown',e=>{e.preventDefault();drop()});
  const col=(i,dl)=>gold(i)?`hsl(46,95%,${58+(dl||0)}%)`:`hsl(${(T.hue+i*9)%360},72%,${56+(dl||0)}%)`;
  const rect=(i,bx,bw,y)=>{x.fillStyle=col(i);x.fillRect(bx,y,bw,BH-2);x.fillStyle=col(i,14);x.fillRect(bx,y,bw,4);x.fillStyle='rgba(0,0,0,.18)';x.fillRect(bx,y+BH-6,bw,4)};
  const loop=()=>{
    if(T.cur){T.cur.x+=T.sp*T.dir;const lo=-T.cur.w*.2,hi=W-T.cur.w*.8;if(T.cur.x>hi){T.cur.x=hi;T.dir=-1}if(T.cur.x<lo){T.cur.x=lo;T.dir=1}}
    const tgt=Math.max(0,(T.blocks.length+1)*BH-H*.55);T.cam+=(tgt-T.cam)*.1;
    const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,`hsl(${(T.hue+T.blocks.length*9+180)%360},45%,14%)`);g.addColorStop(1,'#100c1f');x.fillStyle=g;x.fillRect(0,0,W,H);
    {const a=Math.min(1,T.blocks.length/14);x.fillStyle='#fff';for(const s of T.stars){const y=((s[1]+T.cam*.35)%(H*3))-H;if(y>0&&y<H){x.globalAlpha=a*(.35+.5*Math.abs(Math.sin(performance.now()/700+s[0])));x.fillRect(s[0],y,s[2],s[2])}}x.globalAlpha=1}
    T.blocks.forEach((b,i)=>{const y=sy(i);if(y<H&&y>-BH)rect(i,b.x,b.w,y)});
    if(T.cur)rect(T.blocks.length,T.cur.x,T.cur.w,sy(T.blocks.length));
    T.deb=T.deb.filter(b=>{b.vy+=.6;b.dy+=b.vy;const y=sy(b.lvl)+b.dy;x.globalAlpha=.85;rect(b.lvl,b.x,b.w,y);x.globalAlpha=1;return y<H+60});
    if(T.flash>0){const tb=T.blocks[T.blocks.length-1];x.strokeStyle=`rgba(255,255,255,${T.flash})`;x.lineWidth=3;x.strokeRect(tb.x-2,sy(T.blocks.length-1)-2,tb.w+4,BH+2);T.flash-=.05}
    RAF=requestAnimationFrame(loop);
  };
  loop();
}

/* ---------- 🎨 OCCHIO DI FALCO ---------- */
function occhioStart(){
  const O={L:1,t:60};G=O;
  screen({top:soloTop('occhio'),body:`<div class="hud"><span>Livello <b id="ol">1</b></span><span id="ot">60</span>${hudBest('occhio')}</div>
   <div class="tbar2"><i id="ob"></i></div><div class="ogrid" id="og"></div><p class="center muted">Tocca il quadrato più chiaro. Se sei veloce guadagni 1 secondo, se sbagli ne perdi 3.</p>`});
  const draw=()=>{const n=Math.min(8,2+Math.floor(O.L/2)),h=Math.floor(Math.random()*360),s=55+Math.random()*25,l=42+Math.random()*12,dl=Math.max(3.5,26-O.L*1.4),odd=Math.floor(Math.random()*n*n),g=$('#og');
    O.ts=Date.now();g.style.gridTemplateColumns=`repeat(${n},1fr)`;g.innerHTML=Array.from({length:n*n},(_,i)=>`<button aria-label="Quadrato" style="background:hsl(${h},${s.toFixed(0)}%,${(i==odd?l+dl:l).toFixed(1)}%)" data-o="${i==odd?1:0}"></button>`).join('')};
  $('#og').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b||O.t<=0)return;e.preventDefault();
    if(b.dataset.o=='1'){if(Date.now()-O.ts<1300&&O.L>1){O.t=Math.min(60,O.t+1);floatTxt(b,'⚡ +1s',true)}O.L++;$('#ol').textContent=O.L;beep(600+O.L*25,.05,.1,'triangle');vib(10);draw()}
    else{O.t=Math.max(0,O.t-3);shake($('#og'));beep(180,.15,.15,'sawtooth');vib(80)}});
  draw();let last=Date.now();
  TI=setInterval(()=>{const now=Date.now();O.t-=(now-last)/1000;last=now;const b=$('#ob');if(b){b.style.width=Math.max(0,O.t/60*100)+'%';b.classList.toggle('low',O.t<10);$('#ot').textContent='⏱ '+Math.max(0,Math.ceil(O.t))}
    if(O.t<=0){clearInterval(TI);const v=O.L-1;soloOver('occhio',v,v>=22?'Vista da aquila 🦅':v>=14?'Occhio allenato 👀':'Serve più concentrazione')}},100);
}

/* ---------- 😈 ACCHIAPPA IL DIAVOLETTO ---------- */
function talpaStart(){
  const P={sc:0,holes:Array(9).fill(null),next:0,st:Date.now()};G=P;
  screen({top:soloTop('talpa'),body:`<div class="hud"><span>Punti <b id="ps">0</b></span><span id="pt">⏱ 30</span>${hudBest('talpa')}</div>
   <div class="holes" id="hs">${Array.from({length:9},(_,i)=>`<button class="hole" id="h${i}" aria-label="Buco"><span></span></button>`).join('')}</div>
   <p class="center muted">😈 +1 · 🍑 +3 · 👑 +5 · ⏱️ +3 secondi · 💣 −3</p><p class="center" id="pc" style="min-height:24px;margin:0;font-weight:600;color:var(--ac2)"></p>`});
  const ITEMS=[['😈',1,.6],['🍑',3,.1],['💣',-3,.2],['👑',5,.05],['⏱️',0,.05]];P.cb=0;
  const set=(i,it)=>{P.holes[i]=it;const h=$('#h'+i);if(!h)return;if(it)h.firstChild.textContent=it.e;h.classList.toggle('up',!!it)};
  $('#hs').addEventListener('pointerdown',e=>{const b=e.target.closest('.hole');if(!b)return;e.preventDefault();const i=+b.id.slice(1),it=P.holes[i];if(!it)return;
    if(it.v<0)P.cb=0;else P.cb++;const mu=it.v>0&&P.cb>=5?2:1,pt=it.v*mu;if(it.e=='⏱️')P.st+=3000;P.sc=Math.max(0,P.sc+pt);$('#ps').textContent=P.sc;floatTxt(b,it.e=='⏱️'?'+3s':(pt>0?'+':'')+pt+(mu>1?' ×2':''),it.v>=0);set(i,null);b.classList.remove('hit');void b.offsetWidth;b.classList.add('hit');{const c=$('#pc');if(c)c.textContent=P.cb>=5?'🔥 Serie ×2':P.cb>=2?'Serie '+P.cb:''}
    if(it.v<0){beep(150,.25,.2,'sawtooth');vib([60,40,60]);shake($('#hs'))}else{beep(it.v>1?1200:800,.06,.12,'triangle');vib(15)}});
  TI=setInterval(()=>{const now=Date.now(),el=(now-P.st)/1000,left=Math.max(0,30-el),t=$('#pt');if(t)t.textContent='⏱ '+Math.ceil(left);
    P.holes.forEach((h,i)=>{if(h&&now>h.until)set(i,null)});
    if(now>=P.next){const free=P.holes.map((h,i)=>h?-1:i).filter(i=>i>=0);
      if(free.length){let r=Math.random(),it=ITEMS[0];for(const c of ITEMS){if(r<c[2]){it=c;break}r-=c[2]}set(pick(free),{e:it[0],v:it[1],until:now+Math.max(560,1150-el*20)*(it[0]=='👑'?.7:1)})}
      P.next=now+Math.max(380,850-el*16)}
    if(left<=0){clearInterval(TI);soloOver('talpa',P.sc,P.sc>=40?'Mani velocissime 🔥':P.sc>=25?'Bel colpo d\'occhio':'I diavoletti ringraziano 😈')}},50);
}

/* ---------- 🔢 2048 ---------- */
function g2048Start(){
  const Z={b:Array(16).fill(0),sc:0,won:false,un:2,prev:null};G=Z;
  screen({top:soloTop('g2048'),body:`<div class="hud"><span>Punti <b id="zs">0</b></span>${hudBest('g2048')}</div>
   <div class="zboard" id="zb"></div><p class="center muted">Scorri con il dito: i numeri uguali si uniscono.</p>`,
   foot:`<div class="row2"><button class="btn sec" id="zu" disabled onclick="G.undo&&G.undo()">↩️ Annulla (2)</button><button class="btn sec" onclick="g2048Start()">🔄 Ricomincia</button></div>`});
  const ub=()=>{const u=$('#zu');if(u){u.textContent='↩️ Annulla ('+Z.un+')';u.disabled=!Z.un||!Z.prev}};Z.undo=()=>{if(!Z.un||!Z.prev)return;clearTimeout(TB);Z.b=Z.prev.b;Z.sc=Z.prev.sc;Z.prev=null;Z.un--;render();ub();beep(400,.06,.1,'triangle')};
  const add=()=>{const f=Z.b.map((v,i)=>v?-1:i).filter(i=>i>=0);if(!f.length)return -1;const i=pick(f);Z.b[i]=Math.random()<.9?2:4;return i};
  const render=(nw,mg)=>{$('#zb').innerHTML=Z.b.map((v,i)=>`<div class="z${v?' z'+(v>2048?'big':v):''}${i===nw?' n':''}${mg&&mg.has(i)?' m':''}">${v||''}</div>`).join('');$('#zs').textContent=Z.sc};
  const canMove=()=>Z.b.some((v,i)=>!v||(i%4<3&&v==Z.b[i+1])||(i<12&&v==Z.b[i+4]));
  const move=dir=>{
    const lines=[];for(let k=0;k<4;k++){let l=dir=='L'||dir=='R'?[0,1,2,3].map(c=>k*4+c):[0,1,2,3].map(r=>r*4+k);if(dir=='R'||dir=='D')l=l.reverse();lines.push(l)}
    let moved=false;const mg=new Set(),p0={b:Z.b.slice(),sc:Z.sc};
    lines.forEach(l=>{const vals=l.map(i=>Z.b[i]).filter(v=>v),out=[];let j=0;
      while(j<vals.length){if(j+1<vals.length&&vals[j]==vals[j+1]){out.push(vals[j]*2);Z.sc+=vals[j]*2;mg.add(l[out.length-1]);j+=2}else{out.push(vals[j]);j++}}
      l.forEach((i,p)=>{const v=out[p]||0;if(Z.b[i]!==v)moved=true;Z.b[i]=v})});
    if(!moved){Z.sc=p0.sc;return}Z.prev=p0;const nw=add();render(nw,mg);ub();
    if(mg.size){beep(500+Math.min(800,Math.log2(Math.max(...[...mg].map(i=>Z.b[i])))*60),.05,.1,'triangle');vib(10)}
    if(!Z.won&&Z.b.some(v=>v>=2048)){Z.won=true;confetti();toast('2048! Puoi continuare per fare più punti')}
    if(!canMove())TB=setTimeout(()=>soloOver('g2048',Z.sc,'Tessera più alta: '+Math.max(...Z.b)),700);
  };
  const zb=$('#zb');let sx=0,sy=0,act=false;
  zb.addEventListener('pointerdown',e=>{e.preventDefault();sx=e.clientX;sy=e.clientY;act=true});
  zb.addEventListener('pointerup',e=>{if(!act)return;act=false;const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;move(Math.abs(dx)>Math.abs(dy)?(dx>0?'R':'L'):(dy>0?'D':'U'))});
  window.onkeydown=e=>{const m={ArrowLeft:'L',ArrowRight:'R',ArrowUp:'U',ArrowDown:'D'}[e.key];if(m&&G===Z){e.preventDefault();move(m)}};
  add();add();render();
  Z.move=move; // usato dai test
}

/* ---------- 🧠 MEMORY ---------- */
function memStart(){
  const EM=shuf(['🍒','🍑','🍆','🌶️','🍷','💋','🔥','😈','🎲','💎','🍓','🥂']).slice(0,8);
  const M={cards:shuf(EM.concat(EM)),open:[],done:new Set(),moves:0,lock:false,st:0};G=M;
  screen({top:soloTop('memory'),body:`<div class="hud"><span>Mosse <b id="mm">0</b></span><span id="mt">⏱ 0:00</span>${hudBest('memory')}</div>
   <div class="mgrid" id="mg">${M.cards.map((c,i)=>`<button class="mc" id="m${i}" aria-label="Carta"><span class="mi"><span class="mf">?</span><span class="mb">${c}</span></span></button>`).join('')}</div>
   <p class="center muted">Gira due carte: se sono uguali restano scoperte.</p>`});
  const t=()=>{const s=Math.floor((Date.now()-M.st)/1000),e=$('#mt');if(e)e.textContent='⏱ '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
  $('#mg').addEventListener('pointerdown',e=>{const b=e.target.closest('.mc');if(!b)return;e.preventDefault();const i=+b.id.slice(1);
    if(M.lock||M.done.has(i)||M.open.includes(i))return;
    if(!M.st){M.st=Date.now();TI=setInterval(t,500)}
    b.classList.add('o');M.open.push(i);beep(700,.03,.06);
    if(M.open.length<2)return;
    M.moves++;$('#mm').textContent=M.moves;const [a,c]=M.open;
    if(M.cards[a]===M.cards[c]){M.done.add(a);M.done.add(c);M.open=[];[a,c].forEach(k=>$('#m'+k).classList.add('d'));tune([660,880]);vib(15);
      if(M.done.size==16){const s=Math.round((Date.now()-M.st)/1000);TB=setTimeout(()=>soloOver('memory',M.moves,'Finito in '+s+' secondi'+(M.moves<=12?' · memoria di ferro 🧠':'')),700)}}
    else{M.lock=true;[a,c].forEach(k=>$('#m'+k).classList.add('no'));TB=setTimeout(()=>{[a,c].forEach(k=>{const el=$('#m'+k);if(el)el.classList.remove('o','no')});M.open=[];M.lock=false},750)}
  });
}

/* ---------- ⚡ RIFLESSI ---------- */
function riflStart(){
  const R={i:0,res:[],state:'idle',t0:0};G=R;
  screen({top:soloTop('riflessi'),body:`<div class="hud"><span>Prova <b id="ri">1</b>/5</span>${hudBest('riflessi')}</div>
   <button class="rpad wait" id="rp"><b id="rt">Tocca per iniziare</b><small id="rs">Quando lo schermo diventa verde, tocca il più veloce possibile</small></button>
   <div class="rlist" id="rl"></div>`});
  const pad=$('#rp'),txt=(a,b)=>{$('#rt').textContent=a;$('#rs').textContent=b};
  const arm=()=>{R.state='wait';pad.className='rpad red';txt('Aspetta il verde…','Non toccare ancora');const d=1500+Math.random()*2500;
    /* ogni tanto una finta: lo schermo cambia colore ma non è verde */
    if(R.i>0&&Math.random()<.45){R.tf=setTimeout(()=>{if(G!==R||R.state!='wait')return;pad.className='rpad fake';txt('Non ancora!','È una finta');beep(520,.05,.08);R.tf=setTimeout(()=>{if(G===R&&R.state=='wait'){pad.className='rpad red';txt('Aspetta il verde…','Non toccare ancora')}},430)},450+Math.random()*(d-1050))}
    TB=setTimeout(()=>{R.state='go';R.t0=performance.now();pad.className='rpad green';txt('TOCCA!','');beep(1000,.05,.1)},d)};
  pad.addEventListener('pointerdown',e=>{e.preventDefault();
    if(R.state=='idle'||R.state=='show')return arm();
    if(R.state=='wait'){clearTimeout(TB);clearTimeout(R.tf);R.state='show';pad.className='rpad wait';txt('Troppo presto! 😅','Tocca per riprovare questa prova');vib(80);beep(180,.2,.15,'sawtooth');return}
    if(R.state!='go')return;
    const ms=Math.round(performance.now()-R.t0);R.res.push(ms);R.i++;vib(20);$('#rl').innerHTML=R.res.map(v=>`<span>${v} ms</span>`).join('');
    if(R.i>=5){const avg=Math.round(R.res.reduce((a,b)=>a+b,0)/5);R.state='end';txt(avg+' ms','Media delle 5 prove');
      TB=setTimeout(()=>soloOver('riflessi',avg,avg<220?'Riflessi da pilota di Formula 1 🏎️':avg<280?'Ottimo, sei sveglio ⚡':avg<350?'Nella media':'Hai bevuto troppo? 🍺'),900);return}
    $('#ri').textContent=R.i+1;R.state='show';pad.className='rpad wait';txt(ms+' ms','Tocca per la prossima prova');
  });
}
