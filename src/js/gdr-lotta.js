/* =====================================================================
   🍷 CANTINA MALEDETTA — combattimento a turni con prove di abilità.
   Attacco: ogni arma ha il suo minigioco (RMINI) che dà una precisione q
   da 0.1 a 1.25. Difesa: un cerchio si stringe, tocca al momento giusto.
   ===================================================================== */
let BF=null;
/* BF.s cambia a ogni fase: i timer e le animazioni della fase precedente si spengono da soli */
const rLater=(ms,fn)=>{const b=BF,s=b.s;return TB=setTimeout(()=>{if(BF===b&&G===b&&b.s===s)fn()},ms)};
function rTick(fn){const t0=performance.now(),b=BF,s=b.s;const f=t=>{if(BF!==b||G!==b||b.s!==s)return;if(fn(Math.max(0,t-t0))!==false)RAF=requestAnimationFrame(f)};RAF=requestAnimationFrame(f)}

/* ---------- Prima della lotta ---------- */
function rgPre(){
  stopAll();const R=rgR(),u=R.run,en=u.en,q=rEq(R),st=rStats(R);
  const line=(i,l)=>i?`<div class="rvs"><span>${RKE(i.k)} ${rName(i)}<small>${l}</small></span>${rMul(i.k,en)>1?'<em class="up">Efficace ×1,4</em>':rMul(i.k,en)<1?'<em class="dn">Debole ×0,75</em>':'<em>Normale</em>'}</div>`:'';
  screen({top:{title:`🕯️ Piano ${u.f} · stanza ${u.r}`},body:`<div class="center"><div class="ren big">${en.e}</div><h1 style="font-size:28px">${en.t}</h1><p class="sub">${en.h>1?en.h+' colpi per turno':'1 colpo per turno'} · ❤️ ${rFmt(en.max)}</p>${en.kind=='boss'?`<p><i>${rBoss(u.f).q}</i></p>`:''}</div>
   <section class="card">${(en.mv||[]).length?`<p style="margin:0 0 8px">Sa fare: ${en.mv.map(m=>RINT[m][0]+' '+{forte:'colpo caricato',scudo:'guardia alta',cura:'cura',veleno:'veleno',furto:'furto'}[m]).join(' · ')}</p>`:''}<p style="margin:0 0 8px">Teme <b>${RT[en.w].e} ${RT[en.w].t}</b>, resiste a <b>${RT[en.r].e} ${RT[en.r].t}</b></p>${line(q.w,'in mano')}${line(q.w2,'di riserva')}</section>
   <section class="card">${rBar(u.hp,st.hp,'#ff3d68')}<p class="muted" style="margin:8px 0 0">${RT[q.w.k].how}</p></section>`,
   foot:`<button class="btn big" onclick="rgFight()">⚔️ Combatti</button><div class="row2"><button class="btn sec" onclick="RSUB=true;rgBag()">🎒 Zaino</button>${en.kind=='boss'?'<button class="btn sec" onclick="rgQuit()">🏠 Risali</button>':'<button class="btn sec" onclick="rgFlee()">🏃 Evita (−15% vita)</button>'}</div>`});RBACK=rgTown;
}
function rgFlee(){const R=rgR(),u=R.run;u.hp-=rStats(R).hp*.15;if(u.hp<=0)return rgDead();toast('Scappi, ma ti prendi un graffio');rgNext()}

/* ---------- Lotta ---------- */
function rgFight(){
  stopAll();ac();const R=rgR(),u=R.run;if(!u||!u.en)return rgRoom();
  BF={R,u,en:Object.assign({},u.en),hp:u.hp,en0:0,s:0,int:'att',pv:0,def:1,rage:false,pd:false,turn:0,two:false,stun:false,poison:0,free:false,pot:R.pot};G=BF;BF.free=rEq(R).w.k=='arco';BF.en0=rStats(R).e0;
  const b=rBio(u.f);
  screen({top:{title:`${BF.en.t}`},body:`<div class="rar" id="rar" style="--bc:${b.c}"><div class="rtop" id="reb"></div><div class="ren" id="ren">${BF.en.e}</div><div class="rme" id="rme">${rHeroSvg(R)}</div>${R.pet?`<div class="rpet" id="rpet">${RPT[R.pet][0]}</div>`:''}</div>
   <div class="rpb" id="rpb"></div><div class="rgp" id="rgp"></div>`});
  RBACK=()=>sheet(`<h2>Lasciare la lotta?</h2><p class="muted center">Il nemico ti aspetta: la riprendi dall'inizio.</p><button class="btn" onclick="closeSheets();rgTown()">Esci</button><button class="btn sec" onclick="closeSheets()">Resto</button>`);
  rgTurn();
}
const rBst=()=>rStats(BF.R,BF.two);
function rgBars(){const st=rBst();$('#reb').innerHTML=rBar(BF.en.hp,BF.en.max,'#ff7a45')+`<small>Teme ${RT[BF.en.w].e} · Resiste ${RT[BF.en.r].e}${BF.poison?' · ☠️ veleno':''}${BF.rage?' · 😡 furioso':''}</small>`;
  $('#rpb').innerHTML=rBar(BF.hp,st.hp,'#ff3d68',(BF.pv?'☠️ ':'❤️ ')+rFmt(Math.max(0,BF.hp))+' / '+rFmt(st.hp))+rBar(BF.en0,100,'#ffc933',BF.en0>=100?'⚡ Speciale pronto':'⚡ '+Math.floor(BF.en0)+'%')}
function rgPop(sel,t,good){const e=$(sel);if(e)floatTxt(e,t,good)}
function rgTurn(){
  const st=rBst();BF.turn++;BF.act=false;BF.def=1;BF.pd=false;if(BF.turn>1&&st.reg)BF.hp=Math.min(st.hp,BF.hp+st.hp*st.reg);if(BF.pv){BF.pv--;BF.hp=Math.max(1,BF.hp-st.hp*.04)}BF.int=rIntent(BF.en,BF.turn);rgMenu()}
function rgMenu(){
  const st=rBst();BF.hp=Math.min(BF.hp,st.hp);rgBars();$('#rgp').onpointerdown=null;const w=st.w,q=rEq(BF.R),o=BF.two?q.w:q.w2;
  $('#rgp').innerHTML=`<div class="rint ${BF.int}"><b>${RINT[BF.int][0]}</b><span>${RINT[BF.int][1]}</span></div><button class="btn big" onclick="rgAtk()">${RKE(w.k)} Attacca</button>
   <div class="rac"><button ${BF.en0>=100?'':'disabled'} class="${BF.en0>=100?'hot':''}" onclick="rgSpec()"><b>⚡</b>${RT[w.k].sp}</button><button ${BF.R.pot?'':'disabled'} onclick="rgBPot()"><b>🧪</b>Pozione (${BF.R.pot})</button><button onclick="rgGuard()"><b>🛡️</b>Difendi</button>${o?`<button onclick="rgSwap()"><b>${RKE(o.k)}</b>Cambia</button>`:''}</div>`;
}
function rgSwap(){if(BF.act)return;BF.two=!BF.two;const s=rBst();$('#rme').innerHTML=rHeroSvg(BF.R,s.w.k);beep(500,.06,.1,'triangle');if(BF.turn==1)BF.free=s.w.k=='arco';rgMenu()}
function rgBPot(){const R=BF.R;if(!R.pot||BF.act)return;R.pot--;const m=rBst().hp;BF.hp=Math.min(m,BF.hp+m*rBst().pot);BF.pv=0;BF.u.hp=BF.hp;save();rgBars();rgPop('#rme','+'+rFmt(m*rBst().pot),true);beep(600,.12,.1,'sine');rgMenu()}
function rgGuard(){if(BF.act)return;BF.act=true;BF.def=rBst().def;BF.en0=Math.min(100,BF.en0+18*rBst().en);let ex=0;if(BF.poison){BF.poison--;ex=Math.round(rBst().atk*.4);BF.en.hp-=ex}rgBars();beep(320,.1,.12,'triangle');$('#rgp').innerHTML='<p class="rh">🛡️ Ti metti in guardia: subirai molto meno danno</p>';rLater(700,rgAfter)}
/* Attacco perfetto o speciale contro una mossa interrompibile */
function rgStop(){if(BF.int!='forte'&&BF.int!='cura')return '';BF.int='att';BF.stun=true;rCount(BF.R,'stop');return ' ✋ Mossa interrotta!'}
function rgAtk(){if(BF.act)return;BF.act=true;const st=rBst(),b=BF;let done=false;const fin=q=>{if(done||BF!==b||G!==b)return;done=true;b.s++;cancelAnimationFrame(RAF);rgStrike(Math.max(.1,Math.min(1.25,q)))};BF.fin=fin;RMINI[st.w.k]($('#rgp'),st.win,fin)}
function rgStrike(q){
  const st=rBst(),k=st.w.k,h=rHit(st,BF.en,q);BF.en0=Math.min(100,BF.en0+30*q*st.en);
  if(k=='martello'&&q>=1.1&&Math.random()<.35)BF.stun=true;
  if(BF.int=='scudo')h.d=Math.max(1,Math.round(h.d*.5));const sx=q>=1.05?rgStop():'';
  rgDmg(h,(q>=1.05?'Perfetto!':q>=.7?'Bel colpo':q>=.4?'Di striscio':'Quasi a vuoto')+sx);
}
function rgSpec(){
  if(BF.act||BF.en0<100)return;BF.act=true;BF.en0=0;const st=rBst(),k=st.w.k,m=(k=='ascia'?(BF.en.hp<BF.en.max/2?2.4:1.6):{spada:2,martello:1.5,pugnali:1.1,arco:1.3,bastone:1.5,liuto:1.3}[k])*st.spec,h=rHit(st,BF.en,m,k=='arco');
  const sx=rgStop();rCount(BF.R,'spec');if(k=='martello'||k=='liuto')BF.stun=true;if(k=='liuto')BF.hp=Math.min(st.hp,BF.hp+st.hp*.08);if(k=='pugnali')BF.poison=3;if(k=='bastone'){BF.hp=Math.min(st.hp,BF.hp+st.hp*.2);rgPop('#rme','+'+rFmt(st.hp*.2),true)}
  const a=$('#rar');a.classList.add('spec');setTimeout(()=>a.classList.remove('spec'),500);boom();rgDmg(h,RT[k].sp+'!'+sx);
}
function rgDmg(h,msg){
  const st=rBst();BF.en.hp-=h.d;if(st.vamp)BF.hp=Math.min(st.hp,BF.hp+Math.min(h.d*st.vamp,st.hp*.12));if(h.c)rCount(BF.R,'crit');rgAnim('#rme','lun');
  let ex=0;if(BF.poison){BF.poison--;ex=Math.round(st.atk*.4);BF.en.hp-=ex}
  rgBars();shake($('#ren'));rgPop('#ren',(h.c?'💥 ':'−')+rFmt(h.d)+(ex?' ☠️'+rFmt(ex):''),true);beep(h.c?260:200,.12,.18,'sawtooth');vib(h.c?[30,20,40]:20);
  $('#rgp').innerHTML=`<p class="rh">${msg}${h.c?' Critico!':''}${BF.stun?' 💫 Stordito!':''}</p>`;
  rLater(850,rgAfter);
}
function rgAnim(s,c){const e=$(s);if(!e)return;e.classList.remove(c);void e.offsetWidth;e.classList.add(c)}
const rgSay=(t,ms,fn)=>{$('#rgp').innerHTML=`<p class="rh">${t}</p>`;rLater(ms,fn)};
/* Dopo la tua azione: compagno, furia del boss, poi il nemico */
function rgAfter(){
  const st=rBst(),en=BF.en,R=BF.R;if(en.hp<=0)return rgWin();
  if(R.pet&&!BF.pd){BF.pd=true;const w=rPPow(R,st);let t='';
    if(R.pet=='gatto'||R.pet=='drago'){const x=Math.max(1,Math.round(st.atk*(R.pet=='gatto'?.12:.22)*w));en.hp-=x;rgPop('#ren',RPT[R.pet][0]+' '+rFmt(x),true);shake($('#ren'))}
    else if(R.pet=='gufo'&&BF.hp<st.hp){const x=st.hp*.025*w;BF.hp=Math.min(st.hp,BF.hp+x);rgPop('#rme','🦉 +'+rFmt(x),true)}
    else if(R.pet=='rana'&&!BF.stun&&Math.random()<.1*w){BF.stun=true;t='🐸 Il nemico vede doppio e salta il turno!'}
    rgAnim('#rpet','lun');rgBars();if(en.hp<=0)return rLater(400,rgWin);if(t)return rgSay(t,800,rgAfter)}
  if(en.kind=='boss'&&!BF.rage&&en.hp<en.max/2){BF.rage=true;en.at*=1.12;en.sp*=.9;rgBars();boom();shake($('#rar'));return rgSay('😡 '+en.t+' si infuria: più veloce e più forte!',1100,rgAfter)}
  if(BF.stun){BF.stun=false;return rgTurn()}
  if(BF.free){BF.free=false;return rgSay('🏹 È ancora lontano: tiri di nuovo!',700,rgTurn)}
  if(BF.int=='cura'){const x=Math.round(en.max*.09);en.hp=Math.min(en.max,en.hp+x);rgBars();rgPop('#ren','+'+rFmt(x),false);return rgSay('💚 '+en.t+' si cura',850,rgTurn)}
  rgDef(BF.int=='forte'?1:en.h);
}

/* ---------- Difesa: tocca quando i due cerchi coincidono ---------- */
function rgDef(n){
  const st=rBst(),en=BF.en;$('#rgp').innerHTML=`<p class="rh">🛡️ Para! ${BF.int=='forte'?'Arriva il colpo caricato!':'Tocca quando i cerchi coincidono'}${n>1?' · '+n+' colpi':''}</p><div class="rring" id="rr"><i class="t"></i><i class="m" id="rm"></i><b>${en.e}</b></div>`;
  const dur=en.sp*(.85+Math.random()*.35)*(st.af.gelo?1.15:1),m=$('#rm'),pad=$('#rgp');let over=false;m.style.opacity=0;
  rLater(350+Math.random()*450,()=>{
    let sc=3;m.style.opacity=1;
    const end=s=>{if(over)return;over=true;BF.s++;cancelAnimationFrame(RAF);pad.onpointerdown=null;const e=s==null?9:Math.abs(s-1),r=e<.17*st.win?0:e<.48*st.win?.4:1;rgHurt(r,n)};
    BF.fin=r=>{if(over)return;over=true;BF.s++;cancelAnimationFrame(RAF);pad.onpointerdown=null;rgHurt(r,n)};
    pad.onpointerdown=e=>{e.preventDefault();end(sc)};
    rTick(t=>{sc=3-2.6*t/dur;m.style.transform=`scale(${Math.max(.2,sc)})`;if(sc<.45){end(null);return false}});
  });
}
function rgHurt(r,n){
  const st=rBst(),en=BF.en,I=BF.int,mu=I=='forte'?1.7*Math.max(1,en.h*.9):I=='scudo'?.6:1;let blk=BF.R.pet=='cane'&&r>0&&Math.random()<.12*rPPow(BF.R,st);if(blk)r=0;const d=Math.round(en.at*mu*r*BF.def*st.red*(.9+Math.random()*.2));rgAnim('#ren','lunl');let msg=r==0?'✨ Parata perfetta!':r<1?'🛡️ Parato in parte':'💢 Colpito!';BF.hp-=d;
  if(blk){msg='🐕 Il cane blocca il colpo!';beep(500,.1,.12,'triangle')}
  else if(r==0){rCount(BF.R,'parry');BF.en0=Math.min(100,BF.en0+8);beep(1100,.08,.12,'triangle');if(st.w.k=='spada'){const c=Math.round(st.atk*.35);en.hp-=c;msg+=' Contrattacchi: '+rFmt(c);shake($('#ren'))}}
  else{beep(140,.2,.2,'square');vib(r<1?20:[50,30,50]);shake($('#rar'));rgPop('#rme','−'+rFmt(d),false);if(st.af.spine)en.hp-=Math.round(d*.25)}
  if(I=='veleno'&&r==1){BF.pv=3;msg+=' ☠️ Sei avvelenato'}if(I=='furto'&&r>0){const g=Math.min(BF.R.gold,Math.round(3*rG(en.f)));BF.R.gold-=g;if(g)msg+=' Ti ruba 🪙 '+rFmt(g)}
  rgBars();$('#rgp').innerHTML=`<p class="rh">${msg}</p>`;
  rLater(650,()=>{if(BF.hp<=0)return rgDead();if(en.hp<=0)return rgWin();n>1?rgDef(n-1):rgTurn()});
}

/* ---------- I minigiochi delle armi ---------- */
const RMINI={
 spada(el,win,done){
  let sw=0,sum=0;const go=()=>{const w=.17*win,c=.22+Math.random()*.56,per=sw?900:1150;let x=0,off=false;
    el.innerHTML=`<p class="rh">⚔️ Fendente ${sw+1} di 2: tocca nel verde</p><div class="rtm"><i class="z" style="left:${(c-w/2)*100}%;width:${w*100}%"></i><i class="p" style="left:${(c-w/6)*100}%;width:${w/3*100}%"></i><i class="c" id="rc"></i></div><p class="muted center">Tocca ovunque qui</p>`;
    const cu=$('#rc');rTick(t=>{if(off)return false;const f=t/per%2;x=f<1?f:2-f;cu.style.left=x*100+'%';if(t>per*5){el.onpointerdown=null;off=true;hit(9);return false}});
    const hit=d=>{sum+=d<w/6?1.25:d<w/2?.95:d<w?.5:.12;beep(d<w/2?800:300,.06,.12,'triangle');if(++sw<2)rLater(260,go);else done(sum/2)};
    el.onpointerdown=e=>{if(off)return;e.preventDefault();off=true;el.onpointerdown=null;hit(Math.abs(x-c))}};go()},
 martello(el,win,done){
  const lo=1-.15*win;let p=0,on=false,off=false;
  el.innerHTML=`<p class="rh">🔨 Tieni premuto, lascia nel verde</p><div class="rtm"><i class="z" style="left:${lo/1.25*100}%;width:${(1-lo)/1.25*100}%"></i><i class="f" id="rf"></i></div><button class="btn big rhold" id="rk">Tieni premuto</button>`;
  const b=$('#rk'),f=$('#rf'),sp=950+Math.random()*450;b.oncontextmenu=e=>e.preventDefault();
  const end=()=>{if(!on||off)return;off=true;done(p>1?.2:p>=lo?1.25:.8*p/lo)};
  b.addEventListener('pointerdown',e=>{if(on)return;e.preventDefault();on=true;b.textContent='Lascia!';rTick(t=>{if(off)return false;p=Math.pow(t/sp,1.5);f.style.width=Math.min(100,p/1.25*100)+'%';f.classList.toggle('over',p>1);if(p>=1.25){end();return false}})});
  ['pointerup','pointercancel','pointerleave'].forEach(x=>b.addEventListener(x,end))},
 pugnali(el,win,done){
  let i=0,h=0;const N=6,life=720*win;el.innerHTML=`<p class="rh">🗡️ Colpisci i punti deboli!</p><div class="rtg" id="rt"></div>`;const box=$('#rt');
  const next=()=>{if(i>=N)return rLater(150,()=>done(.02+h*.205));i++;let hit=false;const d=document.createElement('button');d.className='rdot';d.setAttribute('aria-label','Punto debole');d.style.left=6+Math.random()*72+'%';d.style.top=4+Math.random()*58+'%';d.style.animationDuration=life+'ms';box.appendChild(d);
    const cl=()=>{if(hit)return;hit=true;clearTimeout(tm);d.remove();rLater(70,next)};
    d.addEventListener('pointerdown',e=>{e.preventDefault();if(hit)return;h++;beep(700+h*90,.05,.12,'triangle');vib(8);cl()});const tm=rLater(life,cl)};rLater(350,next)},
 arco(el,win,done){
  let n=0,sum=0,x=0,y=0,busy=false;el.innerHTML=`<p class="rh" id="rl">🏹 Freccia 1 di 3: tocca quando sei al centro</p><div class="rtg bow" id="rt"><i class="b1"></i><i class="b2"></i><i class="b3"></i><b id="rx">⌖</b></div>`;
  const box=$('#rt'),c=$('#rx'),a=1.5+Math.random()*.5,b=2.1+Math.random()*.6,ph=Math.random()*6;
  rTick(t=>{if(n>=3)return false;const s=t/1000*(1+n*.15);x=Math.sin(s*a+ph)*.95;y=Math.sin(s*b)*.8;c.style.left=50+x*38+'%';c.style.top=50+y*42+'%';if(t>14000){n=3;done(sum);return false}});
  box.addEventListener('pointerdown',e=>{e.preventDefault();if(busy||n>=3)return;busy=true;const d=Math.hypot(x,y)/win,v=d<.22?.42:d<.48?.33:d<.8?.18:.05;sum+=v;n++;const m=document.createElement('s');m.textContent='✕';m.style.left=c.style.left;m.style.top=c.style.top;box.appendChild(m);beep(v>.3?900:350,.07,.12,'triangle');
    if(n>=3)return rLater(300,()=>done(sum));$('#rl').textContent=`🏹 Freccia ${n+1} di 3`;rLater(180,()=>busy=false)})},
 bastone(el,win,done){
  const RU=['🔥','❄️','⚡','🌿'],N=Math.min(6,4+Math.floor((BF.u.f-1)/8)),seq=Array.from({length:N},()=>Math.floor(Math.random()*4));let k=0,ok=false,t0=0;const sp=Math.round(420*win);
  el.innerHTML=`<p class="rh" id="rl">🪄 Guarda le rune…</p><div class="rru">${RU.map((r,i)=>`<button id="ru${i}">${r}</button>`).join('')}</div>`;
  const lit=i=>{const e=$('#ru'+i);e.classList.add('on');beep([523,659,784,988][i],.12,.1,'sine');setTimeout(()=>e.classList.remove('on'),sp*.65)};
  const show=j=>{if(j>=N){ok=true;t0=performance.now();$('#rl').textContent='🪄 Ora ripetile';return rLater(9000,()=>{if(ok){ok=false;done(.15+.7*k/N)}})}lit(seq[j]);rLater(sp,()=>show(j+1))};rLater(400,()=>show(0));
  RU.forEach((_,i)=>$('#ru'+i).addEventListener('pointerdown',e=>{e.preventDefault();if(!ok)return;if(i!==seq[k]){ok=false;beep(150,.2,.15,'square');return rLater(250,()=>done(.15+.7*k/N))}lit(i);if(++k>=N){ok=false;clearTimeout(TB);rLater(250,()=>done(performance.now()-t0<N*900?1.2:1.05))}}))},
 ascia(el,win,done){
  let n=0,sum=0;const go=()=>{const g=30*win,z=95*win,a0=Math.random()*360,v=(n?300:240)*(Math.random()<.5?-1:1);let a=a0,off=false;
    el.innerHTML=`<p class="rh">🪓 Lancio ${n+1} di 2: ferma l'oro sotto la freccia</p><div class="rwh"><u>▼</u><div id="rw" style="background:conic-gradient(#ffc933 0 ${g/2}deg,#2c9d6c 0 ${z/2}deg,#3a2f5e 0 ${360-z/2}deg,#2c9d6c 0 ${360-g/2}deg,#ffc933 0)"></div></div>`;
    const w=$('#rw'),hit=()=>{off=true;el.onpointerdown=null;const m=((a%360)+360)%360,x=Math.min(m,360-m);sum+=x<g/2?1.25:x<z/2?.9:x<z?.45:.15;beep(x<z/2?800:300,.07,.13,'triangle');vib(15);if(++n<2)rLater(380,go);else rLater(300,()=>done(sum/2))};
    rTick(t=>{if(off)return false;a=a0+v*t/1000;w.style.transform=`rotate(${a}deg)`;if(t>9000){a=180;hit();return false}});
    el.onpointerdown=e=>{e.preventDefault();if(!off)hit()}};go()},
 liuto(el,win,done){
  const N=6,TR=1150,GAP=430;let sum=0,left=N,l=-1;const nt=Array.from({length:N},(_,i)=>{let k;do k=Math.floor(Math.random()*3);while(k==l&&Math.random()<.6);l=k;return {k,t:500+TR+i*GAP}});let now=0,end=false;
  el.innerHTML=`<p class="rh" id="rl">🪕 Tocca le note sulla linea</p><div class="rlt" id="rt">${[0,1,2].map(i=>`<button id="la${i}" aria-label="Corda ${i+1}"></button>`).join('')}<hr>${nt.map((_,i)=>`<i id="no${i}">🎵</i>`).join('')}</div>`;
  nt.forEach((o,i)=>{o.e=$('#no'+i);o.e.style.left=16.6+o.k*33.3+'%'});const kill=(o,v)=>{o.x=1;o.e.remove();sum+=v;left--};
  rTick(t=>{if(end)return false;now=t;nt.forEach(o=>{if(o.x)return;const f=1-(o.t-t)/TR;o.e.style.top=f*78+'%';o.e.style.opacity=f<0?0:1;if(t-o.t>190*win)kill(o,0)});if(!left){end=true;done(.03+sum);return false}});
  [0,1,2].forEach(k=>$('#la'+k).addEventListener('pointerdown',e=>{e.preventDefault();const o=nt.filter(o=>!o.x&&o.k==k).sort((a,b)=>Math.abs(a.t-now)-Math.abs(b.t-now))[0],x=o?Math.abs(o.t-now):999;if(x<80*win){kill(o,.205);beep([523,659,784][k],.18,.13,'triangle')}else if(x<190*win){kill(o,.13);beep([523,659,784][k],.1,.08,'sine')}else{sum-=.03;beep(150,.06,.08,'square')}}))}
};

/* ---------- Esito ---------- */
function rgWin(){
  closeSheets();const R=BF.R,u=BF.u,en=BF.en,boss=en.kind=='boss',el=en.kind=='elite',st=rBst(),k=st.w.k;stopAll();const m0=rMLv(R.mast[k]);
  R.kills++;R.bes[en.n||en.t]=(R.bes[en.n||en.t]||0)+1;rCount(R,'kill');rCount(R,'arma',k);if(el)rCount(R,'elite');if(boss)rCount(R,'boss');if(R.pet)R.pets[R.pet]++;R.mast[k]=(R.mast[k]||0)+1;const cb=1+.1*Math.min(5,u.ch||0),gold=Math.round(en.gold*st.gold*cb*(R.pet=='scimmia'?1+.15*rPPow(R,st):1));R.gold+=gold;const up=rXp(R,Math.round(en.xp*cb));u.hp=up?rStats(R).hp:Math.max(1,Math.min(rStats(R).hp,BF.hp));u.en=null;
  let it=null,note='';if(boss||el||Math.random()<.35){it=rDrop(R,u.f,boss?.12:el?.05:0);note=rgAdd(R,it)}
  const f=u.f,newF=boss&&f>=R.max;if(boss){R.max=Math.max(R.max,f+1);S.best=S.best||{};S.best.gdr=R.max;R.chain={f:f+1,b:u.b||{},hp:u.hp,ch:(u.ch||0)+1};R.run=null;R.mkt.sold=0;rStock(R);rDrift(R)}else{rgStep();if(el)u.pick=rDrinks()}
  const pet=rPetCheck(R),tr=rTroCheck(R);
  BF=null;save();tune(boss?[523,659,784,1047]:[523,659,784]);if(boss||up)confetti();
  screen({top:{title:'Vittoria'},body:`<div class="center"><div class="logo xl">${boss?'🏆':'⚔️'}</div><h1>${boss?'Piano <span>'+f+'</span> superato!':'Nemico battuto'}</h1><p class="sub">🪙 +${rFmt(gold)} · ✨ +${rFmt(en.xp)} esperienza</p></div>
   ${up?`<section class="card rlv"><b>⬆️ Livello ${R.lv}!</b><p>Vita piena e ${up*2} punti abilità da usare in paese.</p></section>`:''}${rMLv(R.mast[k])>m0?`<section class="card"><b>${RT[k].e} Maestria: ${RT[k].t}, grado ${rMLv(R.mast[k])}</b></section>`:''}
   ${pet?`<section class="card rlv"><b>${RPT[pet][0]} ${RPT[pet][1]}</b><p>Si unisce a te! ${RPT[pet][3]}.</p></section>`:''}${tr.map(t=>`<section class="card"><b>${t[1]} Trofeo: ${t[0]}</b><p class="muted" style="margin:4px 0 0">+1% danni e vita per sempre, +3 💠</p></section>`).join('')}
   ${it?`<h3 class="cap">Bottino</h3>${rItem(R,it,note?'void 0':`RSUB=${!boss};rgBag();rgItem(${it.id})`)}${note?`<p class="muted">${note}</p>`:'<p class="muted">Toccalo per confrontarlo ed equipaggiarlo.</p>'}`:''}${newF&&f%5==0?`<p class="center">Si apre una nuova zona: <b>${rBio(f+1).t}</b></p>`:''}`,
   foot:boss?`<button class="btn big" onclick="rgTown()">🏠 Torna in paese</button><button class="btn sec" onclick="rgDeep()">🍷 Continua: piano ${f+1}, tieni le bevande e +${Math.min(5,(u.ch||0)+1)*10}% premi</button>`:`<button class="btn big" onclick="rgRoom()">Avanti</button>`});RBACK=rgTown;
}
function rgDead(){
  closeSheets();const R=rgR(),f=R.run.f,lost=Math.round(R.gold*.2),e=R.run.en;stopAll();BF=null;R.gold-=lost;R.deaths++;R.run=null;save();tune([392,330,262]);vib([80,50,120]);const q=rEq(R);
  const tip=R.pts?`Hai ${R.pts} punti abilità da usare.`:e&&q.w.k!=e.w?`${e.t} teme ${RT[e.w].e} ${RT[e.w].t.toLowerCase()}: portane una di riserva.`:'Prova a potenziare arma e armatura dal fabbro.';
  screen({top:{title:'Sconfitta'},body:`<div class="center"><div class="logo xl">🪦</div><h1>Ti risvegli in taverna</h1><p class="sub">Piano ${f}. Hai perso 🪙 ${rFmt(lost)}, ma tieni tutto il resto.</p></div><section class="card"><h3 class="cap">Consiglio</h3><p style="margin:0">${tip}</p></section>`,foot:`<button class="btn big" onclick="rgTown()">Torna in paese</button>`});RBACK=rgTown;
}
