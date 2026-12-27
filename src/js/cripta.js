/* =====================================================================
   Party 18+ — 🗡️ SOTTERRANEI (azione in tempo reale, da solo)
   Ti muovi con il pollice, l'eroe attacca da solo il nemico più vicino,
   💨 è lo scatto per schivare, ⚡ è l'abilità speciale dell'arma. Stanza dopo stanza, un boss ogni 5.
   A ogni livello scegli un talento; le monete comprano migliorie fisse.

   dunStep(D,dt) è logica pura (niente schermo): la usano anche i test e
   tools/bilancia_cripta.js. Il disegno è in js/cripta-disegno.js.
   Salvataggio in S.dun: {coins, up, best, w, run}. La discesa si salva
   all'inizio di ogni stanza.
   ===================================================================== */
const DW=360,WM=10,DG=34,WT=34,WB=38; // larghezza logica, spessore muri, mezza porta, muro di fondo, fascia in basso con le barre
const dR=(a,b)=>a+Math.random()*(b-a);
const DWP={
 spada:{e:'⚔️',t:'Spada',d:'Fendente ad arco su chi ti sta vicino. Colpisce anche mentre corri.',cd:.42,dmg:1.55,melee:1,rng:64,unl:0,col:'#7c5cff',ut:'Turbine',ud:'Giri su te stesso: colpisci tutti intorno e sei intoccabile'},
 arco:{e:'🏹',t:'Arco',d:'Frecce veloci e lontane. Tira solo quando ti fermi.',cd:.48,dmg:1,sp:430,still:1,unl:0,col:'#2f9d6c',ut:'Pioggia di frecce',ud:'Tre raffiche di frecce in tutte le direzioni'},
 bastone:{e:'🪄',t:'Bastone',d:'Sfere lente che attraversano tutti i nemici. Tira anche in corsa.',cd:.85,dmg:1.25,sp:210,pierce:99,pr:9,unl:8,col:'#3a7bd5',ut:'Nova di gelo',ud:'Un\'esplosione che ferisce, congela e cancella i proiettili vicini'},
 ascia:{e:'🪓',t:'Ascia',d:'La lanci e torna indietro: colpisce all\'andata e al ritorno. Solo da fermo.',cd:1.1,dmg:1.0,sp:330,boom:1,still:1,pr:11,unl:15,col:'#c0563a',ut:'Tempesta d\'asce',ud:'Otto asce in tutte le direzioni, che poi tornano'}
};
const DEN={
 ratto:{e:'🐀',ai:'chase',r:11,hp:20,spd:78,dmg:9,xp:4,c:1,from:1,cost:1,col:'#b9a58c'},
 pipi:{e:'🦇',ai:'weave',r:10,hp:12,spd:118,dmg:7,xp:4,c:1,from:2,cost:1,fly:1,col:'#8a6bd1'},
 schel:{e:'💀',ai:'shoot',r:12,hp:24,spd:60,dmg:8,xp:6,c:2,from:3,cost:2,col:'#e8e8e8'},
 fungo:{e:'🍄',ai:'ring',r:13,hp:34,spd:0,dmg:8,xp:6,c:2,from:5,cost:2,col:'#ff6b6b'},
 cing:{e:'🐗',ai:'charge',r:14,hp:42,spd:55,dmg:15,xp:8,c:2,from:7,cost:3,col:'#a8713a'},
 ragno:{e:'🕷️',ai:'chase',r:13,hp:30,spd:70,dmg:9,xp:6,c:2,from:9,cost:2,col:'#777'},
 ragnetto:{e:'🕷️',ai:'chase',r:7,hp:8,spd:105,dmg:5,xp:1,c:0,from:99,cost:1,col:'#777'},
 fanta:{e:'👻',ai:'chase',r:13,hp:40,spd:52,dmg:11,xp:8,c:2,from:12,cost:3,fly:1,col:'#cfe8ff'},
 mago:{e:'🧙',ai:'tele',r:12,hp:30,spd:0,dmg:9,xp:9,c:3,from:14,cost:3,col:'#b388ff'},
 bomba:{e:'💣',ai:'bomb',r:11,hp:16,spd:112,dmg:10,xp:5,c:1,from:6,cost:2,col:'#ff9f1c'},
 occhio:{e:'👁️',ai:'laser',r:12,hp:26,spd:40,dmg:10,xp:8,c:2,from:11,cost:3,col:'#ff5a7d'}
};
const DBS=[['👹','L\'Orco',['charge','ring','aim3']],['🐙','Il Kraken',['spiral','spawn','ring']],['🐉','Il Drago',['aim3','spiral','charge','ring']],['🧛','Il Conte',['spawn','aim3','ring','spiral']]];
const DBIO=[['#241c3f','#3a2f5e','#5a4a96'],['#1d2a3f','#2c4563','#4a78a6'],['#1f3326','#2f5a3a','#4f9460'],['#3a1d1d','#6b2a2a','#a64a3a'],['#33203f','#5b2f7a','#9a55c9']];
const DHP0=1,DGROW=.13,DGROW2=1.05; // crescita vita nemici: tarata con tools/bilancia_cripta.js
const dunHpS=n=>DHP0*(1+DGROW*(n-1))*Math.pow(DGROW2,n-1),dunDmS=n=>(1+.045*(n-1))*Math.pow(1.012,n-1),dunNeed=l=>Math.round(12+l*8+l*l*.9);

/* Talenti: [emoji, nome, descrizione, effetto, quando è disponibile] */
const DPK={
 forza:['💪','Forza','+25% danni',P=>P.dm*=1.25],
 rapido:['⚡','Mani svelte','+20% velocità d\'attacco',P=>P.as*=1.2],
 cuore:['❤️','Cuore grande','+25 vita massima e ti curi di 25',P=>{P.max+=25;P.hp=Math.min(P.max,P.hp+25)}],
 gambe:['🦵','Gambe leste','+12% velocità',P=>P.spd*=1.12,P=>P.spd<230],
 doppio:['🎯','Colpo doppio','Un proiettile in più. Con la spada: arco più ampio e +15% danni',P=>P.multi++,P=>P.multi<3],
 trapasso:['📌','Trapasso','I colpi attraversano un nemico in più',P=>P.pierce++,P=>P.w=='arco'&&P.pierce<3],
 rimbalzo:['🪃','Rimbalzo','I proiettili rimbalzano sui muri',P=>P.bnc++,P=>(P.w=='arco'||P.w=='bastone')&&P.bnc<2],
 lama:['🌀','Lama lunga','+25% raggio della spada',P=>P.area*=1.25,P=>P.w=='spada'&&P.area<1.9],
 critico:['💥','Occhio clinico','+15% colpi critici, che fanno danno doppio',P=>P.crit+=.15,P=>P.crit<.6],
 vampiro:['🩸','Sete','Recuperi 2 di vita per ogni nemico ucciso',P=>P.vamp+=2,P=>P.vamp<6],
 globo:['🔮','Globo guardiano','Una sfera ti gira intorno e ferisce chi tocca',P=>P.orb++,P=>P.orb<3],
 fuoco:['🔥','Colpi ardenti','I colpi bruciano per 2 secondi',P=>P.burn+=.35,P=>P.burn<1],
 gelo:['❄️','Tocco gelido','I colpi rallentano i nemici',P=>P.ice=1,P=>!P.ice],
 scatto:['💨','Scatto pronto','Lo scatto si ricarica il 30% più in fretta',P=>P.dmax*=.7,P=>P.dmax>1.3],
 pelle:['🛡️','Pelle dura','−12% danni subiti',P=>P.arm=1-(1-P.arm)*.88,P=>P.arm<.5],
 esplosivo:['💣','Morte esplosiva','I nemici uccisi esplodono e feriscono i vicini',P=>P.expl+=.5,P=>P.expl<1.5],
 fulmine:['🌩️','Fulmine a catena','Ogni 4 colpi parte un fulmine che salta tra i nemici',P=>P.chain++,P=>P.chain<3],
 scia:['☄️','Scatto tagliente','Lo scatto ferisce i nemici che attraversi',P=>P.dashd+=1,P=>P.dashd<3],
 barriera:['🫧','Barriera','Uno scudo ferma un colpo, poi si ricarica in 9 secondi',P=>{P.shm++;P.sh=P.shm},P=>P.shm<2],
 furia:['😡','Furia','Più sei ferito, più fai male: fino a +40% danni',P=>P.fury+=.4,P=>P.fury<.8],
 eco:['🔋','Carica rapida','L\'abilità speciale si ricarica il 35% più in fretta',P=>P.ug*=1.35,P=>P.ug<2.2],
 pozione:['🧪','Pozione','Recuperi metà della vita',P=>P.hp=Math.min(P.max,P.hp+P.max*.5),P=>P.hp<P.max*.6]
};
/* Migliorie permanenti: [emoji, nome, descrizione, livello massimo] */
const DUP={vita:['❤️','Vita','+12 vita',8],forza:['💪','Forza','+6% danni',8],svelto:['⚡','Rapidità','+4% velocità d\'attacco',8],pelle:['🛡️','Armatura','−3% danni subiti',8],monete:['🪙','Fiuto','+10% monete',8],carica:['⚡','Carica','+6% ricarica dell\'abilità speciale',8]};
const dunUpP=l=>Math.round(40*Math.pow(1.6,l));

/* ---------- Costruzione di eroe, nemici e stanza ---------- */
function dunP(meta,w,pk){
  const u=meta.up||{},P={w,x:DW/2,y:0,r:12,fx:0,fy:-1,aa:-1.57,max:100+12*(u.vita||0),dm:1+.06*(u.forza||0),as:1+.04*(u.svelto||0),spd:150,multi:0,pierce:0,bnc:0,crit:.05,vamp:0,orb:0,burn:0,ice:0,dmax:2.4,arm:.03*(u.pelle||0),area:1,coin:1+.1*(u.monete||0),dash:0,dcd:0,inv:0,acd:.4,lv:1,xp:0,pk:[],ult:0,ug:1+.06*(u.carica||0),expl:0,chain:0,hc:0,dashd:0,did:0,sh:0,shm:0,sht:0,fury:0,wk:0,rc:0};
  P.hp=P.max;P.hpv=P.max;(pk||[]).forEach(k=>{if(DPK[k]){DPK[k][3](P);P.pk.push(k)}});return P;
}
function dunPerks(P){return shuf(Object.keys(DPK).filter(k=>!DPK[k][4]||DPK[k][4](P))).slice(0,3)}
function dunMk(D,k,x,y,el){const T=DEN[k],hp=Math.round(T.hp*dunHpS(D.n)*(el?2.3:1));return {k,ai:T.ai,e:T.e,el,x,y,r:T.r*(el?1.25:1),hp,max:hp,spd:T.spd,dmg:T.dmg*dunDmS(D.n)*(el?1.2:1),t:dR(.9,2.2),st:0,sp:.7,fl:0,slow:0,burn:0,ph:Math.random()*6,fly:T.fly}}
const dunIn=(x,y,obs,pad)=>obs.some(b=>x>b[0]-pad&&x<b[0]+b[2]+pad&&y>b[1]-pad&&y<b[1]+b[3]+pad);
function dunPush(o,obs){let hit=null;for(const b of obs){const cx=Math.max(b[0],Math.min(o.x,b[0]+b[2])),cy=Math.max(b[1],Math.min(o.y,b[1]+b[3])),dx=o.x-cx,dy=o.y-cy,d=Math.hypot(dx,dy);
  if(d<o.r){if(d>.01){o.x=cx+dx/d*o.r;o.y=cy+dy/d*o.r}else o.y=b[1]-o.r;hit=b}}return hit}
function dunLos(a,b,obs){const dx=b.x-a.x,dy=b.y-a.y,n=Math.ceil(Math.hypot(dx,dy)/12);for(let i=1;i<n;i++)if(dunIn(a.x+dx*i/n,a.y+dy*i/n,obs,2))return false;return true}
function dunRoom(D){
  const H=D.H,P=D.p,n=D.n,boss=n%5==0;
  const T=[[],[[70,H*.38,44,44],[DW-114,H*.38,44,44]],[[DW/2-55,H*.42,110,30]],[[60,H*.26,40,40],[DW-100,H*.26,40,40],[60,H*.56,40,40],[DW-100,H*.56,40,40]],[[40,H*.44,90,26],[DW-130,H*.44,90,26]],[[DW/2-20,H*.28,40,40],[DW/2-20,H*.58,40,40]]];
  D.obs=boss?pick([T[0],T[1]]):n==1?T[0]:pick(T);D.en=[];D.sh=[];D.eb=[];D.pk=[];D.fx=[];D.br=[];D.w2=[];D.ul=null;D.tg=null;D.ban=null;D.fade=1;D.door=0;D.clear=false;D.fall=0;D.pit=[];
  if(!boss&&n>=3&&Math.random()<.4){const y=Math.round(H*.44);D.obs=[]; // stanza sospesa: voragini da aggirare o saltare con lo scatto
    D.pit=pick([[[WM,y,DW/2-42-WM,42],[DW/2+42,y,DW/2-42-WM,42]],[[WM,y,DW-2*WM,40]],[[WM,H*.3,66,H*.36],[DW-WM-66,H*.3,66,H*.36]],[[66,H*.3,84,44],[DW-150,H*.3,84,44],[66,H*.6,84,44],[DW-150,H*.6,84,44]]]).map(b=>b.map(Math.round))}
  P.sx=DW/2;P.sy=H-WB-26;D.deco=Array.from({length:9},()=>({x:dR(24,DW-24),y:dR(24,H-24),e:pick(['🦴','🕸️','·','·','▫️','🍂']),a:dR(0,6)}));D.next=false;D.boss=boss;P.x=DW/2;P.y=H-WB-26;P.dash=0;P.inv=.6;P.acd=.5;
  if(boss){const B=DBS[(n/5-1)%DBS.length],hp=Math.round(230*dunHpS(n));D.en.push({k:'boss',ai:'boss',e:B[0],nm:B[1],pat:B[2],pi:0,x:DW/2,y:H*.24,r:24,hp,max:hp,spd:34,dmg:14*dunDmS(n),t:1.4,st:0,sp:1,fl:0,slow:0,burn:0,ph:0});D.ban={t:2,txt:'⚠️ '+B[1]};return}
  let bud=2.5+n*.8,c=0;const pool=Object.keys(DEN).filter(k=>DEN[k].from<=n),list=[];
  while(bud>=.5&&c<14){const k=pick(pool);if(DEN[k].cost>bud+.5)continue;bud-=DEN[k].cost;c++;list.push(k)}
  const first=n>=4?Math.ceil(list.length*.6):list.length,el=n>=6&&Math.random()<.3?Math.floor(Math.random()*first):-1;
  list.slice(0,first).forEach((k,i)=>dunSpawn(D,k,i==el,H*.6));D.w2=list.slice(first);
  if(n>=3)for(let i=0,m=pick([0,1,1,2]);i<m;i++){for(let j=0;j<20;j++){const x=dR(40,DW-40),y=dR(H*.2,H*.72);if(!dunIn(x,y,D.obs,20)&&!dunIn(x,y,D.pit,16)){D.br.push({x,y,r:13,fuse:-1});break}}}
  if(n==1)D.ban={t:4,txt:{spada:'Avvicinati: la spada colpisce da sola',arco:'Fermati per tirare',bastone:'Tiri anche in corsa: tienili in fila',ascia:'Fermati vicino: l\'ascia va e torna'}[P.w]};
}
function dunSpawn(D,k,el,ymax){let x=DW/2,y=D.H*.2;for(let i=0;i<30;i++){x=dR(30,DW-30);y=dR(WT+22,ymax);if(!dunIn(x,y,D.obs,16)&&!dunIn(x,y,D.pit,14)&&Math.hypot(x-D.p.x,y-D.p.y)>120)break}D.en.push(dunMk(D,k,x,y,el))}
function dunNew(meta,run,H){const D={n:run.n,H,t:0,jx:0,jy:0,joy:null,coins:0,banked:0,kills:0,shake:0,hurt:0,hs:0,cmb:0,ct:0,cp:0,best:0,pend:0,pick:null,pause:false,dead:false,cx:null,s:1,p:dunP(meta,run.w,run.pk)};
  const P=D.p;P.lv=run.lv||1;P.xp=run.xp||0;if(run.hp!=null)P.hp=Math.min(P.max,run.hp);dunRoom(D);return D}

/* ---------- Effetti di gioco ---------- */
function dunSfx(k){if(typeof beep!='function')return;const m={sw:[520,.04,.05,'triangle'],sh:[760,.03,.04,'triangle'],hit:[220,.05,.07,'square'],die:[140,.1,.1,'sawtooth'],hurt:[110,.2,.18,'square'],da:[900,.08,.06,'sine'],lv:[1047,.2,.1,'triangle'],clr:[784,.18,.1,'triangle'],ult:[330,.3,.14,'sawtooth'],zap:[1400,.06,.06,'square'],sh2:[1200,.1,.08,'sine']}[k];if(m)beep(...m);
  if(k=='boom'&&typeof boom=='function')boom();if((k=='hurt'||k=='boom')&&typeof vib=='function')vib(k=='hurt'?60:25)}
const dunAD=(P,m)=>10*m*P.dm*(1+P.fury*(1-P.hp/P.max)); // danno di un tuo colpo
function dunPart(D,x,y,c,n,v){if(D.fx.length>260)return;for(let i=0;i<n;i++){const a=Math.random()*6.283,s=dR(.3,1)*(v||110);D.fx.push({k:'p',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:dR(.25,.55),c,s:dR(2,4.5)})}}
function dunEb(D,e,a,sp){D.eb.push({x:e.x,y:e.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,r:6,dmg:e.dmg})}
/* src = colpo diretto dell'eroe: conta per il fulmine a catena */
function dunHit(D,e,dmg,a,src){
  if(e.dead)return;const P=D.p,c=Math.random()<P.crit;dmg=Math.round(dmg*(c?2:1)*dR(.92,1.08));e.hp-=dmg;e.fl=.12;if(e.spd&&e.k!='boss'){e.x+=Math.cos(a)*5;e.y+=Math.sin(a)*5}
  if(P.burn)e.burn=2;if(P.ice&&e.k!='boss')e.slow=1.4;D.fx.push({k:'n',x:e.x+dR(-6,6),y:e.y-e.r,txt:(c?'💥':'')+dmg,t:.65,c:c?'#ffc933':'#fff',big:c});dunPart(D,e.x,e.y,c?'#ffc933':'#fff',c?6:3,90);dunSfx('hit');if(c)D.hs=Math.max(D.hs,.03);
  if(src&&P.chain&&++P.hc>=4){P.hc=0;let from=e;const done=[e];for(let i=0;i<1+P.chain*2;i++){let t=null,bd=120;for(const o of D.en){if(o.dead||o.sp>0||done.includes(o))continue;const d=Math.hypot(o.x-from.x,o.y-from.y);if(d<bd){bd=d;t=o}}if(!t)break;D.fx.push({k:'z',x:from.x,y:from.y,x2:t.x,y2:t.y,t:.18});done.push(t);dunHit(D,t,dunAD(P,.8),0);from=t}dunSfx('zap')}
  if(e.hp<=0)dunKill(D,e);
}
function dunBoom(D,x,y,r,de,dp){
  D.fx.push({k:'bo',x,y,r,t:.38});dunPart(D,x,y,'#ffb02e',14,190);dunPart(D,x,y,'#ff5a3a',8,120);D.shake=Math.max(D.shake,.45);dunSfx('boom');const P=D.p;D._bd=(D._bd||0)+1;
  if(D._bd<4)for(const e of D.en)if(!e.dead&&e.sp<=0&&Math.hypot(e.x-x,e.y-y)<r+e.r)dunHit(D,e,de,Math.atan2(e.y-y,e.x-x));
  for(const b of D.br)if(!b.dead&&b.fuse<0&&Math.hypot(b.x-x,b.y-y)<r+b.r)b.fuse=.14;
  if(dp&&P.inv<=0&&Math.hypot(P.x-x,P.y-y)<r+P.r)dunHurt(D,dp);D._bd--;
}
function dunKill(D,e){
  if(e.dead)return;e.dead=1;const P=D.p,T=e.k=='boss'?{xp:40,c:25,col:'#ff7a45'}:DEN[e.k],m=e.el?3:1;D.kills++;D.cmb++;D.ct=2.6;D.cp=.25;D.best=Math.max(D.best,D.cmb);
  const coins=T.c*P.coin*(e.el?4:1)*(1+Math.min(1,.05*D.cmb));D.coins+=coins;P.xp+=T.xp*m;P.ult=Math.min(1,P.ult+.035*P.ug*m);while(P.xp>=dunNeed(P.lv)){P.xp-=dunNeed(P.lv);P.lv++;D.pend++}
  if(P.vamp)P.hp=Math.min(P.max,P.hp+P.vamp);dunPart(D,e.x,e.y,T.col||'#fff',e.k=='boss'?40:12,e.k=='boss'?260:150);D.fx.push({k:'rg',x:e.x,y:e.y,r:e.r*2.4,t:.3,c:T.col||'#fff'});
  for(let i=0;i<Math.min(5,Math.ceil(coins));i++)D.fx.push({k:'c',x:e.x,y:e.y,vx:dR(-120,120),vy:dR(-160,-40),t:1});dunSfx('die');D.hs=Math.max(D.hs,e.k=='boss'?.22:.035);
  if(e.k=='boss'){D.shake=.7;D.pk.push({x:e.x-16,y:e.y},{x:e.x+16,y:e.y})}else if((e.el||Math.random()<.07)&&!dunIn(e.x,e.y,D.pit,4))D.pk.push({x:e.x,y:e.y});
  if(e.k=='ragno')for(let i=0;i<2;i++){const s=dunMk(D,'ragnetto',e.x+dR(-12,12),e.y+dR(-12,12));s.sp=.25;D.en.push(s)}
  if(P.expl)dunBoom(D,e.x,e.y,46,dunAD(P,2*P.expl),0);
}
function dunHurt(D,dmg){const P=D.p;
  if(P.sh>0){P.sh--;P.sht=9;P.inv=.5;D.fx.push({k:'rg',x:P.x,y:P.y,r:34,t:.3,c:'#8fe0ff'});dunSfx('sh2');return}
  P.hp-=dmg*(1-P.arm);P.inv=.75;D.shake=.4;D.hurt=.3;D.hs=Math.max(D.hs,.06);D.cmb=0;dunPart(D,P.x,P.y,'#ff3d68',8,140);dunSfx('hurt');if(P.hp<=0){P.hp=0;D.dead=true}}
function dunDash(D){const P=D.p;if(P.dcd>0||D.pause||D.dead)return false;const m=Math.hypot(D.jx,D.jy);if(m>.2){P.fx=D.jx/m;P.fy=D.jy/m}P.dash=.17;P.did++;P.inv=Math.max(P.inv,.32);P.dcd=P.dmax;dunPart(D,P.x,P.y+8,'rgba(255,255,255,.5)',6,60);dunSfx('da');return true}
/* Abilità speciale: una per arma, si carica col tempo e con le uccisioni */
function dunUlt(D){
  const P=D.p;if(P.ult<1||D.pause||D.dead)return false;P.ult=0;D.shake=Math.max(D.shake,.3);D.hs=.05;dunSfx('ult');D.fx.push({k:'rg',x:P.x,y:P.y,r:70,t:.35,c:DWP[P.w].col});
  if(P.w=='spada'){D.ul={k:'spin',t:.62,tk:0};P.inv=Math.max(P.inv,.75)}
  else if(P.w=='arco')D.ul={k:'rain',t:.36,tk:0,n:0};
  else if(P.w=='bastone'){const r=165;D.fx.push({k:'nv',x:P.x,y:P.y,r,t:.45});for(const e of D.en)if(!e.dead&&e.sp<=0&&Math.hypot(e.x-P.x,e.y-P.y)<r+e.r){e.slow=e.k=='boss'?1.5:3.2;dunHit(D,e,dunAD(P,4.5),Math.atan2(e.y-P.y,e.x-P.x))}D.eb=D.eb.filter(b=>Math.hypot(b.x-P.x,b.y-P.y)>r)}
  else for(let i=0;i<8;i++){const a=i*.785;D.sh.push({x:P.x,y:P.y,vx:Math.cos(a)*330,vy:Math.sin(a)*330,r:11,dmg:dunAD(P,1.7),pierce:0,bnc:0,life:.6,hit:[],boom:1,a,w:'ascia'})}
  return true;
}

/* ---------- Come si muovono i nemici ---------- */
const DAI={
 chase(D,e,ux,uy,d,sf){e.x+=ux*e.spd*sf;e.y+=uy*e.spd*sf},
 weave(D,e,ux,uy,d,sf){const s=Math.sin(D.t*5+e.ph)*.9;e.x+=(ux-uy*s)*e.spd*sf;e.y+=(uy+ux*s)*e.spd*sf},
 shoot(D,e,ux,uy,d,sf){const m=d>190?1:d<120?-1:0,sd=e.ph>3?1:-1;e.x+=(ux*m-uy*sd*.5)*e.spd*sf;e.y+=(uy*m+ux*sd*.5)*e.spd*sf;
   if(e.t<=.45)e.tel=1;if(e.t<=0){e.tel=0;e.t=dR(1.7,2.4);dunEb(D,e,Math.atan2(uy,ux),170)}},
 ring(D,e){if(e.t<=.5)e.tel=1;if(e.t<=0){e.tel=0;e.t=2.6;e.st^=1;for(let i=0;i<6;i++)dunEb(D,e,i*1.047+e.st*.52,120)}},
 charge(D,e,ux,uy,d,sf){
   if(e.st==0){e.x+=ux*e.spd*sf;e.y+=uy*e.spd*sf;if(e.t<=0){if(d<240){e.st=1;e.t=.6;e.cx=ux;e.cy=uy;e.tel=1}else e.t=.3}}
   else if(e.st==1){if(e.t<=0){e.st=2;e.t=.55;e.tel=0}}
   else{e.x+=e.cx*390*sf;e.y+=e.cy*390*sf;if(e.t<=0){e.st=0;e.t=dR(1,1.6)}}},
 tele(D,e){
   if(e.st==0&&e.t<=0){for(let i=0;i<20;i++){const x=dR(40,DW-40),y=dR(40,D.H-40);if(!dunIn(x,y,D.obs,16)&&!dunIn(x,y,D.pit,8)&&y>WT+20&&Math.hypot(x-D.p.x,y-D.p.y)>130){D.fx.push({k:'pf',x:e.x,y:e.y,t:.3});e.x=x;e.y=y;break}}e.st=1;e.t=.6;e.tel=1}
   else if(e.st==1&&e.t<=0){const a=Math.atan2(D.p.y-e.y,D.p.x-e.x);[-.3,0,.3].forEach(o=>dunEb(D,e,a+o,150));e.st=0;e.t=dR(1.8,2.6);e.tel=0}},
 bomb(D,e,ux,uy,d,sf){if(e.st==0){e.x+=ux*e.spd*sf;e.y+=uy*e.spd*sf;if(d<52){e.st=1;e.t=.75;e.tel=3}}else if(e.t<=0){e.dead=1;dunBoom(D,e.x,e.y,62,e.dmg*2.5,e.dmg*1.6)}},
 laser(D,e,ux,uy,d,sf){
   if(d>210){e.x+=ux*e.spd*sf;e.y+=uy*e.spd*sf}
   if(e.st==0){if(e.t<=0){e.st=1;e.t=.95;e.tel=2;e.cx=ux;e.cy=uy}}
   else{if(e.t>.32){e.cx=ux;e.cy=uy}if(e.t<=0){const P=D.p,px=P.x-e.x,py=P.y-e.y;D.fx.push({k:'bm',x:e.x,y:e.y,cx:e.cx,cy:e.cy,t:.2});dunSfx('zap');if(px*e.cx+py*e.cy>0&&Math.abs(px*e.cy-py*e.cx)<P.r+5&&P.inv<=0)dunHurt(D,e.dmg*1.3);e.st=0;e.t=dR(2.4,3.2);e.tel=0}}},
 boss(D,e,ux,uy,d,sf,dt){
   const rg=e.hp<e.max/2?.72:1;
   if(e.st==0){e.x+=ux*e.spd*sf;e.y+=uy*e.spd*sf;if(e.t<=0){e.at=e.pat[e.pi++%e.pat.length];e.st=1;e.t=.7*rg;e.tel=1;e.cx=ux;e.cy=uy}}
   else if(e.st==1){if(e.t<=0){e.tel=0;e.st=2;e.k2=0;e.r2=0;e.t=e.at=='spiral'?2.2:e.at=='charge'?.6:e.at=='aim3'?1:.1;
     if(e.at=='ring')for(let i=0;i<14;i++)dunEb(D,e,i*.449+e.pi,125);
     if(e.at=='spawn')for(let i=0;i<3;i++){const m=dunMk(D,D.n>12?'pipi':'ratto',e.x+dR(-40,40),e.y+dR(-40,40));m.sp=.5;D.en.push(m)}}}
   else{
     if(e.at=='spiral'){e.k2-=dt;if(e.k2<=0){e.k2=.1;dunEb(D,e,D.t*3.3,135)}}
     if(e.at=='aim3'){e.k2-=dt;if(e.k2<=0){e.k2=.34;const a=Math.atan2(uy,ux);[-.22,0,.22].forEach(o=>dunEb(D,e,a+o,175))}}
     if(e.at=='charge'){e.x+=e.cx*360*sf;e.y+=e.cy*360*sf}
     if(e.t<=0){if(e.at=='ring'&&!e.r2){e.r2=1;e.t=.5;for(let i=0;i<14;i++)dunEb(D,e,i*.449+.22,125)}else{e.st=0;e.t=dR(1.1,1.7)*rg}}}}
};

/* ---------- Un passo di simulazione ---------- */
function dunStep(D,dt){
  const P=D.p,H=D.H,obs=D.obs;D.fade=Math.max(0,D.fade-dt*3.5);if(D.hs>0){D.hs-=dt;return}
  D.t+=dt;D.shake=Math.max(0,D.shake-dt*3);D.hurt=Math.max(0,D.hurt-dt);D.cp=Math.max(0,D.cp-dt);if(D.ban&&(D.ban.t-=dt)<=0)D.ban=null;if(D.ct>0&&(D.ct-=dt)<=0)D.cmb=0;
  P.ult=Math.min(1,P.ult+dt/11*P.ug);P.rc=Math.max(0,P.rc-dt*6);P.hpv+=(P.hp-P.hpv)*Math.min(1,dt*(P.hp<P.hpv?3:12));if(P.sh<P.shm&&(P.sht-=dt)<=0){P.sh++;P.sht=9;D.fx.push({k:'rg',x:P.x,y:P.y,r:26,t:.3,c:'#8fe0ff'})}if(D.clear)D.door=Math.min(1,D.door+dt*3);
  if(D.fall>0&&(D.fall-=dt)<=0){P.x=P.sx;P.y=P.sy;P.hp=Math.max(1,P.hp-P.max*.1);P.inv=1;D.hurt=.25;D.cmb=0;dunPart(D,P.x,P.y,'#fff',10,120)}
  const gobs=D.pit.length?obs.concat(D.pit):obs;let mx=D.fall>0?0:D.jx,my=D.fall>0?0:D.jy,mg=Math.hypot(mx,my);if(mg>1){mx/=mg;my/=mg;mg=1}const mov=mg>.2;
  if(P.dash>0){P.dash-=dt;P.x+=P.fx*460*dt;P.y+=P.fy*460*dt;D.fx.push({k:'gh',x:P.x,y:P.y,t:.2});
    if(P.dashd)for(const e of D.en)if(!e.dead&&e.sp<=0&&e.dh!==P.did&&Math.hypot(e.x-P.x,e.y-P.y)<e.r+P.r+10){e.dh=P.did;dunHit(D,e,dunAD(P,1.4*P.dashd),Math.atan2(P.fy,P.fx))}}else if(mov){const v=P.spd*Math.min(1,mg*1.2)*dt/mg;P.x+=mx*v;P.y+=my*v;P.fx=mx/mg;P.fy=my/mg;P.wk+=dt*13*Math.min(1,mg*1.2);if(Math.random()<dt*9)D.fx.push({k:'p',x:P.x-P.fx*8,y:P.y+11,vx:dR(-12,12),vy:dR(-14,0),t:.3,c:'rgba(255,255,255,.22)',s:3})}
  P.dcd=Math.max(0,P.dcd-dt);P.inv=Math.max(0,P.inv-dt);P.acd-=dt;dunPush(P,obs);P.x=Math.max(WM+P.r,Math.min(DW-WM-P.r,P.x));
  if(D.clear&&Math.abs(P.x-DW/2)<DG-P.r+4){if(P.y<WT-8){D.next=true;return}}else P.y=Math.max(WT+P.r-4,P.y);
  P.y=Math.min(H-WB-P.r,P.y);
  if(D.fall<=0&&P.dash<=0){if(dunIn(P.x,P.y,D.pit,-5)){D.fall=.55;P.inv=Math.max(P.inv,.6);dunSfx('da')}else if((D.sft=(D.sft||0)+dt)>.12){D.sft=0;P.sx=P.x;P.sy=P.y}}
  /* attacco automatico */
  const W=DWP[P.w],live=D.en.filter(e=>e.sp<=0&&!e.dead);
  const hitBr=(x,y,r)=>{for(const b of D.br)if(!b.dead&&b.fuse<0&&Math.hypot(b.x-x,b.y-y)<r+b.r){b.fuse=.01;return true}return false};
  if(P.acd<=0&&live.length&&P.dash<=0&&!D.ul&&D.fall<=0&&(!W.still||!mov)){
    if(W.melee){const rg=W.rng*P.area;let t=null,bd=1e9;for(const e of live){const d=Math.hypot(e.x-P.x,e.y-P.y)-e.r;if(d<rg&&d<bd){bd=d;t=e}}
      if(t){const a=Math.atan2(t.y-P.y,t.x-P.x),half=1.25+.45*P.multi;P.aa=a;D.tg=t;P.acd=W.cd/P.as;D.fx.push({k:'sl',a,h:half,r:rg,t:.2,d:(P.sd=-(P.sd||1))});dunSfx('sw');hitBr(P.x+Math.cos(a)*rg*.6,P.y+Math.sin(a)*rg*.6,rg*.5);
        for(const e of live){if(Math.hypot(e.x-P.x,e.y-P.y)-e.r<rg){let da=Math.atan2(e.y-P.y,e.x-P.x)-a;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)<half)dunHit(D,e,dunAD(P,W.dmg*(1+.15*P.multi)),a,1)}}}}
    else{let t=null,bd=1e9;for(const e of live){let d=Math.hypot(e.x-P.x,e.y-P.y);if(!dunLos(P,e,obs))d+=400;if(d<bd){bd=d;t=e}}
      const a=Math.atan2(t.y-P.y,t.x-P.x),n=1+P.multi;P.aa=a;D.tg=t;P.rc=1;P.acd=W.cd/P.as;dunSfx('sh');
      for(let i=0;i<n;i++){const b=a+(i-(n-1)/2)*.17;D.sh.push({x:P.x,y:P.y,vx:Math.cos(b)*W.sp,vy:Math.sin(b)*W.sp,r:W.pr||5,dmg:dunAD(P,W.dmg),pierce:(W.pierce||0)+P.pierce,bnc:P.bnc,life:W.boom?.5:2.4,hit:[],boom:W.boom?1:0,a:b,w:P.w})}}
  }
  if(D.ul){const U=D.ul;U.t-=dt;U.tk-=dt;
    if(U.k=='spin'){P.aa+=dt*26;if(U.tk<=0){U.tk=.1;const rg=92*P.area;D.fx.push({k:'sp',r:rg,t:.14});for(const e of live)if(!e.dead&&Math.hypot(e.x-P.x,e.y-P.y)<rg+e.r)dunHit(D,e,dunAD(P,1.35),Math.atan2(e.y-P.y,e.x-P.x));hitBr(P.x,P.y,rg)}}
    else if(U.tk<=0){U.tk=.12;for(let i=0;i<14;i++){const a=i*.449+U.n*.22;D.sh.push({x:P.x,y:P.y,vx:Math.cos(a)*430,vy:Math.sin(a)*430,r:5,dmg:dunAD(P,1),pierce:1+P.pierce,bnc:P.bnc,life:1.6,hit:[],boom:0,a,w:'arco'})}U.n++;dunSfx('sh')}
    if(U.t<=0)D.ul=null}
  /* i tuoi colpi */
  for(const s of D.sh){
    if(s.boom==2){const dx=P.x-s.x,dy=P.y-s.y,d=Math.hypot(dx,dy)||1;s.vx=dx/d*380;s.vy=dy/d*380;if(d<16){s.dead=1;continue}}
    s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;
    if(s.boom){s.a+=dt*14;if(s.boom==1&&(s.life<=0||s.x<WM||s.x>DW-WM||s.y<WT-10||s.y>H-WB)){s.boom=2;s.hit=[]}}
    else{if(s.life<=0)s.dead=1;const wx=s.x<WM||s.x>DW-WM,wy=s.y<WT-10||s.y>H-WB,ob=dunIn(s.x,s.y,obs,0);
      if(wx||wy||ob){if(s.bnc>0){s.bnc--;if(wx)s.vx=-s.vx;if(wy)s.vy=-s.vy;if(ob&&!wx&&!wy){s.vx=-s.vx;s.vy=-s.vy}s.x+=s.vx*dt*2;s.y+=s.vy*dt*2;s.a=Math.atan2(s.vy,s.vx);s.hit=[]}else s.dead=1}}
    if(s.dead)continue;if(D.fx.length<240&&Math.random()<dt*30)D.fx.push({k:'p',x:s.x,y:s.y,vx:0,vy:0,t:.22,c:s.w=='bastone'?'#b388ff':s.w=='arco'?'#ffe9a8':'#ddd',s:s.w=='bastone'?4:2});
    if(!s.boom||s.boom==1){if(hitBr(s.x,s.y,s.r)&&!s.boom&&s.pierce<5){s.dead=1;continue}}
    for(const e of live){if(e.dead||s.hit.includes(e))continue;if(Math.hypot(e.x-s.x,e.y-s.y)<e.r+s.r){dunHit(D,e,s.dmg,Math.atan2(s.vy,s.vx),1);s.hit.push(e);if(!s.boom){if(s.pierce>0)s.pierce--;else{s.dead=1;break}}}}
  }
  for(let i=0;i<P.orb;i++){const a=D.t*3.2+i*6.283/P.orb,ox=P.x+Math.cos(a)*42,oy=P.y+Math.sin(a)*42;for(const e of live)if(!e.dead&&(e.oc||0)<=0&&Math.hypot(e.x-ox,e.y-oy)<e.r+8){e.oc=.45;dunHit(D,e,7*P.dm,a)}}
  /* nemici */
  for(const e of D.en){
    if(e.dead)continue;if(e.sp>0){e.sp-=dt;continue}
    e.fl=Math.max(0,e.fl-dt);e.oc=Math.max(0,(e.oc||0)-dt);if(e.slow>0)e.slow-=dt;if(e.burn>0){e.burn-=dt;e.hp-=P.burn*10*P.dm*dt;if(e.hp<=0){dunKill(D,e);continue}}
    const k=e.slow>0?.55:1,dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1;e.t-=dt*k;DAI[e.ai](D,e,dx/d,dy/d,d,k*dt,dt);
    if(!e.fly){const b=dunPush(e,gobs);if(b&&e.spd&&e.st!=2){ // bloccato da un ostacolo: scivola lungo il bordo verso il lato del giocatore
      const cx=b[0]+b[2]/2,cy=b[1]+b[3]/2,v=Math.max(e.spd,60)*k*dt;if(e.x>b[0]&&e.x<b[0]+b[2])e.x+=(Math.abs(P.x-cx)>b[2]/2?Math.sign(P.x-cx):e.x>=cx?1:-1)*v;else e.y+=(Math.abs(P.y-cy)>b[3]/2?Math.sign(P.y-cy):e.y>=cy?1:-1)*v}}
    e.x=Math.max(WM+e.r,Math.min(DW-WM-e.r,e.x));e.y=Math.max(WT+e.r-4,Math.min(H-WB-e.r,e.y));
    if(e.ai!='bomb'&&!e.dead&&Math.hypot(P.x-e.x,P.y-e.y)<e.r+P.r-2&&P.inv<=0)dunHurt(D,e.dmg);
  }
  for(let i=0;i<D.en.length;i++)for(let j=i+1;j<D.en.length;j++){const a=D.en[i],b=D.en[j];if(a.sp>0||b.sp>0||a.dead||b.dead)continue;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,o=a.r+b.r-d;if(o>0){const k=o/d/2;if(a.spd){a.x-=dx*k;a.y-=dy*k}if(b.spd){b.x+=dx*k;b.y+=dy*k}}}
  for(const b of D.eb){b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.x<WM||b.x>DW-WM||b.y<WT-10||b.y>H-WB||dunIn(b.x,b.y,obs,0)){b.dead=1;continue}if(P.inv<=0&&Math.hypot(b.x-P.x,b.y-P.y)<b.r+P.r-3){b.dead=1;dunHurt(D,b.dmg)}}
  for(const h of D.pk)if(Math.hypot(h.x-P.x,h.y-P.y)<30){h.dead=1;P.hp=Math.min(P.max,P.hp+P.max*.15);D.fx.push({k:'n',x:P.x,y:P.y-20,txt:'+❤️',t:.7,c:'#4ff0a8'});dunPart(D,P.x,P.y,'#4ff0a8',8,90)}
  for(const b of D.br)if(b.fuse>=0&&!b.dead&&(b.fuse-=dt)<=0){b.dead=1;dunBoom(D,b.x,b.y,72,28*dunHpS(D.n),14*dunDmS(D.n))}
  for(const f of D.fx){f.t-=dt;if(f.k=='p'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.92;f.vy*=.92}else if(f.k=='n')f.y-=34*dt;else if(f.k=='c'){const dx=P.x-f.x,dy=P.y-f.y,d=Math.hypot(dx,dy)||1,k=f.t<.75?900:0;f.vx+=dx/d*k*dt;f.vy+=dy/d*k*dt+(k?0:300*dt);f.vx*=.94;f.vy*=.94;f.x+=f.vx*dt;f.y+=f.vy*dt;if(k&&d<14)f.t=0}}
  D.en=D.en.filter(e=>!e.dead);D.sh=D.sh.filter(s=>!s.dead);D.eb=D.eb.filter(b=>!b.dead);D.pk=D.pk.filter(h=>!h.dead);D.br=D.br.filter(b=>!b.dead);D.fx=D.fx.filter(f=>f.t>0);if(D.tg&&D.tg.dead)D.tg=null;
  if(D.w2.length&&D.en.length<=1){D.w2.forEach(k=>dunSpawn(D,k,false,H*.75));D.w2=[];D.ban={t:1.2,txt:'Seconda ondata!'}}
  if(!D.clear&&!D.en.length&&!D.w2.length){D.clear=true;D.eb=[];dunSfx('clr');dunPart(D,DW/2,WM+6,'#ffc933',16,160);if(D.boss){P.hp=Math.min(P.max,P.hp+P.max*.35);D.pend++}}
  if(D.pend>0&&!D.pick&&!D.dead){D.pick=dunPerks(P);D.pause=true}
}
function dunTake(D,i){const k=D.pick[i],P=D.p;DPK[k][3](P);P.pk.push(k);D.fx.push({k:'rg',x:P.x,y:P.y,r:60,t:.4,c:'#ffc933'});D.pend--;D.pick=D.pend>0?dunPerks(P):null;if(!D.pick)D.pause=false;return k}

/* ---------- Menu, partita e salvataggio ---------- */
let DN=null;
function dunMeta(){if(!S.dun)S.dun={coins:0,up:{},best:0,run:null,w:'spada'};return S.dun}
function dunMenu(keep){
  stopAll();CUR=null;INGAME=false;SER=null;closeSheets();DN=null;const M=dunMeta();if(!DWP[M.w]||DWP[M.w].unl>M.best)M.w='spada';
  screen({keep,top:{title:''},body:`<div class="hero sm"><div class="logo">🗡️</div><h1>Sotterranei</h1><p class="sub">Azione in tempo reale: una stanza dopo l'altra, un boss ogni 5. Quante ne superi?</p></div>
   <div class="cubstat"><span>🏁 Record <b>${M.best}</b> stanze</span><span>🪙 <b>${Math.floor(M.coins)}</b></span></div>
   <section class="card"><h3 class="cap">Come si gioca</h3><p style="margin:0">👆 Trascina il dito per muoverti. L'eroe attacca da solo il nemico più vicino. 💨 è lo scatto: un balzo che ti rende intoccabile e ti fa saltare le voragini. ⚡ è l'abilità speciale dell'arma, quando è carica. Spara ai barili 🛢️ per farli esplodere. A stanza vuota, esci dalla porta in alto.</p></section>
   <section class="card"><h3 class="cap">Arma</h3><div class="rwsel" style="grid-template-columns:repeat(4,1fr)">${Object.keys(DWP).map(k=>{const W=DWP[k],ok=W.unl<=M.best;return `<button class="${k==M.w?'on':''}" ${ok?`onclick="dunMeta().w='${k}';save();dunMenu(1)"`:'disabled style="opacity:.45"'}><b>${ok?W.e:'🔒'}</b>${ok?W.t:'Stanza '+W.unl}</button>`}).join('')}</div><p style="margin:12px 0 0">${DWP[M.w].d}</p><p style="margin:8px 0 0">⚡ <b>${DWP[M.w].ut}</b>: ${DWP[M.w].ud}.</p></section>
   <section class="card"><h3 class="cap">Migliorie permanenti</h3>${Object.keys(DUP).map(k=>{const U=DUP[k],l=M.up[k]||0,c=dunUpP(l),mx=l>=U[3];return `<div class="rsk"><b>${U[0]}</b><span><strong>${U[1]} ${l}/${U[3]}</strong><small>${U[2]} per grado</small></span>${mx?'<em class="rtag">max</em>':`<button class="dbuy" ${M.coins>=c?'':'disabled'} onclick="dunBuy('${k}')">🪙 ${c}</button>`}</div>`}).join('')}</section>`,
   foot:M.run?`<button class="btn big" onclick="dunPlay(1)">▶️ Riprendi dalla stanza ${M.run.n}</button><button class="btn sec" onclick="dunPlay()">Nuova discesa</button>`:`<button class="btn big" onclick="dunPlay()">▶️ Scendi</button>`});
}
function dunBuy(k){const M=dunMeta(),l=M.up[k]||0,c=dunUpP(l);if(l>=DUP[k][3]||M.coins<c)return;M.coins-=c;M.up[k]=l+1;save();tune([523,784]);dunMenu(1)}
function dunBank(D){const M=dunMeta();M.coins+=D.coins-D.banked;D.banked=D.coins}
function dunPlay(resume){
  stopAll();ac();if(typeof wake=='function')wake();const M=dunMeta();if(!resume||!M.run)M.run={n:1,hp:null,w:M.w,lv:1,xp:0,pk:[]};save();
  screen({top:{title:'🗡️ Sotterranei'},nobar:true,body:`<div class="dwrap" id="dw"><div class="dstage"><canvas id="dc"></canvas><div class="dpick" id="dp" hidden></div></div><div class="dbar"><span>👆 Trascina ovunque per muoverti</span><div><button class="ddash dult" id="du" aria-label="Abilità speciale">⚡</button><button class="ddash" id="dd" aria-label="Scatto">💨</button></div></div></div>`});
  const cv=$('#dc'),cw=Math.min($('#dw').clientWidth||DW,460),s0=cw/DW,H=Math.round(Math.max(400,Math.min((window.innerHeight||760)-178,cw*1.85))/s0),dpr=Math.min(2,window.devicePixelRatio||1);
  cv.style.width=cw+'px';cv.style.height=H*s0+'px';cv.width=Math.round(cw*dpr);cv.height=Math.round(H*s0*dpr);
  const D=dunNew(M,M.run,H);D.s=s0*dpr;D.cx=cv.getContext&&cv.getContext('2d');DN=D;G=D;
  const pad=$('#dw'),pos=e=>{const b=cv.getBoundingClientRect();return [(e.clientX-b.left)/s0,(e.clientY-b.top)/s0]};
  pad.addEventListener('pointerdown',e=>{if(e.target.closest('#dd,#du,#dp'))return;e.preventDefault();if(D.joy)return;const [x,y]=pos(e);D.joy={id:e.pointerId,ox:x,oy:y,x,y};try{pad.setPointerCapture(e.pointerId)}catch(_){}});
  pad.addEventListener('pointermove',e=>{const j=D.joy;if(!j||e.pointerId!==j.id)return;const [x,y]=pos(e);j.x=x;j.y=y;let dx=x-j.ox,dy=y-j.oy;const d=Math.hypot(dx,dy);if(d>48){j.ox+=dx/d*(d-48);j.oy+=dy/d*(d-48);dx=x-j.ox;dy=y-j.oy}D.jx=dx/34;D.jy=dy/34});
  const up=e=>{if(D.joy&&e.pointerId===D.joy.id){D.joy=null;D.jx=D.jy=0}};['pointerup','pointercancel'].forEach(t=>pad.addEventListener(t,up));
  $('#dd').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();dunDash(D)});$('#du').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();dunUlt(D)});
  const K={};const kb=()=>{D.jx=(K.ArrowRight||K.d?1:0)-(K.ArrowLeft||K.a?1:0);D.jy=(K.ArrowDown||K.s?1:0)-(K.ArrowUp||K.w?1:0)};
  window.onkeydown=e=>{if(G!==D)return;if(e.key==' '){e.preventDefault();return dunDash(D)}if(e.key=='e'||e.key=='Enter')return dunUlt(D);K[e.key]=1;kb()};window.onkeyup=e=>{if(G!==D)return;K[e.key]=0;kb()};
  RBACK=()=>{D.pause=true;D.joy=null;D.jx=D.jy=0;sheet(`<h2>Pausa</h2><p class="muted center">Stanza ${D.n}. Se esci riprendi dall'inizio di questa stanza.</p>${D.p.pk.length?`<p class="center" style="font-size:22px;letter-spacing:2px">${D.p.pk.map(k=>DPK[k][0]).join('')}</p>`:''}<button class="btn" onclick="closeSheets();if(DN&&!DN.pick)DN.pause=false">Continua</button><button class="btn sec" onclick="closeSheets();dunBank(DN);save();dunMenu()">Esci</button>`)};
  let last=performance.now(),dcd=false,up0=-1;
  const loop=t=>{if(G!==D)return;const dt=Math.min(.034,(t-last)/1000);last=t;
    if(!D.pause&&!D.dead)dunStep(D,dt);dunDraw(D);
    if(D.dead)return dunOver(D);if(D.next)dunAdvance(D);
    if(D.pick&&$('#dp').hidden)dunPickUI(D);const c=D.p.dcd>0;if(c!==dcd){dcd=c;$('#dd').classList.toggle('cd',c)}const u=Math.floor(D.p.ult*20);if(u!==up0){up0=u;const b=$('#du');b.style.setProperty('--p',u*5+'%');b.classList.toggle('rdy',u>=20)}
    RAF=requestAnimationFrame(loop)};
  RAF=requestAnimationFrame(loop);
}
function dunPickUI(D){const el=$('#dp');if(!el||!D.pick)return;dunSfx('lv');
  el.innerHTML=`<h2>${D.clear&&D.boss?'🎁 Premio del boss':'⬆️ Livello '+D.p.lv}</h2><p class="muted">Scegli un talento</p>${D.pick.map((k,i)=>`<button class="rit rbv" style="--rc:#ffc933" onclick="dunTakeUI(${i})"><b class="re">${DPK[k][0]}</b><span><strong>${DPK[k][1]}</strong><small>${DPK[k][2]}</small></span></button>`).join('')}`;el.hidden=false}
function dunTakeUI(i){const D=DN;if(!D||!D.pick)return;dunTake(D,i);const el=$('#dp');el.hidden=true;D.joy=null;D.jx=D.jy=0;if(D.pick)dunPickUI(D)}
function dunAdvance(D){const M=dunMeta(),P=D.p,b0=M.best;dunBank(D);M.best=Math.max(M.best,D.n);soloRecord('cripta',D.n);D.n++;M.run={n:D.n,hp:P.hp,w:P.w,lv:P.lv,xp:P.xp,pk:P.pk.slice()};save();
  const nw=Object.keys(DWP).find(k=>DWP[k].unl>b0&&DWP[k].unl<=M.best);if(nw&&typeof toast=='function')toast('Nuova arma sbloccata: '+DWP[nw].e+' '+DWP[nw].t);dunRoom(D)}
function dunOver(D){
  stopAll();const M=dunMeta(),n=D.n-1;dunBank(D);M.best=Math.max(M.best,n);M.run=null;save();DN=null;
  tune([392,330,262]);vib([80,50,120]);
  screen({top:{title:'🗡️ Sotterranei'},body:`<div class="center"><div class="logo">🪦</div><h1>Sei caduto alla stanza <span>${D.n}</span></h1><div class="bigscore">${n}<small>stanze superate</small></div>
    <p class="sub">Livello ${D.p.lv} · ${D.kills} nemici · combo migliore ×${D.best} · 🪙 ${Math.floor(D.coins)} monete</p><p class="muted">Record: ${M.best} stanze. Le monete comprano migliorie che restano.</p></div>`,
   foot:`<button class="btn big" onclick="dunPlay()">🔁 Riprova</button><button class="btn sec" onclick="dunMenu()">Migliorie e armi</button>`});RBACK=dunMenu;
}
