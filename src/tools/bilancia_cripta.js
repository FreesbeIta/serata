/* Fa giocare un bot ai Sotterranei per controllare la difficoltà.
   Uso: node tools/bilancia_cripta.js   (il bot schiva in modo semplice: una persona può fare meglio o peggio) */
const fs=require('fs'),vm=require('vm'),path=require('path');
const c={Math,console};vm.createContext(c);
vm.runInContext("const pick=a=>a[Math.floor(Math.random()*a.length)];function shuf(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}"+fs.readFileSync(path.join(__dirname,'../js/cripta.js'),'utf8').split('/* ---------- Menu, partita')[0]+`
/* se resta incastrato contro un ostacolo prova di lato per un momento */
function unstick(D){const P=D.p,want=Math.hypot(D.jx,D.jy)>.3;if(D._j>0){D._j-=.033;D.jx=D._jx;D.jy=D._jy}else if(want&&Math.hypot(P.x-(D._x||0),P.y-(D._y||0))<.8){D._s=(D._s||0)+.033;if(D._s>.4){D._s=0;D._j=.6;const a=Math.random()*6.28;D._jx=Math.cos(a);D._jy=Math.sin(a)}}else D._s=0;D._x=P.x;D._y=P.y}
function bot(D,sk){const P=D.p,W=DWP[P.w];let vx=0,vy=0,thr=0;
  if(D.clear){const h=D.pk[0];const tx=h?h.x:DW/2,ty=h?h.y:-20,d=Math.hypot(tx-P.x,ty-P.y)||1;D.jx=(tx-P.x)/d;D.jy=(ty-P.y)/d;unstick(D);return}
  for(const e of D.en){if(e.sp>0)continue;const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1,safe=(e.ai=='bomb'?e.st?95:W.melee?0:110:e.ai=='charge'&&e.st>0?150:W.melee?0:95)+e.r;if(e.tel==2&&e.t<.6){const s=(dx*-e.cy+dy*e.cx)>=0?1:-1;if(Math.abs(dx*e.cy-dy*e.cx)<30){vx+=-e.cy*s*2.5;vy+=e.cx*s*2.5;thr+=1}}if(d<safe){const k=(safe-d)/safe*2;vx+=dx/d*k;vy+=dy/d*k;thr+=k}
    if(e.ai=='charge'&&e.st>=1||e.at=='charge'&&e.st>=1){const px=-e.cy,py=e.cx,s=(dx*px+dy*py)>0?1:-1;if(Math.abs(dx*px+dy*py)<40){vx+=px*s*2;vy+=py*s*2;thr+=1}}}
  let near=1e9;for(const b of D.eb){const dx=P.x-b.x,dy=P.y-b.y,d=Math.hypot(dx,dy)||1,sp=Math.hypot(b.vx,b.vy),tw=(dx*b.vx+dy*b.vy)/(d*sp);if(d<75*sk+20&&tw>.55){const px=-b.vy/sp,py=b.vx/sp,s=(dx*px+dy*py)>=0?1:-1;const k=(95-d)/95*2.4;vx+=px*s*k;vy+=py*s*k;thr+=k;near=Math.min(near,d)}}
  if(W.melee){let t=null,bd=1e9;for(const e of D.en){const d=Math.hypot(e.x-P.x,e.y-P.y);if(d<bd){bd=d;t=e}}if(t&&bd>W.rng*P.area*.8+t.r){vx+=(t.x-P.x)/bd*1.3;vy+=(t.y-P.y)/bd*1.3}}
  else{let t=null,bd=1e9;for(const e of D.en){if(e.sp>0)continue;const d=Math.hypot(e.x-P.x,e.y-P.y);if(d<bd){bd=d;t=e}} // si avvicina se il bersaglio è coperto o fuori tiro
    if(t&&(bd>(W.boom?115:270)||!dunLos(P,t,D.obs))){vx+=(t.x-P.x)/bd*1.1;vy+=(t.y-P.y)/bd*1.1}}
  if(!W.melee&&thr<.25){const h=D.pk[0];if(h&&P.hp<P.max*.8){const d=Math.hypot(h.x-P.x,h.y-P.y)||1;vx=(h.x-P.x)/d;vy=(h.y-P.y)/d;thr=1}}
  if(P.x<45)vx+=.6;if(P.x>DW-45)vx-=.6;if(P.y<45)vy+=.6;if(P.y>D.H-WB-35)vy-=.6;
  const m=Math.hypot(vx,vy);if(m<.3&&!W.melee||Math.random()>sk+.25){D.jx=D.jy=0}else{D.jx=vx/(m||1);D.jy=vy/(m||1)}
  if(W.still&&P.acd<=0&&near>45&&D.en.some(e=>e.sp<=0)){D.jx=D.jy=0} // si ferma un attimo per tirare, come farebbe una persona
  unstick(D);
  if(near<26&&Math.random()<sk)dunDash(D);
  if(P.ult>=1&&(D.en.filter(e=>e.sp<=0).length>=3||D.boss)&&(P.w!='spada'&&P.w!='bastone'||D.en.some(e=>Math.hypot(e.x-P.x,e.y-P.y)<95)))dunUlt(D);
  /* voragini: le salta con lo scatto se dall'altra parte c'è terra, altrimenti gira al largo */
  const jm=Math.hypot(D.jx,D.jy);if(jm>.2&&D.pit.length&&P.dash<=0){const ux=D.jx/jm,uy=D.jy/jm;if(dunIn(P.x+ux*16,P.y+uy*16,D.pit,-3)){const lx=P.x+ux*84,ly=P.y+uy*84;
    if(P.dcd<=0&&!dunIn(lx,ly,D.pit,4)&&!dunIn(lx,ly,D.obs,10)&&lx>24&&lx<DW-24&&ly>WT+16&&ly<D.H-WB-16)dunDash(D);else{D.jx=D.jy=0;if(Math.random()<.25){const a=Math.random()*6.28;D._j=.35;D._jx=Math.cos(a);D._jy=Math.sin(a)}}}}}
function game(w,sk,up){const M={up:up||{}},D=dunNew(M,{n:1,hp:null,w,lv:1,xp:0,pk:[]},600);let t=0,rt=0;const times=[];
  while(!D.dead&&t<3600&&D.n<80){bot(D,sk);dunStep(D,.033);t+=.033;rt+=.033;if(D.pick)while(D.pick)dunTake(D,Math.floor(Math.random()*3));if(D.next){times.push(rt);rt=0;D.n++;dunRoom(D)}if(rt>240)break}
  return {n:D.n-1,lv:D.p.lv,coins:D.coins,t,stall:!D.dead,avg:times.length?times.reduce((a,b)=>a+b,0)/times.length:0}}
this.game=game;this.WK=Object.keys(DWP);`,c);
c.beep=undefined;
const med=a=>a.sort((x,y)=>x-y)[a.length>>1];
for(const [lab,up] of [['senza migliorie',{}],['migliorie a metà',{vita:4,forza:4,svelto:4,pelle:4}]]){console.log(lab);
 for(const sk of [.5,.8])for(const w of c.WK){const N=+process.env.N||60,r=[];for(let i=0;i<N;i++)r.push(c.game(w,sk,up));
  console.log('  bravura',sk,w.padEnd(8),'stanze: mediana',med(r.map(x=>x.n)),'| migliore',Math.max(...r.map(x=>x.n)),'| livello',med(r.map(x=>x.lv)),'| monete',Math.round(med(r.map(x=>x.coins))),'| sec/stanza',(r.reduce((s,x)=>s+x.avg,0)/N).toFixed(1),'| minuti',(med(r.map(x=>x.t))/60).toFixed(1),'| bloccate',r.filter(x=>x.stall).length)}}
