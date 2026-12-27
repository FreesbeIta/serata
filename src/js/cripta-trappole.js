/* =====================================================================
   🗡️ SOTTERRANEI — trappole, mostri di ogni ambiente, arene dei boss
   (solo logica; il disegno è in cripta-mostri.js)
   ===================================================================== */
/* ---------- Trappole: colpiscono te e i nemici, e avvisano sempre prima ---------- */
const DTRB=[['pendolo','dardi','pendolo'],['sega','crollo','dardi'],['dardi','crollo','sega'],['fiamma','masso','sega'],['crollo','laser','sega']];
function dunTraps(D,n,big,boss){D.trp=[];if(n<3&&!boss)return;const H=D.H,Z=Math.floor((n-1)/5)%5,m=boss?4:Math.min(9,Math.round(big*1.15)+(n>12?1:0)),free=(x,y,r)=>x>WM+r&&x<DW-WM-r&&y>WT+60+r*.3&&y<H-WB-95&&!dunIn(x,y,D.obs,r)&&!dunIn(x,y,D.pit,r)&&!dunIn(x,y,D.spk.map(s=>s.b),r)&&!D.tz.some(t=>Math.hypot(t.x-x,t.y-y)<t.rx+r)&&!D.trp.some(t=>Math.hypot(t.x-x,t.y-y)<(t.R||60)+r)&&Math.hypot(x-D.p.x,y-D.p.y)>130&&(!boss||Math.hypot(x-DW/2,y-H*.3)>110);
  for(let i=0;i<m;i++){const k=pick(DTRB[Z]);for(let j=0;j<40;j++){let x=dR(40,DW-40),y=dR(WT+80,H-WB-100);const o=Math.random()*3;
    if(k=='pendolo'){if(!free(x,y,64))continue;D.trp.push({k,x,y,R:74,L:62,sp:dR(1.7,2.3),o})}
    else if(k=='sega'){const v=Math.random()<.5,L=dR(56,96);if(!free(x,y,20)||!free(x+(v?0:L),y+(v?L:0),20)||!free(x-(v?0:L),y-(v?L:0),20)||!free(x+(v?0:L/2),y+(v?L/2:0),20)||!free(x-(v?0:L/2),y-(v?L/2:0),20))continue;D.trp.push({k,x,y,R:L,v,L,sp:dR(1.1,1.7),o,sx:x,sy:y})}
    else if(k=='fiamma'){if(!free(x,y,26))continue;D.trp.push({k,x,y,R:60,a:pick([0,1.571,3.1416,-1.571]),L:104,o})}
    else if(k=='dardi'){const l=Math.random()<.5;x=l?WM+4:DW-WM-4;if(dunIn(l?x+20:x-20,y,D.obs,10)||D.trp.some(t=>t.k==k&&Math.abs(t.y-y)<70)||y<WT+70)continue;D.trp.push({k,x,y,R:30,s:l?1:-1,o:o,tk:o+1})}
    else if(k=='crollo'){x=Math.round(x/20)*20;y=Math.round(y/20)*20;if(!free(x,y,34))continue;D.trp.push({k,x,y,R:44,w:56,h:46,t:0})}
    else if(k=='masso'){if(!free(x,y,26))continue;D.trp.push({k,x,y:WT+20,x0:x,R:40,st:0,t:o+2,r:21})}
    else{if(!free(x,y,24))continue;D.trp.push({k,x,y,R:70,a:o*2,L:135,sp:(Math.random()<.5?1:-1)*dR(.7,1)})}
    break}}}
const dunSeg=(px,py,x,y,a,L)=>{const cx=Math.cos(a),cy=Math.sin(a),u=(px-x)*cx+(py-y)*cy,k=Math.max(0,Math.min(L,u));return Math.hypot(px-x-cx*k,py-y-cy*k)};
function dunTrapStep(D,dt,ek){const P=D.p,T=D.t,ht=(q,d,kb)=>{if(q<P.r&&D.fall<=0){if(P.inv<=0)dunHurt(D,d*dunDmS(D.n));else if(P.dw>0)dunPerf(D)}},
   foe=(f,d,dir)=>{for(const e of D.en){if(e.dead||e.sp>0||e.trc>T||e.k=='totem'||e.ai=='bite')continue;if(f(e)){e.trc=T+.55;const a=dir==null?Math.atan2(e.y-P.y,e.x-P.x):dir;dunHit(D,e,(e.k=='boss'?9:20)*dunHpS(D.n),a,0,260)}}};D.hole=null;
  for(const t of D.trp){
    if(t.k=='pendolo'){t.q=Math.sin(T*t.sp+t.o);const x=t.x+t.q*t.L;t.bx=x;if(!D.clear)ht(Math.hypot(P.x-x,(P.y-t.y)*1.25)-15,13);foe(e=>Math.hypot(e.x-x,(e.y-t.y)*1.25)<e.r+13,1,Math.cos(T*t.sp+t.o)>0?0:3.14)}
    else if(t.k=='sega'){const s=Math.sin(T*t.sp+t.o)*t.L;t.x=t.sx+(t.v?0:s);t.y=t.sy+(t.v?s:0);if(!D.clear)ht(Math.hypot(P.x-t.x,P.y-t.y)-14,12);foe(e=>Math.hypot(e.x-t.x,e.y-t.y)<e.r+13)}
    else if(t.k=='fiamma'){const c=(T+t.o*1.3)%3.6;t.wr=c>1.7&&c<=2.3;t.on=c>2.3&&!D.clear;if(t.on){ht(dunSeg(P.x,P.y,t.x,t.y,t.a,t.L)-12,10);foe(e=>dunSeg(e.x,e.y,t.x,t.y,t.a,t.L)<e.r+11);if(D.tz.length)dunTerr(D,t.x+Math.cos(t.a)*60,t.y+Math.sin(t.a)*60,30,['fuoco'])}}
    else if(t.k=='dardi'){t.tk-=dt*ek;const nr=Math.abs(P.y-t.y)<26&&Math.abs(P.x-t.x)<420;t.wr=t.tk<.45&&nr;if(t.tk<=0){t.tk=nr?1.7:.5;if(nr&&!D.clear){D.eb.push({x:t.x+t.s*12,y:t.y,vx:t.s*250,vy:0,r:5,dmg:9*dunDmS(D.n),dr:1});dunSfx('sh')}}}
    else if(t.k=='crollo'){const on=Math.abs(P.x-t.x)<t.w/2&&Math.abs(P.y-t.y)<t.h/2;if(!t.st&&on&&P.dash<=0){t.st=1;t.t=.62}if(t.st==1&&(t.t-=dt)<=0){t.st=2;t.t=4;D.shake=Math.max(D.shake,.2);dunPart(D,t.x,t.y,'#8a7a9a',10,130);dunSfx('boom')}else if(t.st==2){if((t.t-=dt)<=0)t.st=0;for(const e of D.en)if(!e.dead&&!e.fly&&e.sp<=0&&e.spd&&e.k!='boss'&&Math.abs(e.x-t.x)<t.w/2-4&&Math.abs(e.y-t.y)<t.h/2-4){e.fallen=1;D.falls=(D.falls||0)+1;dunSay(D,e.x,e.y-10,'Nel vuoto!','#b388ff');dunKill(D,e)}if(on&&Math.abs(P.x-t.x)<t.w/2-6&&Math.abs(P.y-t.y)<t.h/2-6)D.hole=t}}
    else if(t.k=='masso'){if(t.st==0){if((t.t-=dt)<=0&&Math.abs(P.x-t.x0)<56&&P.y>WT+120&&!D.clear){t.st=1;t.t=.8;D.shake=Math.max(D.shake,.25);dunSfx('boom')}}else if(t.st==1){D.shake=Math.max(D.shake,.1);if((t.t-=dt)<=0){t.st=2;t.y=WT+16}}else{t.y+=235*dt*ek;t.ro=(t.ro||0)+dt*9;ht(Math.hypot(P.x-t.x,P.y-t.y)-t.r+4,18);foe(e=>Math.hypot(e.x-t.x,e.y-t.y)<e.r+t.r,1,1.57);if(t.y>D.H-WB-20||dunIn(t.x,t.y+t.r*.6,D.obs,2)){dunPart(D,t.x,t.y,'#b59a86',18,190);D.shake=Math.max(D.shake,.35);dunSfx('boom');t.st=0;t.t=5;t.y=WT+16}}}
    else if(t.k=='laser'){t.a+=t.sp*dt*ek;const c=(T+t.x)%5;t.wr=c<.7;t.on=c>=.7&&c<3.9&&!D.clear;if(t.on)for(const o of [0,3.1416]){ht(dunSeg(P.x,P.y,t.x+Math.cos(t.a+o)*16,t.y+Math.sin(t.a+o)*16,t.a+o,t.L-16)-5,11);foe(e=>dunSeg(e.x,e.y,t.x,t.y,t.a+o,t.L)<e.r+4,1,t.a+o+1.57)}}}
}
/* ---------- Mostri di casa: uno per ambiente ---------- */
Object.assign(DEN,{
 zombi:{e:'🧟',ai:'chase',r:13,hp:40,spd:44,dmg:11,xp:7,c:2,from:3,cost:2,col:'#7fae6a',z:0},
 yeti:{e:'🐻‍❄️',ai:'snow',r:16,hp:58,spd:48,dmg:12,xp:10,c:3,from:6,cost:3,col:'#dff3ff',z:1},
 pianta:{e:'🪴',ai:'bite',r:14,hp:46,spd:0,dmg:13,xp:8,c:2,from:11,cost:2,col:'#5fc05a',z:2},
 golem:{e:'🪨',ai:'slam',r:18,hp:96,spd:38,dmg:15,xp:13,c:4,from:16,cost:4,col:'#ff8a3a',z:3},
 tenta:{e:'🦑',ai:'burst',r:13,hp:50,spd:0,dmg:13,xp:10,c:3,from:21,cost:3,col:'#a05ae0',z:4}});
Object.assign(DAI,{
 snow(D,e,ux,uy,d,sf){const m=d>210?1:d<110?-1:0,sd=e.ph>3?1:-1;e.x+=(ux*m-uy*sd*.35)*e.spd*sf;e.y+=(uy*m+ux*sd*.35)*e.spd*sf;if(e.t<=.6)e.tel=1;if(e.t<=0){e.tel=0;e.t=dR(2.3,3.1);const P=D.p;D.mt.push({x:P.x,y:P.y,sx:e.x,sy:e.y,t:.95,T:.95,r:32,dmg:e.dmg,ice:1})}},
 bite(D,e,ux,uy,d){if(e.st==0){if(e.t<=0&&d<132){e.st=1;e.t=.55;e.tel=1;e.cx=ux;e.cy=uy}}else if(e.st==1){if(e.t<=0){e.st=2;e.t=.34;e.tel=0;const P=D.p;if(dunSeg(P.x,P.y,e.x,e.y,Math.atan2(e.cy,e.cx),138)<P.r+7){if(P.inv<=0)dunHurt(D,e.dmg,e);else if(P.dw>0)dunPerf(D)}dunSfx('sw')}}else if(e.t<=0){e.st=0;e.t=dR(1,1.7)}},
 slam(D,e,ux,uy,d,sf){if(e.st==0){e.x+=ux*e.spd*sf;e.y+=uy*e.spd*sf;if(e.t<=0&&d<92){e.st=1;e.t=.8;e.tel=1}}else if(e.st==1){if(e.t<=0){e.st=2;e.t=.6;e.tel=0;D.wv.push({x:e.x,y:e.y+8,r:12,dmg:e.dmg,m:128});D.shake=Math.max(D.shake,.4);dunSfx('boom');if(D.dc.length<30)D.dc.push({x:e.x,y:e.y+12,r:34,c:'crepa'})}}else if(e.t<=0){e.st=0;e.t=dR(1.4,2.2)}},
 burst(D,e,ux,uy,d){if(e.st==0){if(e.t<=0){e.st=1;e.t=.5;e.tel=1}}else if(e.st==1){if(e.t<=0){e.st=2;e.t=1.5;e.tel=0;const P=D.p;D.shake=Math.max(D.shake,.15);D.fx.push({k:'rg',x:e.x,y:e.y,r:52,t:.25,c:'#c77dff'});if(d<50+P.r){if(P.inv<=0)dunHurt(D,e.dmg,e);else if(P.dw>0)dunPerf(D)}}}
   else if(e.t<=0){for(let i=0;i<24;i++){const a=Math.random()*6.28,r=dR(38,95),x=D.p.x+Math.cos(a)*r,y=D.p.y+Math.sin(a)*r;if(x<30||x>DW-30||y<WT+26||y>D.H-WB-24||dunIn(x,y,D.obs,14)||dunIn(x,y,D.pit,10))continue;D.fx.push({k:'pf',x:e.x,y:e.y,t:.3});e.x=x;e.y=y;break}e.sp=.75;e.st=0;e.t=.05}}});
/* ogni ambiente pesca più spesso i suoi mostri */
function dunPool(n){const Z=Math.floor((n-1)/5)%5,ok=k=>DEN[k].from<=n&&(DEN[k].z==null||DEN[k].z==Z||n>25),K=Object.keys(DEN).filter(ok),nat=K.filter(k=>DEN[k].z==Z);return {K,pick:()=>nat.length&&Math.random()<.28?pick(nat):pick(K)}}
/* ---------- Il quinto guardiano ---------- */
DBS.push(['💀','Il Re dell\'Abisso',['pioggia','spawn','onda','aim3','spiral'],'re']);
/* ---------- Arena del boss: larga il doppio, con colonne, terreni e trappole ---------- */
const DSB={n:'Arena',w:1.95,h:1.65,boss:1},DSH0={n:'Stanza',w:1,h:1};
function dunArena(D,n){const H=D.H,cx=DW/2,cy=H*.46,v=pick([0,1,2]),Z=Math.floor((n-1)/5)%5,q=(x,y,w,h)=>D.obs.push([x-w/2,y-h/2,w,h].map(Math.round));
  if(v==0)for(let i=0;i<6;i++)q(cx+Math.cos(i*1.047+.52)*DW*.31,cy+Math.sin(i*1.047+.52)*H*.25,42,42);else if(v==1)for(const [a,b] of [[.2,.28],[.8,.28],[.2,.64],[.8,.64]]){q(DW*a,H*b,92,26);q(DW*a,H*b+46,28,48)}else for(const [a,b] of [[.17,.3],[.83,.3],[.3,.6],[.7,.6],[.12,.72],[.88,.72]])q(DW*a,H*b,48,40);
  if(Z>=1)D.pit=[[WM,Math.round(H*.44),58,120],[DW-WM-58,Math.round(H*.44),58,120]];
  for(let i=0;i<4;i++){const k=pick(DTB[Z].filter(k=>k!='portale')),rx=dR(32,50),ry=dR(24,34);for(let j=0;j<20;j++){const x=dR(80,DW-80),y=dR(H*.36,H*.76);if(dunIn(x,y,D.obs,rx+6)||dunIn(x,y,D.pit,rx+4)||Math.hypot(x-cx,y-H*.3)<120||D.tz.some(t=>Math.hypot(t.x-x,t.y-y)<t.rx+rx+20))continue;D.tz.push({k,x,y,rx,ry,s:Math.random()*99,t:0});break}}}
/* forzieri piccoli sparsi nelle stanze grandi: premiano chi esplora */
function dunExtra(D,big){if(big<2.2)return;for(let i=0,m=big>3.6?2:1;i<m;i++)for(let j=0;j<40;j++){const x=dR(40,DW-40),y=dR(WT+60,D.H-WB-90);if(dunIn(x,y,D.obs,24)||dunIn(x,y,D.pit,22)||dunOn(D,x,y)||D.trp.some(t=>Math.hypot(t.x-x,t.y-y)<(t.R||50)+24)||Math.hypot(x-D.p.x,y-D.p.y)<260||D.rf&&D.rf.F[Math.floor(y/20)*D.rf.C+Math.floor(x/20)]<0)continue;D.it.push({k:'chest',mini:1,x,y});break}}
