/* =====================================================================
   🗡️ SOTTERRANEI — il colpo lo dai tu, e ogni stanza chiede altro
   D.man: si attacca col tasto · D.hv: colpi caricati scelti · D.ms: missione della stanza
   ===================================================================== */
const DHV={
 vortice:['🌀','Vortice','Giri su te stesso: colpisci tutti intorno e cancelli i proiettili'],
 affondo:['🗡️','Affondo','Trapassi tutto quello che hai davanti, e intanto sei intoccabile'],
 onda:['🌊','Onda','Lanci un\'onda che attraversa tutta la stanza'],
 maglio:['🔨','Maglio','Spacchi il pavimento: chi è vicino resta stordito'],
 richiamo:['🧲','Richiamo','Trascini a te i nemici e li fai scontrare'],
 eco:['🔮','Eco','Lanci gratis la tua prima magia']};
const DCHT=.9,DCH0=.24;
/* vuole colpire adesso? in automatico appena può, col tasto solo quando premi */
function dunWant(D,W,mov,live){const P=D.p;if(!D.man)return live.length>0&&(!W.still||!mov);const hold=D.hd&&D.ch>.12&&!(P.q>0);if(!(P.q>0)&&!hold)return false;P.q=0;if(P.dat>0){dunDashAtk(D);return false}
  const rg=W.melee?W.rng*P.area:W.lob?235:275;if(live.some(e=>Math.hypot(e.x-P.x,e.y-P.y)-(W.melee?e.r:0)<rg))return true;if(hold)return false; // tenendo premuto si colpisce solo chi è a tiro
 
  const m=Math.hypot(D.jx,D.jy),a=m>.2?Math.atan2(D.jy,D.jx):Math.atan2(P.fy||-1,P.fx||0);P.aa=a;P.acd=W.cd/P.as*.8;dunMv(P,W.k=='thrust'?'thrust':W.k=='slam'?'slam':W.melee?(P.sd>0?'a1':'a2'):'rec',a);dunSfx(W.melee?'sw':'sh'); // a vuoto: rompe casse e tira dritto
  if(W.melee){D.fx.push(W.k=='thrust'?{k:'th',a,r:rg,t:.16}:{k:'sl',a,h:W.half||1,r:rg,t:.2,d:(P.sd=-(P.sd||1))});dunHitObj(D,P.x+Math.cos(a)*rg*.6,P.y+Math.sin(a)*rg*.6,rg*.5,a)}
  else if(W.lob)D.lob.push({x:P.x,y:P.y,tx:P.x+Math.cos(a)*150,ty:P.y+Math.sin(a)*150,t:.5,T:.5,r:54*P.area,dmg:dunAD(P,W.dmg),k:'bomb'});
  else D.sh.push({x:P.x,y:P.y,vx:Math.cos(a)*W.sp,vy:Math.sin(a)*W.sp,r:W.pr||5,dmg:dunAD(P,W.dmg),pierce:(W.pierce||0)+P.pierce,bnc:P.bnc,life:W.boom?.5:W.life||2.4,hit:[],boom:W.boom?1:0,a,w:P.w});return false}
function dunAtk(D,on){if(on){if(D.pause||D.dead)return;D.hd=1;D.ch=0;D.p.q=.26}else{const c=D.ch;D.hd=0;D.ch=0;if(c>=DCHT&&!D.pause&&!D.dead)dunHeavy(D)}}
const dunFree=D=>D.en.filter(e=>!e.dead&&!(e.sp>0));
function dunHeavy(D){const P=D.p,L=dunFree(D);if(D.fall>0||!(D.hv||[]).length)return false;let t=null,bd=320;for(const e of L){const d=Math.hypot(e.x-P.x,e.y-P.y);if(d<bd){bd=d;t=e}}
  const m=Math.hypot(D.jx,D.jy),a=t?Math.atan2(t.y-P.y,t.x-P.x):m>.2?Math.atan2(D.jy,D.jx):Math.atan2(P.fy||-1,P.fx||0),cx=Math.cos(a),cy=Math.sin(a);P.aa=a;D.nh=(D.nh||0)+1;D.shake=Math.max(D.shake,.3);dunSfx('fin');P.acd=Math.max(P.acd,.25);D.hvy=1;dunKickCam(D,a,9);dunMv(P,D.hv.includes('maglio')?'salto':D.hv.includes('vortice')?'giro':D.hv.includes('affondo')?'corsa':'fin',a);
  const hit=(e,k,b,kb)=>{if(e.dead)return;if(e.tel&&e.k!='boss'&&e.k!='totem'){e.tel=0;e.st=0;e.t=1.2;e.stn=Math.max(e.stn,1);k*=1.6;P.ult=Math.min(1,P.ult+.12);D.intr=(D.intr||0)+1;dunEv(D,'intr');dunSay(D,e.x,e.y-e.r-14,'Interrotto!','#8fe0ff')}D.fin=true;dunHit(D,e,dunAD(P,k),b,1,kb);D.fin=false};
  for(const h of D.hv){
    if(h=='vortice'){const r=108*P.area;D.fx.push({k:'sl',fin:1,a,h:3.1,r,t:.2,d:1},{k:'rg',x:P.x,y:P.y,r:r*1.1,t:.35,c:'#fff'});for(const e of L){const d=Math.hypot(e.x-P.x,e.y-P.y);if(d<r+e.r)hit(e,3,Math.atan2(e.y-P.y,e.x-P.x),270)}for(const b of D.eb)if(Math.hypot(b.x-P.x,b.y-P.y)<r+20){b.dead=1;dunPart(D,b.x,b.y,'#fff',2,60)}dunHitObj(D,P.x,P.y,r,a)}
    else if(h=='affondo'){const l=165;P.fx=cx;P.fy=cy;P.dash=P.dT=.2;P.jq=null;P.inv=Math.max(P.inv,.45);P.did++;for(const e of L){const u=(e.x-P.x)*cx+(e.y-P.y)*cy,v=Math.abs((e.x-P.x)*cy-(e.y-P.y)*cx);if(u>-10&&u<l+e.r&&v<e.r+26)hit(e,3.3,a+(((e.x-P.x)*cy-(e.y-P.y)*cx)>0?-1:1),200)}D.fx.push({k:'th',fin:1,a,r:l*.6,t:.16})}
    else if(h=='onda')D.sh.push({x:P.x+cx*14,y:P.y+cy*14,vx:cx*390,vy:cy*390,r:27*P.area,dmg:dunAD(P,2.7),pierce:99,bnc:0,life:1.1,hit:[],boom:0,a,w:'onda',fin:1});
    else if(h=='maglio'){const x=P.x+cx*46,y=P.y+cy*46,r=88*P.area;D.fx.push({k:'bo',x,y,r:r*.7,t:.38,c:'vap'},{k:'rg',x,y,r:r*1.2,t:.4,c:'#ffd9a0'});D.shake=.6;if(D.dc.length<30)D.dc.push({x,y,r:r*.5,c:'crepa'});for(const e of L)if(Math.hypot(e.x-x,e.y-y)<r+e.r){hit(e,2.6,Math.atan2(e.y-y,e.x-x),120);if(!e.dead)e.stn=Math.max(e.stn,e.k=='boss'?.45:1.5)}dunHitObj(D,x,y,r,a)}
    else if(h=='richiamo'){D.fx.push({k:'nv',x:P.x,y:P.y,r:230,t:.45,c:'#c77dff'});for(const e of L){const dx=P.x+cx*40-e.x,dy=P.y+cy*40-e.y,d=Math.hypot(dx,dy)||1;if(d<250){hit(e,1.7,Math.atan2(dy,dx),0);if(!e.dead&&e.spd&&e.k!='boss'){e.kx=dx/d*Math.min(600,d*6);e.ky=dy/d*Math.min(600,d*6);e.kt=.4;e.stn=Math.max(e.stn,.8)}}}}
    else if(h=='eco'&&P.sp[0]){const c=P.scd;P.scd=0;D.eco=1;dunSpell(D,0);D.eco=0;P.scd=c}}
  D.hvy=0;if(P.wst&&P.wst.includes('eco')&&!D.hvr){const h=D.hv.filter(q=>q!='affondo');if(h.length)D.sq.push({t:.38,f:()=>{const a=D.hv,m=P.dm;D.hv=h;D.hvr=1;P.dm=m*.45;try{dunHeavy(D)}finally{P.dm=m;D.hv=a;D.hvr=0}}})}return true}
/* scelta del colpo caricato: tre carte */
function dunHvOpts(D){return shuf(Object.keys(DHV).filter(k=>!D.hv.includes(k)&&(k!='eco'||D.p.sp[0]))).slice(0,3)}
function dunHvUI(D){const el=$('#dp');if(!el)return;const o=D.hvo=dunHvOpts(D);if(!o.length){D.hvq=0;return}D.pause=true;D.joy=null;D.jx=D.jy=0;D.hd=0;D.ch=0;dunSfx('lv');
  el.innerHTML=`<h2>${D.hv.length?'Unisci un altro colpo':'Il tuo colpo caricato'}</h2><p class="muted">${D.hv.length?'Partirà insieme a: '+D.hv.map(k=>DHV[k][0]+' '+DHV[k][1]).join(', '):'Tieni premuto ⚔️ e lascia quando il cerchio è pieno'}</p><div class="tcs n${o.length}">${o.map((k,i)=>`<button class="tcd" style="--rc:#ffc933;--i:${i}" onclick="dunHvTake(${i})"><em>Caricato</em><i>${DHV[k][0]}</i><strong>${DHV[k][1]}</strong><small>${DHV[k][2]}</small></button>`).join('')}</div>`;el._t=Date.now();el.hidden=false}
function dunHvTake(i,f){const D=DN;if(!D||!D.hvo||!f&&Date.now()-($('#dp')._t||0)<380)return;D.hv.push(D.hvo[i]);D.hvo=null;D.hvq=0;const M=dunMeta();if(M.run)M.run.hv=D.hv.slice();save();$('#dp').hidden=true;if(!D.pick&&!D.loot.length)D.pause=false}

/* ---------- Missioni: cinque stanze che non si vincono ammazzando tutti ---------- */
const DMS={fuga:['Scappa! Il pavimento brucia'],ladro:['Prendi il ladro prima che scappi'],bracieri:['Accendi i 3 bracieri insieme'],cerchio:['Resta nel cerchio'],duello:['Qualcuno ti somiglia troppo']};
Object.assign(DDOOR,{fuga:['🌋','Fuga'],ladro:['🦹','Ladro: bottino'],bracieri:['🔥','Bracieri'],cerchio:['⭕','Rito'],duello:['🪞','Duello: talento']});
Object.assign(DEN,{ladro:{e:'🦹',ai:'ladro',r:12,hp:85,spd:142,dmg:4,xp:12,c:8,from:999,cost:99,col:'#ffc933'},doppio:{e:'🪞',ai:'doppio',r:13,hp:175,spd:98,dmg:11,xp:24,c:8,from:999,cost:99,col:'#b06cff'}});
const dunMsSh=k=>k=='fuga'?{n:'La gola',w:1.2,h:2.9}:{n:'Lo specchio',w:1.2,h:1.1};
function dunSpot(D,far,y1){const P=D.p;let b=null,bs=-1e9;for(let i=0;i<60;i++){const x=dR(56,DW-56),y=dR(WT+60,y1||D.H-WB-60);if(dunIn(x,y,D.obs,30)||dunIn(x,y,D.pit,30)||D.spk.some(q=>dunIn(x,y,[q.b],22))||D.rf&&!(D.rf.F[Math.floor(y/20)*D.rf.C+Math.floor(x/20)]>=0))continue;const s=far?far(x,y):-i;if(s>bs){bs=s;b={x,y}}}return b||{x:P.x,y:Math.max(WT+60,P.y-140)}}
function dunMsStart(D){const k=D.kind,n=D.n,P=D.p,H=D.H,M=D.ms={k,end:0,t:0,sp:1.2};D.ban={t:2.6,txt:DDOOR[k][0]+' '+DMS[k][0]};
  if(k=='fuga'){D.pit=[];D.pl=[];D.clear=true;M.y=H+30;for(let i=0;i<3+Math.min(2,n/9|0);i++)dunSpawn(D,dunRndE(n,2),false,H*.7);for(let i=0;i<4;i++){const y=H*(.75-i*.17),q=dunSpot({p:P,obs:D.obs,pit:[],spk:D.spk,rf:D.rf,H},(x,v)=>-Math.abs(v-y));D.it.push({k:'chest',mini:1,x:q.x,y:q.y})}return}
  if(k=='duello'){const e=dunMk(D,'doppio',DW/2,H*.3);e.aw=1;e.at='charge';e.dg=0;D.en.push(e);D.foc={x:e.x,y:e.y,t:1.1,z:1.14};P.inv=1.2;return}
  if(k=='ladro'){const q=dunSpot(D,(x,y)=>-Math.abs(Math.hypot(x-P.x,y-P.y)-260)),e=dunMk(D,'ladro',q.x,q.y);e.aw=1;M.e=e;M.t=24;D.en.push(e);for(let i=0;i<2+Math.min(4,n/4|0);i++)dunSpawn(D,dunRndE(n,2),false,H*.8);return}
  if(k=='bracieri'){M.L=[];for(let i=0;i<3;i++){const q=dunSpot(D,(x,y)=>Math.min(...M.L.map(o=>Math.hypot(o.x-x,o.y-y)),Math.hypot(x-P.x,y-P.y)*1.1,330)+dR(0,60));M.L.push({x:q.x,y:q.y,t:0})}M.T=Math.max(15,Math.min(26,(DW+H)/62))}
  if(k=='cerchio'){M.p=0;M.c=dunSpot(D,(x,y)=>-Math.abs(Math.hypot(x-P.x,y-P.y)-190));M.q=0}
  for(let i=0;i<3+Math.min(3,n/6|0);i++)dunSpawn(D,dunRndE(n,2),false,H*.75)}
function dunMsEnd(D,win){const M=D.ms,P=D.p;if(M.end)return;M.end=1;M.win=win;const st=(D.meta||{}).st;if(win&&st)st.ms=(st.ms||0)+1;
  if(M.k=='bracieri'||M.k=='cerchio'){const q=M.c||P;D.fx.push({k:'nv',x:q.x,y:q.y,r:380,t:.8,c:'#ffd24a'});D.shake=.6;D.sm=.4;dunSfx('boom');for(const e of D.en)if(!e.dead){e.fallen=1;dunKill(D,e)}D.w2=[];const c=Math.round((14+D.n*2)*P.coin);D.coins+=c;D.fk=Math.min(3,D.fk+1);dunSay(D,P.x,P.y-34,'+'+c+' 🪙  +1 🧪','#ffd24a')}
  else if(M.k=='ladro'&&win)D.it.push({k:'chest',rare:Math.random()<.5?1:0,x:M.e.x,y:M.e.y});
  else if(M.k=='duello')D.pend++}
function dunMsLight(D,q){const M=D.ms;if(q.t>0){q.t=M.T;return}q.t=M.T;D.fx.push({k:'nv',x:q.x,y:q.y,r:110,t:.4,c:'#ff9a3a'});dunSfx('boom');D.shake=Math.max(D.shake,.25);for(const e of dunNear(D,q.x,q.y,110)){e.burn=2;dunHit(D,e,dunAD(D.p,1.2),Math.atan2(e.y-q.y,e.x-q.x),0,260)}if(M.L.every(o=>o.t>0))dunMsEnd(D,1)}
function dunMsStep(D,dt){const M=D.ms,P=D.p;if(!M||D.dead)return;
  if(M.k=='fuga'){if(M.end)return;M.t+=dt;if(M.t<1.1)return;const g=M.y-P.y;M.y-=dt*(P.spd*.5+Math.max(0,g-240)*.6);for(const e of D.en)if(!e.dead&&!e.fly&&e.y>M.y+4){e.fallen=1;dunKill(D,e)}for(const b of D.br)if(b.y>M.y+8)b.dead=1;
    if(P.y>M.y-4){M.y=P.y+70;P.vy=-340;if(P.inv<=0||P.dash>0)dunHurt(D,P.max*.1);else P.hp=Math.max(1,P.hp-P.max*.04)}return}
  if(M.end)return;
  if(M.k=='duello'){if(!D.en.some(e=>e.k=='doppio'&&!e.dead))dunMsEnd(D,1);return}
  if(M.k=='ladro'){M.t-=dt;const e=M.e;if(e.dead)return dunMsEnd(D,1);if(e.hp<(e.lh||e.max)-e.max*.12){e.lh=e.hp;D.coins+=2;for(let i=0;i<2;i++)D.fx.push({k:'c',x:e.x,y:e.y,vx:dR(-120,120),vy:dR(-160,-40),t:1})}
    if(M.t<=0){e.dead=1;D.fx.push({k:'nv',x:e.x,y:e.y,r:60,t:.5,c:'#b06cff'});dunSay(D,e.x,e.y-24,'Scappato!','#ff8fa6');dunMsEnd(D,0)}return}
  M.t+=dt;if((M.sp-=dt)<=0){M.sp=Math.max(1.1,2.5-D.n*.04);if(D.en.length<Math.min(9,4+(D.n/4|0)))dunSpawn(D,dunRndE(D.n,2),false,D.H*.9,1)}
  if(M.k=='bracieri'){for(const q of M.L){if(q.t>0&&(q.t-=dt)<=0){q.t=0;dunSay(D,q.x,q.y-30,'Spento!','#9fb0d0')}if(!(q.t>0)&&Math.hypot(q.x-P.x,q.y-P.y)<30)dunMsLight(D,q)}}
  else{const on=Math.hypot((P.x-M.c.x),(P.y-M.c.y)/.8)<72;M.on=on;M.p=Math.max(M.q/3,Math.min(1,M.p+(on?dt/11:-dt/40)));if(M.p>=1)return dunMsEnd(D,1);const q=Math.floor(M.p*3+1e-6);if(q>M.q){M.q=q;const o=M.c;M.c=dunSpot(D,(x,y)=>-Math.abs(Math.hypot(x-o.x,y-o.y)-200));D.fx.push({k:'nv',x:o.x,y:o.y,r:130,t:.5,c:'#ffd24a'});for(const e of dunNear(D,o.x,o.y,130))dunHit(D,e,dunAD(P,1.6),Math.atan2(e.y-o.y,e.x-o.x),0,320);dunSfx('lv')}}}
/* dove andare: serve alle frecce e al bot di prova */
function dunGoal(D){const M=D.ms;if(!M||M.end)return [];if(M.k=='bracieri')return M.L.filter(q=>!(q.t>0));if(M.k=='cerchio')return [M.c];if(M.k=='ladro')return [M.e];return []}
function dunAzione(D,dt){const P=D.p;if(D.ui)D.man=!dunOp('auto');if(P.q>0)P.q-=dt;if(D.hd){const o=D.ch||0;D.ch=o+dt;if(o<DCHT&&D.ch>=DCHT){dunSfx('sh2');D.fx.push({k:'rg',x:P.x,y:P.y,r:44,t:.25,c:'#ffd24a'});if(typeof vib=='function'&&!DMUTE&&!dunOp('novib'))vib(18)}}dunMsStep(D,dt)}
{const h0=dunHitObj;dunHitObj=function(D,x,y,r,a){const M=D.ms;if(M&&!M.end&&M.k=='bracieri')for(const q of M.L)if(!(q.t>0)&&Math.hypot(q.x-x,q.y-y)<r+16)dunMsLight(D,q);return h0(D,x,y,r,a)}}

/* il ladro scappa verso il punto più lontano da te, ma ogni tanto si ferma a sfotterti */
DAI.ladro=(D,e,ux,uy,d,sf)=>{const P=D.p;if(e.st==1){if(e.t<=0)e.st=0;return}e.rn=(e.rn||0)+sf;if(e.rn>2.9){e.rn=0;e.st=1;e.t=.85;dunSay(D,e.x,e.y-26,pick(['Marameo!','Lento!','Ciao ciao']),'#ffc933');return}
  if(!e.g||(e.rp-=sf)<=0||Math.hypot(e.g.x-e.x,e.g.y-e.y)<34){e.g=dunSpot(D,(x,y)=>{const a=Math.hypot(x-P.x,y-P.y),b=Math.hypot(x-e.x,y-e.y),u=((x-e.x)*ux+(y-e.y)*uy)/(b||1);return Math.min(a,420)-b*.25-(u>.3?160*u:0)});e.f=dunFlow(D,e.g.x,e.g.y);e.rp=1.7}
  const w=dunWay(e.f,e.x,e.y)||[-ux,-uy];e.x+=w[0]*e.spd*sf;e.y+=w[1]*e.spd*sf};
/* il doppio combatte come te: gira, para la distanza, affonda, schiva i colpi caricati; dopo la serie resta scoperto */
DAI.doppio=(D,e,ux,uy,d,sf)=>{const sd=Math.sin(D.t*.7+e.ph)>0?1:-1;e.dg=(e.dg||0)-sf;const aim=()=>{e.cx=ux;e.cy=uy};
  if(e.st==0){const m=d>125?1:d<80?-.7:0;e.x+=(ux*m-uy*sd*.7)*e.spd*sf;e.y+=(uy*m+ux*sd*.7)*e.spd*sf;
    if(e.dg<=0&&(D.ch>DCHT*.85&&d<150||D.sh.some(s=>Math.hypot(s.x-e.x,s.y-e.y)<62))){e.dg=2.8;e.st=5;e.t=.17;e.cx=-uy*sd;e.cy=ux*sd;D.fx.push({k:'rg',x:e.x,y:e.y,r:26,t:.25,c:'#b06cff'});return}
    if(e.t<=0&&d<175){e.st=1;e.t=.46;e.tel=1;aim()}}
  else if(e.st==1){if(e.t<=0){e.st=2;e.t=.25;e.tel=0;dunSfx('sw')}}
  else if(e.st==2){e.x+=e.cx*430*sf;e.y+=e.cy*430*sf;if(e.t<=0){if(e.cn>0){e.cn--;e.st=1;e.t=.3;e.tel=1;aim()}else{e.st=3;e.t=1;e.vul=1;dunSay(D,e.x,e.y-28,'Scoperto!','#8fe0ff')}}}
  else if(e.st==5){e.x+=e.cx*400*sf;e.y+=e.cy*400*sf;if(e.t<=0){e.st=0;e.t=Math.min(.35,e.t+.35)}}
  else if(e.t<=0){e.st=0;e.t=dR(.5,1);e.cn=Math.floor(Math.random()*(e.hp<e.max*.5?3:2))}};
DFX.ladro=(x,e,T,C)=>{const r=Math.sin(T*16+e.ph)*3*(e.st==1?0:1);x.beginPath();x.ellipse(-9,-6,9,11,-.3,0,7);dFS(x,C('#b98a4a'),1.6);x.fillStyle='#ffd24a';dCi(x,-10,-15,3);dPg(x,[[-6,2],[6,2],[4+r,14],[1+r,14],[0,7],[-1-r,14],[-4-r,14]],C('#3a3350'),1.4);dPg(x,[[-7,-6],[7,-6],[7,5],[-7,5]],C('#4f7a4a'),1.5);x.beginPath();x.arc(2,-13,8,0,7);dFS(x,C('#7fbf5a'),1.6);dPg(x,[[8,-15],[17,-19],[10,-10]],C('#7fbf5a'),1.4);dPg(x,[[-6,-14],[10,-14],[10,-10],[-6,-10]],C('#1b1428'),1);x.fillStyle='#fff';dCi(x,1,-12.4,1.7);dCi(x,6,-12.4,1.7);x.strokeStyle=DINK;x.lineWidth=1.3;x.beginPath();x.arc(4,-9,3,.2,2.8);x.stroke()};
DFX.doppio=(x,e,T,C)=>{const w=Math.sin(T*5)*2,a=e.tel?-1.9:e.st==2?.5:-.7;dPg(x,[[-9,-4],[9,-4],[8+w,15],[2,11],[-3,15],[-9+w,12]],C('#3a1f6e'),1.6);dPg(x,[[-6,-3],[6,-3],[5,8],[-5,8]],C('#5a34a0'),1.4);x.beginPath();x.arc(0,-11,9,0,7);dFS(x,C('#2a1650'),1.6);x.fillStyle=e.tel?'#ff5a6e':'#e9d4ff';dEl(x,-3,-10.5,1.7,2.5);dEl(x,3.4,-10.5,1.7,2.5);x.save();x.translate(9,0);x.rotate(a);dPg(x,[[-2,2],[2,2],[2.6,-22],[0,-27],[-2.6,-22]],C(e.tel?'#ff8fa6':'#cdb4ff'),1.5);x.fillStyle='#8a5cff';x.fillRect(-5,0,10,3);x.restore()};
function dunOnda(x,s,dir){x.rotate(dir);const k=Math.min(1,s.life*4);for(const [o,c,w] of [[-12,'rgba(120,190,255,.35)',9],[-5,'rgba(160,215,255,.7)',7],[2,'#fff',4]]){x.globalAlpha=k;x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.arc(o-s.r*.7,0,s.r*1.25,-1.05,1.05);x.stroke()}x.globalAlpha=1;return true}

/* ---------- Disegno ---------- */
function dunAzGround(x,D){const M=D.ms,T=D.t;if(!M||M.end)return;if(M.k=='cerchio'){const c=M.c,g=x.createRadialGradient(c.x,c.y,10,c.x,c.y,74);x.save();x.translate(0,c.y*.2);x.scale(1,.8);g.addColorStop(0,'rgba(255,210,74,.05)');g.addColorStop(1,`rgba(255,210,74,${M.on?.4:.18})`);x.fillStyle=g;dCi(x,c.x,c.y,72);x.strokeStyle='rgba(255,255,255,.25)';x.lineWidth=5;x.beginPath();x.arc(c.x,c.y,72,0,7);x.stroke();x.strokeStyle='#ffd24a';x.lineWidth=M.on?7:5;x.beginPath();x.arc(c.x,c.y,72,-1.57,-1.57+6.283*Math.min(1,M.p*3-M.q));x.stroke();x.restore()}}
function dunAzDraw(x,D){const M=D.ms,P=D.p,T=D.t;
  if(M&&M.k=='bracieri')for(const q of M.L){const on=q.t>0||M.end;dPg(x,[[q.x-9,q.y+12],[q.x+9,q.y+12],[q.x+4,q.y],[q.x-4,q.y]],'#4a4660',1.6);dPg(x,[[q.x-14,q.y-6],[q.x+14,q.y-6],[q.x+9,q.y+3],[q.x-9,q.y+3]],on?'#c97a3a':'#6a6688',1.6);if(on){dLit(x,'#ff9a3a',q.x,q.y-14,60,.6);for(let i=0;i<3;i++){const w=Math.sin(T*9+i*2)*2;x.fillStyle=['#ff6a2a','#ffb02e','#fff0a8'][i];dEl(x,q.x+w,q.y-14+i*2,9-i*3,14-i*4)}if(!M.end){x.strokeStyle=q.t<5&&Math.sin(T*12)>0?'#ff5a5a':'#ffd24a';x.lineWidth=3.5;x.beginPath();x.arc(q.x,q.y-10,24,-1.57,-1.57+6.283*q.t/M.T);x.stroke()}}else{x.strokeStyle=`rgba(255,210,74,${.45+.3*Math.sin(T*5)})`;x.lineWidth=2.5;x.beginPath();x.arc(q.x,q.y-4,22,0,7);x.stroke()}}
  if(M&&M.k=='fuga'&&M.t>.6){const y=M.y,b=(D.cy||0)+(D.vh||D.V)+60,a=D.cx0||0,w=(D.vw||VW);if(y<b){const wv=(o,k)=>{x.beginPath();x.moveTo(a-20,b+40);for(let i=a-20;i<=a+w+30;i+=14)x.lineTo(i,y+o+Math.sin(i*.05+T*k)*6+Math.sin(i*.13-T*2)*3);x.lineTo(a+w+30,b+40);x.closePath();x.fill()};const g=x.createLinearGradient(0,y-70,0,y);g.addColorStop(0,'rgba(255,110,30,0)');g.addColorStop(1,'rgba(255,110,30,.45)');x.fillStyle=g;x.fillRect(a-20,y-70,w+50,76);x.fillStyle='#ffdf6a';wv(-4,3);x.fillStyle='#ff8a2a';wv(4,2.4);x.fillStyle='#d8401c';wv(20,1.8);x.fillStyle='rgba(255,220,110,.8)';for(let i=0;i<9;i++){const k=(T*.7+i*.37)%1;dCi(x,a+((i*83+30)%w),y-k*60,2.6*(1-k)+.6)}}}
  if(D.hd&&D.ch>DCH0&&(D.hv||[]).length){const k=Math.min(1,(D.ch-DCH0)/(DCHT-DCH0)),f=k>=1;x.strokeStyle='rgba(0,0,0,.4)';x.lineWidth=6;x.beginPath();x.arc(P.x,P.y-2,27,0,7);x.stroke();x.strokeStyle=f?(Math.sin(T*30)>0?'#fff':'#ffd24a'):'#ffd24a';x.lineWidth=f?5:4;x.beginPath();x.arc(P.x,P.y-2,27,-1.57,-1.57+6.283*k);x.stroke();if(f)dLit(x,'#ffd24a',P.x,P.y-4,46,.6)}}
function dunAzHud(x,D){const M=D.ms;if(!M||D.foc||M.end||D.dead||D.ban)return;const s=M.k=='bracieri'?'🔥 Accendi i bracieri '+M.L.filter(q=>q.t>0).length+'/3':M.k=='cerchio'?(M.on?'⭕ Resisti '+Math.round(M.p*100)+'%':'⭕ Entra nel cerchio'):M.k=='ladro'?'🦹 Prendilo! '+Math.ceil(M.t):M.k=='fuga'?'🌋 Corri in alto!':'';if(!s)return;x.font='800 19px Fredoka,system-ui';x.textAlign='center';x.lineWidth=4;x.strokeStyle='rgba(0,0,0,.75)';x.strokeText(s,VW/2,WT+22);x.fillStyle=M.k=='ladro'&&M.t<7?'#ff6a5a':'#ffd24a';x.fillText(s,VW/2,WT+22)}
