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
 {k:'torre',e:'🧱',t:'Torre',u:'piani',hi:true,d:'Impila i blocchi al momento giusto e costruisci più in alto che puoi.',how:'Il blocco scorre avanti e indietro: tocca lo schermo per farlo cadere. Quello che sporge viene tagliato. Tre incastri perfetti di fila lo fanno ricrescere. Ogni 8 piani arriva un blocco d\'oro: se lo centri la torre torna larga e ricevi uno 🛡️ scudo che perdona un blocco mancato. Dal piano 10 alcuni blocchi sono veloci o cambiano passo.'},
 {k:'occhio',e:'🎨',t:'Occhio di falco',u:'livelli',hi:true,d:'Trova la casella diversa: colore, forma, emoji. Hai 60 secondi.',how:'Hai 60 secondi. In ogni griglia una casella è diversa dalle altre: più chiara, di un\'altra tinta, di un\'altra forma, un\'emoji quasi uguale o una freccia storta. Toccala. A ogni livello le caselle aumentano e la differenza si riduce. Se rispondi in fretta guadagni 1 secondo, ogni errore ne costa 3.'},
 {k:'talpa',e:'😈',t:'Acchiappa il diavoletto',u:'punti',hi:true,d:'Colpisci i diavoletti che spuntano dai buchi, evita le bombe.',how:'Hai 30 secondi. 😈 vale 1 punto, 🍑 vale 3, 👑 vale 5 ma scappa subito, ⏱️ regala 3 secondi, 💣 ne toglie 3. 👹 è il capo: servono tre colpi e vale 8. Cinque colpi buoni di fila raddoppiano i punti, e negli ultimi 8 secondi scatta la frenesia: tutto vale doppio.'},
 {k:'g2048',e:'🔢',t:'2048',u:'punti',hi:true,d:'Scorri e unisci i numeri uguali fino ad arrivare a 2048.',how:'Scorri con il dito in una direzione: tutte le tessere si spostano. Due tessere uguali che si toccano diventano una sola, col doppio del valore. Perdi quando la griglia è piena e non ci sono più mosse. Hai due «Annulla» per partita. Tre tavole: 3×3 lampo, 4×4 classica (quella delle medaglie) e 5×5 grande.'},
 {k:'memory',e:'🧠',t:'Memory',u:'livelli',hi:true,d:'Trova le coppie, livello dopo livello, senza finire i cuori.',how:'All\'inizio le carte si mostrano per un attimo: memorizzale. Poi gira due carte alla volta: se sono uguali restano scoperte, se sbagli perdi un ❤️. Ogni livello ha più carte e meno cuori. Dal livello 7 ogni errore scambia di posto due carte coperte.'},
 {k:'riflessi',e:'⚡',t:'Riflessi',u:'ms',hi:false,d:'Tocca appena lo schermo diventa verde. Quanto sei veloce?',how:'Cinque prove, conta la media in millisecondi: più basso è, meglio è. In tre prove lo schermo rosso diventa verde: tocca subito, ma occhio alle finte arancioni. In due prove compare un pallino verde in un punto a caso: devi toccare proprio quello. Se tocchi troppo presto ripeti la prova.'}
];
const SG={};SOLO.forEach(g=>SG[g.k]=g);
SG.g2048_3={k:'g2048_3',e:'🔢',t:'2048 Lampo 3×3',u:'punti',hi:true};SG.g2048_5={k:'g2048_5',e:'🔢',t:'2048 Grande 5×5',u:'punti',hi:true};
/* Medaglie: soglie di bronzo, argento e oro per ogni minigioco */
const SMD={torre:[8,15,25],occhio:[10,16,22],talpa:[25,45,70],g2048:[2000,6000,15000],memory:[3,6,9],riflessi:[400,330,280]},SMI=['','🥉','🥈','🥇'];
function soloMedal(k,v){const m=SMD[k];if(!m)return 0;if(v===undefined)v=bestOf(k);if(v==null)return 0;return m.filter(t=>SG[k].hi?v>=t:v<=t).length}
const soloMedals=()=>Object.keys(SMD).reduce((s,k)=>s+soloMedal(k),0);
function soloMedRow(k){const m=SMD[k];if(!m)return '';const n=soloMedal(k);return `<div class="smed">${m.map((t,i)=>`<span class="${i<n?'on':''}"><b>${SMI[i+1]}</b>${SG[k].hi?'':'≤ '}${t}<small>${SG[k].u}</small></span>`).join('')}</div>`}
/* Il Memory ora conta i livelli: il vecchio record in mosse non vale più */
function soloMig(){if(!S.mem2){S.mem2=1;if(S.best)delete S.best.memory;save()}}
/* Sfida del giorno: un minigioco e un traguardo, uguali per tutti. Farla ogni giorno allunga la serie */
const soloDayN=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
function soloDay(){const id=soloDayN(),K=Object.keys(SMD),k=K[id%K.length],m=SMD[k],f=((id*7)%5)/4;return {id,k,t:Math.round(m[0]+(m[1]-m[0])*(.35+.65*f))}}
function soloDayTry(k,v){const D=soloDay(),st=S.sday=S.sday||{id:0,n:0};if(k!=D.k||st.id==D.id||!(SG[k].hi?v>=D.t:v<=D.t))return false;st.n=st.id==D.id-1?st.n+1:1;st.id=D.id;st.top=Math.max(st.top||0,st.n);save();return true}
function soloDayCard(){soloMig();const D=soloDay(),g=SG[D.k],st=S.sday||{id:0,n:0},ok=st.id==D.id,n=ok||st.id==D.id-1?st.n:0;
  return `<button class="sday${ok?' ok':''}" onclick="soloIntro('${D.k}')"><b>${ok?'✅':'🎯'}</b><span><strong>Sfida di oggi: ${g.t}</strong><small>${ok?'Fatta! Torna domani per la prossima.':(g.hi?'Arriva a ':'Scendi sotto ')+D.t+' '+g.u}</small></span><em>${n?'🔥 '+n:''}<small>${soloMedals()}/18 🏅</small></em></button>`}
const bestOf=k=>(S.best||{})[k];
function soloRecord(k,v){S.best=S.best||{};const g=SG[k],b=S.best[k],rec=b==null||(g.hi?v>b:v<b);if(rec){S.best[k]=v;save()}return rec}
const soloTop=k=>({title:SG[k].e+' '+SG[k].t.replace(/ (Lampo|Grande).*/,'')});
function hudBest(k){const b=bestOf(k);return `<span>Record <b>${b==null?'—':b}</b></span>`}

function soloIntro(k){
  if(k=='cripta')return dunMenu();
  if(k=='gdr')return rgStart();
  if(k=='cubetto')return cubMap();
  if(k=='notte'&&!S.ok)return gate("soloIntro('notte')");HSEC='solo';
  stopAll();CUR=null;INGAME=false;SER=null;closeSheets();soloMig();
  const g=SG[k],b=bestOf(k),D=soloDay(),dd=D.k==k&&(S.sday||{}).id!=D.id;
  screen({top:{title:''},body:`<div class="hero sm"><div class="logo">${g.e}</div><h1>${g.t}</h1><p class="sub">${g.d}</p></div>
   <section class="card"><h3 class="cap">Come si gioca</h3><p style="margin:0;font-size:16.5px">${g.how}</p></section>
   <section class="card center"><p class="cap" style="margin-bottom:4px">Il tuo record</p><div class="word" style="font-size:38px">${b==null?'—':b+' <small class="unit">'+g.u+'</small>'}</div>${soloMedRow(k)}</section>${dd?`<section class="card sdc"><b>🎯 Sfida di oggi</b><p>${g.hi?'Arriva a':'Scendi sotto'} <b>${D.t} ${g.u}</b> in una partita.</p></section>`:''}${k=='notte'?notteEndsGrid():''}`,
   foot:`<button class="btn big" onclick="soloStart('${k}')">▶️ Gioca</button>`});
}
function soloStart(k){stopAll();ac();if(/^g2048_/.test(k))return g2048Start(+k.slice(-1));({cripta:dunMenu,gdr:rgStart,cubetto:cubMap,notte:notteStart,torre:torreStart,occhio:occhioStart,talpa:talpaStart,g2048:g2048Start,memory:memStart,riflessi:riflStart})[k]()}
function soloOver(k,v,line){
  stopAll();const g=SG[k],m0=soloMedal(k),rec=soloRecord(k,v),b=bestOf(k),m1=soloMedal(k),day=soloDayTry(k,v),nx=SMD[k]&&m1<3?SMD[k][m1]:null;if(day&&!rec)confetti();
  if(rec){confetti();tune([523,659,784,1047])}else tune([440,392,330]);vib(rec?[40,40,40]:60);
  screen({top:soloTop(k),body:`<div class="center"><div class="logo">${rec?'🏆':g.e}</div><h1>${rec?'Nuovo <span>record!</span>':'Fine partita'}</h1>
    <div class="bigscore">${v}<small>${g.u}</small></div>${line?`<p class="sub">${line}</p>`:''}
    <p class="muted">${rec?'Il tuo miglior risultato di sempre':'Il tuo record: '+b+' '+g.u}</p></div>${m1>m0?`<section class="card rlv"><b>${SMI[m1]} Medaglia ${['','di bronzo','d\'argento','d\'oro'][m1]}!</b></section>`:''}${day?`<section class="card rlv"><b>🎯 Sfida di oggi superata!</b><p>Serie: 🔥 ${S.sday.n} ${S.sday.n==1?'giorno':'giorni'}</p></section>`:''}${nx!=null?`<p class="center muted">${SMI[m1+1]} ${g.hi?'a':'sotto i'} ${nx} ${g.u}</p>`:''}`,
   foot:`<button class="btn big" onclick="soloStart('${k}')">🔁 Rigioca</button><button class="btn sec" onclick="soloShare('${k}',${v},${rec})">📤 Sfida un amico</button>`});
}
function soloShare(k,v,rec){
  const g=SG[k],t=`${g.e} ${g.t}: ${v} ${g.u}${rec?' (nuovo record!)':''}. Riesci a fare meglio? ${SOLO_URL}`;
  if(navigator.share){navigator.share({text:t}).catch(()=>{});return}
  try{navigator.clipboard.writeText(t).then(()=>toast('Copiato! Incollalo su WhatsApp'),()=>toast(t))}catch(e){toast(t)}
}
function shake(el){if(!el)return;el.classList.remove('shake');void el.offsetWidth;el.classList.add('shake')}
function floatTxt(el,txt,good){const r=el.getBoundingClientRect(),f=document.createElement('div');f.className='float'+(good?'':' bad');f.textContent=txt;f.style.left=(r.left+r.width/2)+'px';f.style.top=r.top+'px';document.body.appendChild(f);setTimeout(()=>f.remove(),700)}

/* ---------- 🧱 TORRE (canvas) ----------
   Dal piano 10 i blocchi cambiano passo (veloci o a onda). Ogni 8 piani un
   blocco d'oro: centrato, allarga la torre e regala uno scudo che perdona
   un blocco mancato. */
function torreStart(){
  screen({top:soloTop('torre'),body:`<div class="hud"><span>Piani <b id="ts">0</b></span><span id="tc"></span>${hudBest('torre')}</div>
   <canvas id="cv" class="cv"></canvas><p class="center muted" id="th">Tocca lo schermo per far cadere il blocco</p>`});
  const cv=$('#cv'),W=cv.clientWidth||340,H=cv.clientHeight||480,d=window.devicePixelRatio||1;
  cv.width=W*d;cv.height=H*d;const x=cv.getContext&&cv.getContext('2d');if(!x)return;x.scale(d,d);
  const BH=Math.round(H/17),base=W*.62;
  const T={blocks:[{x:(W-base)/2,w:base}],cur:null,dir:1,sp:W/200,cam:0,deb:[],pt:[],over:false,combo:0,perf:0,sh:0,hue:Math.random()*360,flash:0,t:0,
    stars:Array.from({length:46},()=>[Math.random()*W,Math.random()*H*3,Math.random()*1.6+.5]),cl:Array.from({length:5},(_,i)=>[Math.random()*W,H*.5+i*H*.42,40+Math.random()*50,.15+Math.random()*.25])};G=T;
  const gold=i=>i>0&&i%8==0,say=t=>{const e=$('#tc');if(e)e.textContent=t};
  const newCur=()=>{const n=T.blocks.length,p=T.blocks[n-1],left=n%2==0;T.cur={x:left?-p.w*.2:W-p.w*.8,w:p.w,k:n>=10&&!gold(n)?pick(['','','v','o']):''};T.dir=left?1:-1;const h=$('#th');if(h)h.textContent=gold(n)?'🥇 Blocco d\'oro: centralo per allargare la torre e avere uno scudo':T.cur.k=='v'?'💨 Blocco veloce!':T.cur.k=='o'?'🌊 Blocco a onda: cambia passo':T.sh?'🛡️ Hai uno scudo: perdona un blocco mancato':'Tocca lo schermo per far cadere il blocco'};
  newCur();
  const sy=i=>H-(i+1)*BH+T.cam;
  const spark=(px,py,c,n)=>{for(let i=0;i<n;i++)T.pt.push({x:px,y:py,vx:(Math.random()-.5)*6,vy:-Math.random()*5-1,l:1,c})};
  const drop=()=>{
    if(T.over||!T.cur)return;const p=T.blocks[T.blocks.length-1],c=T.cur,l=Math.max(c.x,p.x),r=Math.min(c.x+c.w,p.x+p.w),ov=r-l,n=T.blocks.length;
    if(ov<=0){T.deb.push({x:c.x,w:c.w,lvl:n,dy:0,vy:0});
      if(T.sh){T.sh=0;T.combo=0;say('🛡️ Lo scudo ti salva!');tune([392,523]);vib(40);return newCur()}
      T.cur=null;T.over=true;beep(150,.35,.2,'sawtooth');vib(120);
      TB=setTimeout(()=>soloOver('torre',n-1,T.perf?T.perf+(T.perf==1?' incastro perfetto':' incastri perfetti'):'Prova a fermarlo quando è allineato'),1000);return}
    if(Math.abs(c.x-p.x)<Math.max(3,W*.012)){
      T.combo++;T.perf++;const nw=Math.min(base,p.w+(T.combo>=3?W*.04:0));T.blocks.push({x:p.x-(nw-p.w)/2,w:nw});T.flash=1;spark(p.x+p.w/2,sy(n),'#fff',10+T.combo*2);
      beep(600+Math.min(8,T.combo)*90,.09,.12,'triangle');vib(15);say(T.combo>1?'Perfetto ×'+T.combo:'Perfetto!');
    }else{
      T.combo=0;say('');
      T.deb.push(c.x<p.x?{x:c.x,w:p.x-c.x,lvl:n,dy:0,vy:0}:{x:r,w:c.x+c.w-r,lvl:n,dy:0,vy:0});
      T.blocks.push({x:l,w:ov});beep(420,.05,.1);
    }
    if(gold(n)){const nb=T.blocks[n];if(ov>=p.w*.8){nb.x=Math.max(0,Math.min(W-base,nb.x+nb.w/2-base/2));nb.w=base;T.flash=1;T.sh=1;spark(nb.x+base/2,sy(n),'#ffd24a',26);tune([659,880,1175]);say('🥇 Torre larga e 🛡️ scudo!')}else say('Blocco d\'oro mancato')}
    $('#ts').textContent=n;T.sp=Math.min(T.sp*1.03,W/55);if(n%10==0){say('🏙️ '+n+' piani!');tune([523,784])}newCur();
  };
  cv.addEventListener('pointerdown',e=>{e.preventDefault();drop()});
  const col=(i,dl)=>gold(i)?`hsl(46,95%,${58+(dl||0)}%)`:`hsl(${(T.hue+i*9)%360},72%,${56+(dl||0)}%)`;
  const rect=(i,bx,bw,y)=>{x.fillStyle=col(i);x.fillRect(bx,y,bw,BH-2);x.fillStyle=col(i,14);x.fillRect(bx,y,bw,4);x.fillStyle='rgba(0,0,0,.18)';x.fillRect(bx,y+BH-6,bw,4);
    /* finestre: qualcuna accesa */
    const ww=BH*.34,gap=BH*.5,nw=Math.floor((bw-gap*.6)/(ww+gap*.5));if(nw>0&&BH>16){const x0=bx+(bw-nw*(ww+gap*.5)+gap*.5)/2;for(let k=0;k<nw;k++){x.fillStyle=(i*7+k*13)%5<2?'rgba(255,240,170,.85)':'rgba(0,0,0,.28)';x.fillRect(x0+k*(ww+gap*.5),y+BH*.32,ww,BH*.36)}}};
  const loop=()=>{
    T.t++;if(T.cur){const k=T.cur.k=='v'?1.38:T.cur.k=='o'?.55+.9*Math.abs(Math.sin(T.t/13)):1;T.cur.x+=T.sp*T.dir*k;const lo=-T.cur.w*.2,hi=W-T.cur.w*.8;if(T.cur.x>hi){T.cur.x=hi;T.dir=-1}if(T.cur.x<lo){T.cur.x=lo;T.dir=1}}
    const tgt=Math.max(0,(T.blocks.length+1)*BH-H*.55);T.cam+=(tgt-T.cam)*.1;
    const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,`hsl(${(T.hue+T.blocks.length*9+180)%360},45%,14%)`);g.addColorStop(1,'#100c1f');x.fillStyle=g;x.fillRect(0,0,W,H);
    {const a=Math.min(1,T.blocks.length/14);x.fillStyle='#fff';for(const s of T.stars){const y=((s[1]+T.cam*.35)%(H*3))-H;if(y>0&&y<H){x.globalAlpha=a*(.35+.5*Math.abs(Math.sin(T.t/40+s[0])));x.fillRect(s[0],y,s[2],s[2])}}x.globalAlpha=1}
    {const my=H*.18-H*1.2+T.cam*.22;if(my>-50&&my<H+50){x.fillStyle='#fff6d8';x.beginPath();x.arc(W*.8,my,26,0,7);x.fill();x.fillStyle='rgba(255,246,216,.12)';x.beginPath();x.arc(W*.8,my,46,0,7);x.fill()}}
    for(const c of T.cl){c[0]=(c[0]+c[3])%(W+160);const y=H-c[1]+T.cam*.6;if(y>-40&&y<H+40){x.fillStyle='rgba(255,255,255,.1)';x.beginPath();x.ellipse(c[0]-80,y,c[2],c[2]*.32,0,0,7);x.ellipse(c[0]-80+c[2]*.5,y+6,c[2]*.7,c[2]*.26,0,0,7);x.fill()}}
    T.blocks.forEach((b,i)=>{const y=sy(i);if(y<H&&y>-BH)rect(i,b.x,b.w,y)});
    if(T.cur){const y=sy(T.blocks.length);x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=2;x.beginPath();x.moveTo(T.cur.x+T.cur.w/2,0);x.lineTo(T.cur.x+T.cur.w/2,y);x.stroke();rect(T.blocks.length,T.cur.x,T.cur.w,y)}
    T.deb=T.deb.filter(b=>{b.vy+=.6;b.dy+=b.vy;const y=sy(b.lvl)+b.dy;x.globalAlpha=.85;rect(b.lvl,b.x,b.w,y);x.globalAlpha=1;return y<H+60});
    T.pt=T.pt.filter(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.3;p.l-=.035;x.globalAlpha=Math.max(0,p.l);x.fillStyle=p.c;x.fillRect(p.x,p.y,3,3);x.globalAlpha=1;return p.l>0});
    if(T.flash>0){const tb=T.blocks[T.blocks.length-1];x.strokeStyle=`rgba(255,255,255,${T.flash})`;x.lineWidth=3;x.strokeRect(tb.x-2,sy(T.blocks.length-1)-2,tb.w+4,BH+2);T.flash-=.05}
    if(T.sh){x.font='20px serif';x.fillText('🛡️',10,28)}
    RAF=requestAnimationFrame(loop);
  };
  loop();
}

/* ---------- 🎨 OCCHIO DI FALCO ----------
   Cinque prove che si alternano: più chiaro, altra tinta, forma diversa,
   emoji diversa, freccia storta. */
const OCP=[['😀','😃'],['🙂','🙃'],['😈','👿'],['🍑','🍎'],['🍒','🍓'],['🌝','🌚'],['😏','😒'],['🔒','🔓'],['🍺','🍻'],['👍','👎'],['🐱','😺'],['🌶️','🥕'],['💋','👄'],['🥂','🍾']];
const OCT={luce:'Trova il quadrato più chiaro',tinta:'Trova il colore diverso',forma:'Trova la forma diversa',emoji:'Trova l\'emoji diversa',gira:'Trova la freccia storta'};
function occhioStart(){
  const O={L:1,t:60,k:'luce'};G=O;
  screen({top:soloTop('occhio'),body:`<div class="hud"><span>Livello <b id="ol">1</b></span><span id="ot">60</span>${hudBest('occhio')}</div>
   <div class="tbar2"><i id="ob"></i></div><p class="center okind" id="ok"></p><div class="ogrid" id="og"></div><p class="center muted">Se sei veloce guadagni 1 secondo, se sbagli ne perdi 3.</p>`});
  const draw=()=>{const L=O.L,n=Math.min(8,2+Math.floor(L/2)),h=Math.floor(Math.random()*360),s=55+Math.random()*25,l=42+Math.random()*12,odd=Math.floor(Math.random()*n*n),g=$('#og');
    const k=O.k=L<3?'luce':pick(L<6?['luce','emoji','tinta']:['luce','emoji','tinta','forma','gira']),c=`hsl(${h},${s.toFixed(0)}%,${l.toFixed(1)}%)`;let cell;
    if(k=='luce'){const dl=Math.max(3.5,26-L*1.4);cell=o=>`style="background:hsl(${h},${s.toFixed(0)}%,${(o?l+dl:l).toFixed(1)}%)"`}
    else if(k=='tinta'){const dh=Math.max(9,70-L*3.6)*(Math.random()<.5?-1:1);cell=o=>`style="background:hsl(${o?h+dh:h},${s.toFixed(0)}%,${l.toFixed(1)}%)"`}
    else if(k=='forma'){const a=16,b=Math.min(50,a+Math.max(9,40-L*1.6));cell=o=>`style="background:${c};border-radius:${o?b:a}%"`}
    else if(k=='gira'){const r=Math.floor(Math.random()*4)*90,dr=Math.max(14,62-L*2.6)*(Math.random()<.5?-1:1);cell=o=>`class="oe" style="background:${c}"><i style="transform:rotate(${o?r+dr:r}deg)">➤</i`}
    else{const p=pick(OCP),sw=Math.random()<.5;cell=o=>`class="oe"><i>${p[o^sw?1:0]}</i`}
    O.ts=Date.now();$('#ok').textContent=OCT[k];g.style.gridTemplateColumns=`repeat(${n},1fr)`;g.style.setProperty('--of',Math.max(15,Math.round(150/n))+'px');
    g.innerHTML=Array.from({length:n*n},(_,i)=>`<button aria-label="Casella" data-o="${i==odd?1:0}" ${cell(i==odd)}></button>`).join('')};
  $('#og').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b||O.t<=0)return;e.preventDefault();
    if(b.dataset.o=='1'){if(Date.now()-O.ts<1300&&O.L>1){O.t=Math.min(60,O.t+1);floatTxt(b,'⚡ +1s',true)}O.L++;$('#ol').textContent=O.L;beep(600+Math.min(30,O.L)*25,.05,.1,'triangle');vib(10);draw()}
    else{O.t=Math.max(0,O.t-3);shake($('#og'));beep(180,.15,.15,'sawtooth');vib(80);floatTxt(b,'−3s',false)}});
  draw();let last=Date.now();
  TI=setInterval(()=>{const now=Date.now();O.t-=(now-last)/1000;last=now;const b=$('#ob');if(b){b.style.width=Math.max(0,O.t/60*100)+'%';b.classList.toggle('low',O.t<10);$('#ot').textContent='⏱ '+Math.max(0,Math.ceil(O.t))}
    if(O.t<=0){clearInterval(TI);const v=O.L-1;soloOver('occhio',v,v>=22?'Vista da aquila 🦅':v>=14?'Occhio allenato 👀':'Serve più concentrazione')}},100);
}

/* ---------- 😈 ACCHIAPPA IL DIAVOLETTO ----------
   Serie di colpi buoni, corona, orologio, un boss da tre colpi e la
   frenesia finale a punti doppi. */
function talpaStart(){
  const P={sc:0,holes:Array(9).fill(null),next:0,st:Date.now(),cb:0,bs:9,fz:false};G=P;
  screen({top:soloTop('talpa'),body:`<div class="hud"><span>Punti <b id="ps">0</b></span><span id="pt">⏱ 30</span>${hudBest('talpa')}</div>
   <div class="holes" id="hs">${Array.from({length:9},(_,i)=>`<button class="hole" id="h${i}" aria-label="Buco"><span></span></button>`).join('')}</div>
   <p class="center" id="pc" style="min-height:26px;margin:0;font-weight:700;color:var(--ac2)"></p><p class="center muted">😈 +1 · 🍑 +3 · 👑 +5 · 👹 tre colpi, +8 · ⏱️ +3 s · 💣 −3</p>`});
  const ITEMS=[['😈',1,.6],['🍑',3,.1],['💣',-3,.2],['👑',5,.05],['⏱️',0,.05]];
  const set=(i,it)=>{P.holes[i]=it;const h=$('#h'+i);if(!h)return;if(it)h.firstChild.textContent=it.e;h.classList.toggle('up',!!it);h.classList.toggle('big',!!(it&&it.hp))};
  const info=()=>{const c=$('#pc');if(c)c.textContent=P.fz?'🔥 FRENESIA: punti doppi!':P.cb>=5?'🔥 Serie ×2':P.cb>=2?'Serie '+P.cb:''};
  $('#hs').addEventListener('pointerdown',e=>{const b=e.target.closest('.hole');if(!b)return;e.preventDefault();const i=+b.id.slice(1),it=P.holes[i];if(!it)return;
    b.classList.remove('hit');void b.offsetWidth;b.classList.add('hit');
    if(it.hp>1){it.hp--;it.until+=350;beep(300+it.hp*80,.05,.12,'square');vib(15);return floatTxt(b,'💢',true)}
    if(it.v<0)P.cb=0;else P.cb++;const mu=it.v>0?(P.cb>=5?2:1)*(P.fz?2:1):1,pt=it.v*mu;if(it.e=='⏱️')P.st+=3000;
    P.sc=Math.max(0,P.sc+pt);$('#ps').textContent=P.sc;floatTxt(b,it.e=='⏱️'?'+3s':(pt>0?'+':'')+pt+(mu>1?' ×'+mu:''),it.v>=0);set(i,null);info();
    if(it.v<0){beep(150,.25,.2,'sawtooth');vib([60,40,60]);shake($('#hs'))}else{beep(it.v>1?1200:800+Math.min(10,P.cb)*30,.06,.12,'triangle');vib(15)}});
  TI=setInterval(()=>{const now=Date.now(),el=(now-P.st)/1000,left=Math.max(0,30-el),t=$('#pt');if(t)t.textContent='⏱ '+Math.ceil(left);
    if(!P.fz&&left<8&&left>0){P.fz=true;info();tune([523,659,784,1047]);const h=$('#hs');if(h)h.classList.add('fz')}
    P.holes.forEach((h,i)=>{if(h&&now>h.until)set(i,null)});
    if(now>=P.next){const free=P.holes.map((h,i)=>h?-1:i).filter(i=>i>=0);
      if(free.length){if(el>P.bs){P.bs=el+9;set(pick(free),{e:'👹',v:8,hp:3,until:now+2300})}
        else{let r=Math.random(),it=ITEMS[0];for(const c of ITEMS){if(r<c[2]){it=c;break}r-=c[2]}set(pick(free),{e:it[0],v:it[1],until:now+Math.max(560,1150-el*20)*(it[0]=='👑'?.7:1)})}}
      P.next=now+Math.max(P.fz?260:380,850-el*16)*(P.fz?.7:1)}
    if(left<=0){clearInterval(TI);soloOver('talpa',P.sc,P.sc>=70?'Mani velocissime 🔥':P.sc>=40?'Bel colpo d\'occhio':'I diavoletti ringraziano 😈')}},50);
}

/* ---------- 🔢 2048 ----------
   Tre tavole: 3×3 lampo, 4×4 classica (quella del record e delle medaglie),
   5×5 grande. Due «Annulla» per partita. */
const Z48={3:['Lampo 3×3','g2048_3'],4:['Classico 4×4','g2048'],5:['Grande 5×5','g2048_5']};
function g2048Start(n){
  n=Z48[n]?n:4;const key=Z48[n][1],Z={n,b:Array(n*n).fill(0),sc:0,won:false,un:2,prev:null};G=Z;
  screen({top:soloTop('g2048'),body:`<div class="zmode">${[3,4,5].map(k=>`<button class="${k==n?'on':''}" onclick="g2048Start(${k})">${Z48[k][0]}</button>`).join('')}</div><div class="hud"><span>Punti <b id="zs">0</b></span>${hudBest(key)}</div>
   <div class="zboard" id="zb" style="grid-template-columns:repeat(${n},1fr);grid-template-rows:repeat(${n},1fr);--zf:${n==5?21:n==3?36:28}px"></div><p class="center muted">Scorri con il dito: i numeri uguali si uniscono.</p>`,
   foot:`<div class="row2"><button class="btn sec" id="zu" disabled onclick="G.undo&&G.undo()">↩️ Annulla (2)</button><button class="btn sec" onclick="g2048Start(${n})">🔄 Ricomincia</button></div>`});
  const ub=()=>{const u=$('#zu');if(u){u.textContent='↩️ Annulla ('+Z.un+')';u.disabled=!Z.un||!Z.prev}};
  const add=()=>{const f=Z.b.map((v,i)=>v?-1:i).filter(i=>i>=0);if(!f.length)return -1;const i=pick(f);Z.b[i]=Math.random()<.9?2:4;return i};
  const render=(nw,mg)=>{$('#zb').innerHTML=Z.b.map((v,i)=>`<div class="z${v?' z'+(v>2048?'big':v):''}${i===nw?' n':''}${mg&&mg.has(i)?' m':''}">${v||''}</div>`).join('');$('#zs').textContent=Z.sc};
  Z.undo=()=>{if(!Z.un||!Z.prev)return;clearTimeout(TB);Z.b=Z.prev.b;Z.sc=Z.prev.sc;Z.prev=null;Z.un--;render();ub();beep(400,.06,.1,'triangle')};
  const canMove=()=>Z.b.some((v,i)=>!v||(i%n<n-1&&v==Z.b[i+1])||(i<n*n-n&&v==Z.b[i+n]));
  const ix=Array.from({length:n},(_,i)=>i);
  const move=dir=>{
    const lines=[];for(let k=0;k<n;k++){let l=dir=='L'||dir=='R'?ix.map(c=>k*n+c):ix.map(r=>r*n+k);if(dir=='R'||dir=='D')l=l.reverse();lines.push(l)}
    let moved=false;const mg=new Set(),p0={b:Z.b.slice(),sc:Z.sc};
    lines.forEach(l=>{const vals=l.map(i=>Z.b[i]).filter(v=>v),out=[];let j=0;
      while(j<vals.length){if(j+1<vals.length&&vals[j]==vals[j+1]){out.push(vals[j]*2);Z.sc+=vals[j]*2;mg.add(l[out.length-1]);j+=2}else{out.push(vals[j]);j++}}
      l.forEach((i,p)=>{const v=out[p]||0;if(Z.b[i]!==v)moved=true;Z.b[i]=v})});
    if(!moved){Z.sc=p0.sc;return}Z.prev=p0;const nw=add();render(nw,mg);ub();
    if(mg.size){beep(500+Math.min(800,Math.log2(Math.max(...[...mg].map(i=>Z.b[i])))*60),.05,.1,'triangle');vib(10)}
    const goal=n==3?256:2048;if(!Z.won&&Z.b.some(v=>v>=goal)){Z.won=true;confetti();toast(goal+'! Puoi continuare per fare più punti')}
    if(!canMove())TB=setTimeout(()=>{if(G===Z&&!canMove())soloOver(key,Z.sc,'Tessera più alta: '+Math.max(...Z.b))},Z.un&&Z.prev?1600:700);
  };
  const zb=$('#zb');let sx=0,sy=0,act=false;
  zb.addEventListener('pointerdown',e=>{e.preventDefault();sx=e.clientX;sy=e.clientY;act=true});
  zb.addEventListener('pointerup',e=>{if(!act)return;act=false;const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;move(Math.abs(dx)>Math.abs(dy)?(dx>0?'R':'L'):(dy>0?'D':'U'))});
  window.onkeydown=e=>{const m={ArrowLeft:'L',ArrowRight:'R',ArrowUp:'U',ArrowDown:'D'}[e.key];if(m&&G===Z){e.preventDefault();move(m)}};
  add();add();render();
  Z.move=move; // usato dai test
}

/* ---------- 🧠 MEMORY ----------
   A livelli: sempre più carte e sempre meno errori concessi. All'inizio le
   carte si vedono per un attimo; dal livello 7 ogni errore ne scambia due. */
const MEM_E=['🍒','🍑','🍆','🌶️','🍷','💋','🔥','😈','🎲','💎','🍓','🥂','👅','🍌','🦄','💣'];
const memPairs=L=>[4,6,8,10][L-1]||12,memErr=L=>L<=5?[4,6,8,9,10][L-1]:Math.max(5,15-L);
function memStart(L){
  L=L>0?L:1;const np=memPairs(L),EM=shuf(MEM_E).slice(0,np),cols=np<=8?4:np==10?5:4;
  const M={L,cards:shuf(EM.concat(EM)),open:[],done:new Set(),err:memErr(L),lock:true,st:Date.now()};G=M;
  const hearts=()=>{const e=$('#me');if(e){e.textContent='❤️ '+M.err;e.classList.toggle('low',M.err<=2)}};
  screen({top:soloTop('memory'),body:`<div class="hud"><span>Livello <b>${L}</b></span><span id="me" class="mer"></span>${hudBest('memory')}</div>
   <div class="mgrid${np>8?' sm':''}" id="mg" style="grid-template-columns:repeat(${cols},1fr)">${M.cards.map((c,i)=>`<button class="mc o" id="m${i}" aria-label="Carta"><span class="mi"><span class="mf">?</span><span class="mb">${c}</span></span></button>`).join('')}</div>
   <p class="center muted" id="mh">Guardale bene…</p>`});hearts();
  TB=setTimeout(()=>{if(G!==M)return;document.querySelectorAll('.mc').forEach(c=>c.classList.remove('o'));M.lock=false;$('#mh').textContent=L>=7?'Ogni errore scambia di posto due carte coperte.':'Trova le coppie: ogni errore costa un ❤️.'},Math.max(900,2300-L*130)+np*90);
  const swap=()=>{const f=M.cards.map((_,i)=>i).filter(i=>!M.done.has(i));if(f.length<4)return;const [a,b]=shuf(f);[M.cards[a],M.cards[b]]=[M.cards[b],M.cards[a]];[a,b].forEach(i=>{const el=$('#m'+i);el.querySelector('.mb').textContent=M.cards[i];el.classList.remove('sw');void el.offsetWidth;el.classList.add('sw')})};
  $('#mg').addEventListener('pointerdown',e=>{const b=e.target.closest('.mc');if(!b)return;e.preventDefault();const i=+b.id.slice(1);
    if(M.lock||M.done.has(i)||M.open.includes(i))return;
    b.classList.add('o');M.open.push(i);beep(700,.03,.06);
    if(M.open.length<2)return;const [a,c]=M.open;
    if(M.cards[a]===M.cards[c]){M.done.add(a);M.done.add(c);M.open=[];[a,c].forEach(k=>$('#m'+k).classList.add('d'));tune([660,880]);vib(15);
      if(M.done.size==M.cards.length){M.lock=true;confetti();tune([523,659,784,1047]);S.best=S.best||{};$('#mh').textContent='🎉 Livello '+L+' superato!';TB=setTimeout(()=>{if(G===M){soloRecord('memory',L);memStart(L+1)}},1300)}}
    else{M.lock=true;M.err--;hearts();vib(40);beep(200,.12,.12,'sawtooth');[a,c].forEach(k=>$('#m'+k).classList.add('no'));
      TB=setTimeout(()=>{if(G!==M)return;[a,c].forEach(k=>{const el=$('#m'+k);if(el)el.classList.remove('o','no')});M.open=[];
        if(M.err<=0)return soloOver('memory',L-1,L>1?'Ti sei fermato al livello '+L:'Riprova: all\'inizio guarda bene dove sono');
        if(L>=7)swap();M.lock=false},750)}
  });
}

/* ---------- ⚡ RIFLESSI ----------
   Cinque prove: tre col verde (con qualche finta arancione) e due col
   bersaglio, un pallino che compare in un punto a caso. */
function riflStart(){
  const R={i:0,res:[],state:'idle',t0:0,tg:false};G=R;
  screen({top:soloTop('riflessi'),body:`<div class="hud"><span>Prova <b id="ri">1</b>/5</span>${hudBest('riflessi')}</div>
   <button class="rpad wait" id="rp"><b id="rt">Tocca per iniziare</b><small id="rs">Quando lo schermo diventa verde, tocca il più veloce possibile</small><i id="rg" class="rtgt"></i></button>
   <div class="rlist" id="rl"></div>`});
  const pad=$('#rp'),txt=(a,b)=>{$('#rt').textContent=a;$('#rs').textContent=b};
  const arm=()=>{R.state='wait';R.tg=R.i%2==1;pad.className='rpad red';txt(R.tg?'Arriva un bersaglio…':'Aspetta il verde…',R.tg?'Toccalo appena compare':'Non toccare ancora');const d=1500+Math.random()*2500;
    if(!R.tg&&R.i>0&&Math.random()<.5){R.tf=setTimeout(()=>{if(G!==R||R.state!='wait')return;pad.className='rpad fake';txt('Non ancora!','È una finta');beep(520,.05,.08);R.tf=setTimeout(()=>{if(G===R&&R.state=='wait'){pad.className='rpad red';txt('Aspetta il verde…','Non toccare ancora')}},430)},450+Math.random()*(d-1050))}
    TB=setTimeout(()=>{R.state='go';R.t0=performance.now();beep(1000,.05,.1);
      if(R.tg){pad.className='rpad tgt';txt('','');const g=$('#rg');g.style.left=(12+Math.random()*76)+'%';g.style.top=(14+Math.random()*72)+'%'}else{pad.className='rpad green';txt('TOCCA!','')}},d)};
  pad.addEventListener('pointerdown',e=>{e.preventDefault();
    if(R.state=='idle'||R.state=='show')return arm();
    if(R.state=='wait'){clearTimeout(TB);clearTimeout(R.tf);R.state='show';pad.className='rpad wait';txt('Troppo presto! 😅','Tocca per riprovare questa prova');vib(80);beep(180,.2,.15,'sawtooth');return}
    if(R.state!='go'||R.tg&&e.target.id!='rg'&&!R.any)return;
    const ms=Math.round(performance.now()-R.t0);R.res.push(ms);R.i++;vib(20);beep(1300,.04,.1,'triangle');$('#rl').innerHTML=R.res.map((v,k)=>`<span>${k%2?'🎯':'🟢'} ${v} ms</span>`).join('');
    if(R.i>=5){const avg=Math.round(R.res.reduce((a,b)=>a+b,0)/5);R.state='end';pad.className='rpad wait';txt(avg+' ms','Media delle 5 prove');
      TB=setTimeout(()=>soloOver('riflessi',avg,avg<250?'Riflessi da pilota di Formula 1 🏎️':avg<310?'Ottimo, sei sveglio ⚡':avg<390?'Nella media':'Hai bevuto troppo? 🍺'),900);return}
    $('#ri').textContent=R.i+1;R.state='show';pad.className='rpad wait';txt(ms+' ms','Tocca per la prossima prova');
  });
}
