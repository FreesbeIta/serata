/* Fa giocare un bot ai Sotterranei per controllare la difficoltà.
   Uso: node tools/bilancia_cripta.js   (il bot schiva in modo semplice: una persona può fare meglio o peggio) */
const fs=require('fs'),vm=require('vm'),path=require('path');
const c={Math,console};vm.createContext(c);
vm.runInContext("const pick=a=>a[Math.floor(Math.random()*a.length)];function shuf(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}"+fs.readFileSync(path.join(__dirname,'../js/cripta.js'),'utf8').split('/* ---------- Menu, partita')[0]+fs.readFileSync(path.join(__dirname,'../js/cripta-magie.js'),'utf8')+fs.readFileSync(path.join(__dirname,'../js/cripta-tris.js'),'utf8')+fs.readFileSync(path.join(__dirname,'../js/cripta-trappole.js'),'utf8')+fs.readFileSync(path.join(__dirname,'../js/cripta-fisica.js'),'utf8')+fs.readFileSync(path.join(__dirname,'../js/cripta-scatti.js'),'utf8')+fs.readFileSync(path.join(__dirname,'../js/cripta-tatto.js'),'utf8')+'var DFX=typeof DFX=="undefined"?{}:DFX;'+fs.readFileSync(path.join(__dirname,'../js/cripta-horror.js'),'utf8')+fs.readFileSync(path.join(__dirname,'../js/cripta-storia.js'),'utf8')+fs.readFileSync(path.join(__dirname,'../js/cripta-patti.js'),'utf8')+fs.readFileSync(path.join(__dirname,'../js/cripta-sfide.js'),'utf8')+fs.readFileSync(path.join(__dirname,'../js/cripta-guida.js'),'utf8')+fs.readFileSync(path.join(__dirname,'../js/cripta-azione.js'),'utf8')+fs.readFileSync(path.join(__dirname,'../js/cripta-mosse.js'),'utf8')+fs.readFileSync(path.join(__dirname,'../js/cripta-borgo.js'),'utf8')+fs.readFileSync(path.join(__dirname,'../js/cripta-memoria.js'),'utf8')+fs.readFileSync(path.join(__dirname,'../js/cripta-nemesi.js'),'utf8')+fs.readFileSync(path.join(__dirname,'../js/cripta-abisso.js'),'utf8')+fs.readFileSync(path.join(__dirname,'../js/cripta-lato.js'),'utf8')+fs.readFileSync(path.join(__dirname,'../js/cripta-pausa.js'),'utf8')+`
/* se resta incastrato contro un ostacolo prova di lato per un momento */
function unstick(D){const P=D.p,want=Math.hypot(D.jx,D.jy)>.3;if(D._j>0){D._j-=.033;D.jx=D._jx;D.jy=D._jy}else if(want&&Math.hypot(P.x-(D._x||0),P.y-(D._y||0))<.8){D._s=(D._s||0)+.033;if(D._s>.4){D._s=0;D._j=.6;const a=Math.random()*6.28;D._jx=Math.cos(a);D._jy=Math.sin(a)}}else D._s=0;D._x=P.x;D._y=P.y}
function jump(D){const P=D.p;
  /* voragini: le salta con lo scatto se dall'altra parte c'è terra, altrimenti gira al largo */
  const jm=Math.hypot(D.jx,D.jy);if(jm>.2&&D.pit.length&&P.dash<=0){const ux=D.jx/jm,uy=D.jy/jm;if(dunIn(P.x+ux*16,P.y+uy*16,D.pit,-3)){const lx=P.x+ux*84,ly=P.y+uy*84;
    if(P.dcd<=0&&!dunIn(lx,ly,D.pit,4)&&!dunIn(lx,ly,D.obs,10)&&lx>24&&lx<DW-24&&ly>WT+16&&ly<D.H-WB-16)dunDash(D);else{D.jx=D.jy=0;if(Math.random()<.25){const a=Math.random()*6.28;D._j=.35;D._jx=Math.cos(a);D._jy=Math.sin(a)}}}}}
function bot(D,sk){const P=D.p,W=DWP[P.w];let vx=0,vy=0,thr=0;
  if(D.clear){const h=D.pk[0],it=D.it.find(i=>!i.used&&(i.k!='shop'||D.coins>=i.c&&(i.g!='cura'||P.hp<P.max*.7))),sc=k=>k=='prova'?-1:k=='boss'?9:k=='fonte'?(P.hp<P.max*.55?8:0):k=='elite'?(P.hp>P.max*.6?6:1):k=='bottega'?(D.coins>40?5:1):k=='tesoro'?4:3,dr=D.doors.slice().sort((a,b)=>sc(b.k)-sc(a.k))[0];
    const tx=h?h.x:it?it.x:dr.x,ty=h?h.y:it?it.y:-20,d=Math.hypot(tx-P.x,ty-P.y)||1;D.jx=(tx-P.x)/d;D.jy=(ty-P.y)/d;if(D.obs.length+D.pit.length&&P.y>70){if(!D._f||D.t-D._ft>.5||D._fc!==D.n){D._f=dunFlow(D,tx,Math.max(44,ty));D._ft=D.t;D._fc=D.n}const w=dunWay(D._f,P.x,P.y);if(w){D.jx=w[0];D.jy=w[1]}}unstick(D);jump(D);D._c=(D._c||0)+.033;if(D._c>14){D.next=true;D.nk=dr.k;D.mi=dr.i;D._c=0}return}D._c=0;
  for(const e of D.en){if(e.sp>0)continue;const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1,safe=(e.ai=='bomb'?e.st?95:W.melee?0:110:e.ai=='charge'&&e.st>0?150:W.melee?0:W.life&&W.life<1?60:95)+e.r;if(e.tel==2&&e.t<.6){const s=(dx*-e.cy+dy*e.cx)>=0?1:-1;if(Math.abs(dx*e.cy-dy*e.cx)<30){vx+=-e.cy*s*2.5;vy+=e.cx*s*2.5;thr+=1}}if(d<safe){const k=(safe-d)/safe*2;vx+=dx/d*k;vy+=dy/d*k;thr+=k}
    if(e.ai=='charge'&&e.st>=1||e.at=='charge'&&e.st>=1){const px=-e.cy,py=e.cx,s=(dx*px+dy*py)>0?1:-1;if(Math.abs(dx*px+dy*py)<40){vx+=px*s*2;vy+=py*s*2;thr+=1}}}
  for(const m of D.mt){const dx=P.x-m.x,dy=P.y-m.y,d=Math.hypot(dx,dy)||1;if(m.t<.7&&d<m.r+22){vx+=dx/d*2.5;vy+=dy/d*2.5;thr+=2}}
  for(const q of D.spk)if(q.wr||q.up){const cx=q.b[0]+q.b[2]/2,cy=q.b[1]+q.b[3]/2;if(dunIn(P.x,P.y,[q.b],18)){const dx=P.x-cx,dy=P.y-cy,d=Math.hypot(dx,dy)||1;vx+=dx/d*2.5;vy+=dy/d*2.5;thr+=1}}
  let near=1e9;for(const w of D.wv){const g=Math.hypot(P.x-w.x,P.y-w.y)-w.r;if(g>0&&g<24&&!w.hit)near=20}for(const b of D.eb){const dx=P.x-b.x,dy=P.y-b.y,d=Math.hypot(dx,dy)||1,sp=Math.hypot(b.vx,b.vy),tw=(dx*b.vx+dy*b.vy)/(d*sp);if(d<75*sk+20&&tw>.55){const px=-b.vy/sp,py=b.vx/sp,s=(dx*px+dy*py)>=0?1:-1;const k=(95-d)/95*2.4;vx+=px*s*k;vy+=py*s*k;thr+=k;near=Math.min(near,d)}}
  const go=(t,bd,f)=>{let u=(t.x-P.x)/bd,v=(t.y-P.y)/bd;if(!dunLos(P,t,D.obs.concat(D.pit))){if(!D._f||D.t-D._ft>.4){D._f=dunFlow(D,t.x,t.y);D._ft=D.t}const w=dunWay(D._f,P.x,P.y);if(w){u=w[0];v=w[1]}}vx+=u*f;vy+=v*f};
  if(W.melee){let t=null,bd=1e9;for(const e of D.en){const d=Math.hypot(e.x-P.x,e.y-P.y);if(d<bd){bd=d;t=e}}if(t&&bd>W.rng*P.area*.8+t.r)go(t,bd,1.3)}
  else{let t=null,bd=1e9;for(const e of D.en){if(e.sp>0)continue;const d=Math.hypot(e.x-P.x,e.y-P.y);if(d<bd){bd=d;t=e}} // si avvicina se il bersaglio è coperto o fuori tiro
    if(t&&(bd>(D.rt>40?110:W.boom?115:W.life&&W.life<1?W.sp*W.life*.7:270)||!W.lob&&!dunLos(P,t,D.obs)))go(t,bd,1.1)}
  if(!W.melee&&thr<.25){const h=D.pk[0];if(h&&P.hp<P.max*.8){const d=Math.hypot(h.x-P.x,h.y-P.y)||1;vx=(h.x-P.x)/d;vy=(h.y-P.y)/d;thr=1}}
  {const g=dunGoal(D)[0];if(g&&!(D.ms.k=='cerchio'&&D.ms.on))go(g,Math.hypot(g.x-P.x,g.y-P.y)||1,1.7)}
  if(D.inc&&!D.inc.end){const c=D.inc.L.find(q=>!q.on);if(c)go(c,Math.hypot(c.x-P.x,c.y-P.y)||1,1.6)}
  if(P.x<45)vx+=.6;if(P.x>DW-45)vx-=.6;if(P.y<45)vy+=.6;if(P.y>D.H-WB-35)vy-=.6;
  const m=Math.hypot(vx,vy);if(m<.3&&!W.melee||Math.random()>sk+.25){D.jx=D.jy=0}else{D.jx=vx/(m||1);D.jy=vy/(m||1)}
  if(W.still&&P.acd<=0&&near>45&&D.en.some(e=>e.sp<=0&&Math.hypot(e.x-P.x,e.y-P.y)<270&&dunLos(P,e,D.obs))){D.jx=D.jy=0} // si ferma un attimo per tirare, come farebbe una persona
  unstick(D);
  if(near<26&&Math.random()<sk)dunDash(D);
  const nl=D.en.filter(e=>e.sp<=0).length;if(P.ult>=1&&(nl>=3||D.boss)&&(!/m|g/.test(W.cls)||D.en.some(e=>Math.hypot(e.x-P.x,e.y-P.y)<95)))dunUlt(D);if(nl>=2||D.boss&&nl){if(P.scd<=0)dunSpell(D);if(P.sc2<=0)dunSpell(D,1)}
  jump(D)}
function game(w,sk,up){const M=Object.assign({wx:{}},up||{}),D=dunNew(M,{n:1,hp:null,w,lv:1,xp:0,pk:[]},600);let t=0,rt=0;const times=[];
  while(!D.dead&&t<3600&&D.n<80){bot(D,sk);dunStep(D,.033);t+=.033;rt+=.033;if(D.pick)while(D.pick){const f=D.pick.findIndex(k=>DPK[k][5]);if(f>=0)D.fus=(D.fus||0)+1;dunTake(D,f>=0?f:Math.floor(Math.random()*D.pick.length))};while(D.loot.length){const g=D.loot[0];dunLoot(D,g.ar?!M.arw:dunGV(g)>dunGV((M.gear||{})[g.s]))}if(D.next){times.push(rt);rt=0;D.n++;dunRoom(D)}if(rt>240){D.gaveup=1;break}}
  return {n:D.n-1,lv:D.p.lv,rx:D.st_rx||0,fu:D.fus||0,pf:D.perf||0,vo:D.falls||0,coins:D.coins,t,stall:!!D.gaveup,avg:times.length?times.reduce((a,b)=>a+b,0)/times.length:0}}
this.ALL=Object.keys(DSP).map(k=>k.split('+'));this.dbg=()=>DW;this.game=game;this.WK=Object.keys(DWP);`,c);
c.beep=undefined;
const med=a=>a.sort((x,y)=>x-y)[a.length>>1];
const EL=c.ALL||[['fuoco','gelo'],['fuoco','fuoco'],['gelo','gelo'],['fulmine','fulmine'],['veleno','veleno'],['fulmine','fuoco'],['fuoco','veleno'],['fulmine','gelo'],['gelo','veleno'],['fulmine','veleno']];
const row=(lab,r)=>console.log(' ',lab.padEnd(20),'stanze: mediana',String(med(r.map(x=>x.n))).padStart(2),'| migliore',String(Math.max(...r.map(x=>x.n))).padStart(2),'| livello',med(r.map(x=>x.lv)),'| monete',Math.round(med(r.map(x=>x.coins))),'| sec/stanza',(r.reduce((s,x)=>s+x.avg,0)/r.length).toFixed(1),'| reazioni',med(r.map(x=>x.rx)),'fusioni',med(r.map(x=>x.fu)),'schivate',med(r.map(x=>x.pf)),'nel vuoto',med(r.map(x=>x.vo)),'stalli',r.filter(x=>x.stall).length);
const N=+process.env.N||40,run=(w,up)=>{const r=[];for(let i=0;i<N;i++)r.push(c.game(w,.8,up));return r};
console.log('eroe nuovo, per arma (magia fuoco+gelo)');for(const w of c.WK)row(w,run(w,{}));
console.log('eroe nuovo con la spada, per magia');for(const el of EL)row(el.join('+'),run('spada',{el,s1:el.join('+')}));
console.log('eroe di livello 11 (20 punti), per arma');for(const w of c.WK)row(w,run(w,{sp:{f:6,a:3,v:6,m:3,l:2}}));
