/* =====================================================================
   🗡️ SOTTERRANEI — le stanze a piattaforme si giocano viste di lato
   D.sd: livello in corso. Stessi nemici, armi, colpi ed effetti; cambiano
   gravità, salto, scena e telecamera. I livelli si montano da pezzi.
   Coordinate: P.x e P.y come sempre, i piedi stanno a P.y+13.
   ===================================================================== */
let DSIDE=false; // la accende la partita vera; prove e simulatore restano dall'alto
const DSG=1180,DSJ=-436,DSJ2=-392,DSVX=172,DSF=13,DSW2=8,DSHH=30;
const DSK=['ratto','cing','slime','zombi'],DSS=['schel','mago','occhio'];
/* ---------- Pezzi del livello ---------- */
const DSP2={
 piano:(L,n)=>{const x=L.x;L.g(300);L.co(x+90,4,46);L.e(x+190);if(n>8)L.e(x+250)},
 buco:(L,n)=>{L.g(110);L.co(L.x+48,3,62,1);L.x+=96;L.g(150);if(n>4)L.e(L.x-60,1)},
 mobili:(L,n)=>{L.g(70);const x=L.x;for(let i=0;i<2;i++){L.S.P.push({x:x+88+i*150,y:L.y-6-i*18,w:74,ax:i?0:44,ay:i?44:0,sp:1.1+n*.01,ph:i*2});L.co(x+88+i*150,2,70+i*18)}L.x+=312;L.g(110)},
 scala:(L,n)=>{L.g(60);for(let i=0;i<3;i++){L.y-=44;L.g(78);if(i==1)L.e(L.x-40,1)}L.co(L.x-40,3,50);L.g(110);while(L.y<L.b-90)L.y+=44,L.g(60)},
 punte:(L,n)=>{const x=L.x;L.g(330);for(const u of [90,215])L.S.K.push({x:x+u,y:L.y,w:44});L.S.P.push({x:x+175,y:L.y-66,w:84});L.co(x+175,3,96);L.e(x+300)},
 crolla:(L,n)=>{L.g(60);const x=L.x;for(let i=0;i<4;i++){L.S.P.push({x:x+46+i*88,y:L.y-(i%2?22:4),w:58,cr:1});L.co(x+46+i*88,1,66)}L.x+=356;L.g(110)},
 sega:(L,n)=>{const x=L.x;L.g(340);L.S.A.push({x:x+120,y:L.y-4,r:19,ax:52,sp:1.7,ph:0},{x:x+250,y:L.y-74,r:17,ax:0,ay:44,sp:1.9,ph:1});L.co(x+120,3,96);L.co(x+250,2,28)},
 molla:(L,n)=>{L.g(120);L.S.J.push({x:L.x-34,y:L.y});L.y-=132;const x=L.x;L.g(170);L.co(x+85,5,40);L.e(x+110,1);L.y+=132;L.g(90)},
 torre:(L,n)=>{const x=L.x;L.g(290);for(let i=0;i<3;i++)L.S.P.push({x:x+(i%2?210:100),y:L.y-58*(i+1),w:92});L.co(x+100,3,206);L.sh(x+225,L.y-116);L.e(x+250)},
 volo:(L,n)=>{L.g(70);L.fl(L.x+50,L.y-90);L.fl(L.x+130,L.y-120);L.co(L.x+60,3,60,1);L.x+=92;L.g(80);L.x+=88;L.g(90)},
 tiro:(L,n)=>{const x=L.x;L.g(150);L.y-=50;L.g(120);L.sh(L.x-46,L.y);L.y+=50;L.g(60);L.co(x+80,3,50)}};
function dSdMake(D){const n=D.n,H=D.H,b=H-WB-96,S=D.sd={S:[],P:[],K:[],A:[],C:[],J:[],D:[],T:[],E:[],b,t:0,out:0,cp:null,jn:2,co:0,bf:0,sq:0,g:0},pool=[];
  const L={S,x:0,y:b,b,g(w){const o=S.S[S.S.length-1];if(o&&o.y===L.y&&Math.abs(o.x+o.w-L.x)<1)o.w+=w;else S.S.push({x:L.x,y:L.y,w,h:b+340-L.y});if(w>100)S.T.push({x:L.x+w*.5,y:L.y});L.x+=w},
    co(x,m,h,arc){for(let i=0;i<m;i++)S.C.push({x:x+(i-(m-1)/2)*24,y:L.y-h-(arc?Math.sin((i+.5)/m*Math.PI)*22:0)})},
    e(x){const K=DSK.filter(k=>DEN[k].from<=n+2);pool.push([pick(K.length?K:['ratto']),x,L.y,0])},sh(x,y){const K=DSS.filter(k=>DEN[k].from<=n+2);pool.push([pick(K.length?K:['schel']),x,y,1])},fl(x,y){pool.push(['pipi',x,y,2])}};
  L.g(190);const K=shuf(Object.keys(DSP2)).slice(0,5+Math.min(4,n/6|0));if(!K.some(k=>/mobili|crolla|buco/.test(k)))K[1]='mobili';for(const k of K){DSP2[k](L,n);while(L.y<b-100){L.y+=50;L.g(56)}}
  const x=L.x;L.g(420);S.ch={x:x+96,y:L.y,u:0};D.doors.forEach((d,i)=>{const y=L.y-i*76;if(i)S.P.push({x:x+300-(i-1)*110,y,w:96});S.D.push({x:i?x+300-(i-1)*110:x+385,y,k:d.k,i:d.i})});
  S.W=L.x;S.S.push({x:-60,y:b-600,w:60,h:1000},{x:S.W,y:b-600,w:60,h:1000});for(const q of S.P){q.x0=q.x;q.y0=q.y;q.vx=q.vy=0;q.off=0}for(const q of S.A){q.x0=q.x;q.y0=q.y}
  DW=S.W;D.pit=[];D.obs=[];D.spk=[];D.trp=[];D.tz=[];D.pl=[];D.br=[];D.it=[];D.pk=[];D.clear=true;D.en=pool.map(([k,x,y,m])=>{const e=dunMk(D,k,x,0);e.r=Math.min(e.r,18);e.sm=m;e.y=m==2?y:y-e.r*.85;e.fy0=e.y;e.sp=0;e.aw=1;e.anx=e.crx=1;e.dr=-1;e.st=3;e.cx=-1;e.cy=0;e.t=dR(.8,2);e.hp=e.max=Math.round(e.max*.62);return e});
  const P=D.p;P.x=54;P.y=b-DSF;P.vx=P.vy=0;P.fx=1;P.fy=0;P.aa=P.saa=0;P.dash=0;P.sx=P.x;P.sy=P.y;D.cx0=D.cy=null;D.ban={t:3,txt:'🏃 Il mondo si ribalta: corri e salta!'}}
/* ---------- Comandi ---------- */
function dSdJump(D,on){const S=D.sd,P=D.p;if(!S||D.dead)return;if(on)S.bf=.13;else if(P.vy<-120&&S.ju)P.vy*=.5;if(!on)S.ju=0}
function dSdDash(D){const S=D.sd,P=D.p;if(!S||D.pause||D.dead||S.dc>0||P.dash>0)return false;const m=Math.abs(D.jx)>.2;if(m)P.fx=D.jx<0?-1:1;P.dash=P.dT=.18;P.dat=.42;S.dc=.62;S.ds=1;P.inv=Math.max(P.inv,.3);P.vy=0;P.did++;S.nd=(S.nd||0)+1;dunSfx('da');dunPart(D,P.x,P.y+8,'rgba(255,255,255,.5)',6,70);return true}
/* i due tasti vicini a ⚔️ cambiano mestiere finché la stanza è di lato */
function dSdUI(D){const on=!!D.sd,k=document.querySelector('.ddk');if(!k||D.sdu===on)return;D.sdu=on;k.classList.toggle('lato',on);const a=$('#dd'),b=$('#ds');if(on){a.textContent='⬆️';a.setAttribute('aria-label','Salta');a.classList.remove('cd','x2');b.innerHTML='💨';b.classList.remove('nil','due','mix');b.setAttribute('aria-label','Scatto')}else{a.textContent='💨';a.setAttribute('aria-label','Scatto');b.setAttribute('aria-label','Magia');D.spR=1;D.dx0=null}}
/* ---------- Passo ---------- */
const dSdHit=(S,x,y,w,h)=>S.S.find(q=>x+w>q.x&&x-w<q.x+q.w&&y>q.y&&y-h<q.y+q.h);
function dSdStep(D,dt){const S=D.sd,P=D.p,M=D.meta||{};S.t+=dt;D.fall=0;
  if(S.out>0){if((S.out-=dt)<=0){D.next=true;D.nk=S.to.k;D.mi=S.to.i}return}if(S.t<.5)return;
  P.ult=Math.min(1,P.ult+dt/11*P.ug);P.hpv+=(P.hp-P.hpv)*Math.min(1,dt*(P.hp<P.hpv?3:12));P.rc=Math.max(0,P.rc-dt*6);P.scd=Math.max(0,P.scd-dt);P.sc2=Math.max(0,P.sc2-dt);P.inv=Math.max(0,P.inv-dt);P.acd-=dt;if(P.q>0)P.q-=dt;if((P.cnt-=dt)<=0)P.cn=0;if(P.dat>0)P.dat-=dt;if(D.cmp&&D.cmp.ab>0)D.cmp.ab-=dt;S.dc=Math.max(0,(S.dc||0)-dt);S.sq=Math.max(0,S.sq-dt);
  D.man=D.ui?!dunOp('auto'):D.man;if(D.hd){const o=D.ch||0;D.ch=o+dt;if(o<DCHT&&D.ch>=DCHT){dunSfx('sh2');D.fx.push({k:'rg',x:P.x,y:P.y,r:44,t:.25,c:'#ffd24a'})}}
  /* piattaforme e seghe */
  for(const q of S.P){if(q.ax||q.ay){const a=S.t*q.sp+q.ph,nx=q.x0+Math.sin(a)*(q.ax||0),ny=q.y0+Math.sin(a)*(q.ay||0);q.vx=(nx-q.x)/dt;q.vy=(ny-q.y)/dt;q.x=nx;q.y=ny}if(q.off>0&&(q.off-=dt)<=0){q.off=0;q.ct=0}if(q.ct>0&&!(q.off>0)&&(q.ct+=dt)>.62){q.off=2.4;dunPart(D,q.x,q.y+6,dCol(dBio(D)[2],.1),10,110);dunSfx('hit')}}
  for(const q of S.A){const a=S.t*q.sp+q.ph;q.x=q.x0+Math.sin(a)*(q.ax||0);q.y=q.y0+Math.sin(a)*(q.ay||0)}
  /* eroe */
  const jx=Math.abs(D.jx)>.18?Math.max(-1,Math.min(1,D.jx*1.15)):0,px=P.x,pf=P.y+DSF,mvA=P.mv&&S.g?.55:1;if(jx&&!(P.dash>0))P.fx=jx<0?-1:1;P.fy=0;
  if(S.kb>0){S.kb-=dt}else if(P.dash>0){P.dash-=dt;P.vx=P.fx*430;P.vy=0;if((S.gh=(S.gh||0)-dt)<=0){S.gh=.03;D.fx.push({k:'gh',x:P.x,y:P.y,t:.2})}if(P.dash<=0)P.vx=P.fx*DSVX}
  else{const v=jx*DSVX*Math.min(1.25,P.spd/150)*mvA;P.vx+=(v-P.vx)*Math.min(1,dt*(S.g?(jx?16:20):(jx?9:3.5)))}
  if(!(P.dash>0))P.vy=Math.min(640,P.vy+DSG*(P.vy>0?1.12:1)*dt);
  S.bf=Math.max(0,S.bf-dt);S.co=S.g?.1:Math.max(0,S.co-dt);if(S.g)S.jn=1;
  if(S.bf>0&&!(P.dash>0)){const down=D.jy>.6&&S.on&&!S.on.h;if(down){S.dr=.2;S.bf=0;S.g=0;S.co=0}else if(S.co>0||S.jn>0){const f=S.co>0;P.vy=f?DSJ:DSJ2;if(!f){S.jn--;S.fl=.36;D.fx.push({k:'rg',x:P.x,y:P.y+12,r:20,t:.22,c:'#cfe8ff'})}S.bf=0;S.co=0;S.g=0;S.ju=1;S.sq=-.12;S.nj=(S.nj||0)+1;dunSfx('da');dunPart(D,P.x,P.y+12,'#d9cfe8',5,70)}}
  S.dr=Math.max(0,(S.dr||0)-dt);S.fl=Math.max(0,(S.fl||0)-dt);
  P.x+=P.vx*dt;{const q=dSdHit(S,P.x,P.y+DSF-3,DSW2,DSHH-4);if(q){if(P.y+DSF-q.y<12&&P.vy>=0&&q.h){P.y=q.y-DSF}else{P.x=px<q.x+q.w/2?q.x-DSW2-.01:q.x+q.w+DSW2+.01;P.vx=0}}}
  P.y+=P.vy*dt;const vf=P.vy,g0=S.g;S.g=0;S.on=null;{const q=dSdHit(S,P.x,P.y+DSF,DSW2-1,DSHH);if(q){if(P.vy>=0&&pf<=q.y+14){P.y=q.y-DSF;P.vy=0;S.g=1;S.on=q}else if(P.vy<0){P.y=q.y+q.h-DSF+DSHH+.01;P.vy=20}}
    if(!S.g&&P.vy>=0&&!(S.dr>0))for(const o of S.P){if(o.off>0||Math.abs(P.x-o.x)>o.w/2+5)continue;const f=P.y+DSF;if(f>=o.y&&pf<=o.y+5+Math.max(0,(o.vy||0)*dt)+2){P.y=o.y-DSF;P.vy=Math.max(0,o.vy||0);S.g=1;S.on=o;P.x+=(o.vx||0)*dt;if(o.cr&&!o.ct)o.ct=.001;break}}}
  if(S.g&&!g0){S.sq=.14;if(vf>260)dunPart(D,P.x,P.y+12,'#d9cfe8',6,80)}if(S.g&&S.on.h&&P.x>S.on.x+22&&P.x<S.on.x+S.on.w-22&&!S.K.some(k=>Math.abs(P.x-k.x)<k.w/2+26)){P.sx=P.x;P.sy=P.y}
  if(S.g&&jx)P.wk+=dt*13*Math.abs(jx);P.x=Math.max(10,Math.min(S.W-10,P.x));
  const back=()=>{P.hp=Math.max(1,P.hp-P.max*.12);D.hitn=1;P.x=P.sx;P.y=P.sy-4;P.vx=P.vy=0;P.dash=0;P.inv=1.1;D.hurt=.25;D.cmb=0;D.fade=.55;S.kb=0;dunSfx('hurt')},hurt=(d,sx,by)=>{if(P.inv>0)return;dunHurt(D,d,by);P.dash=0;P.vx=(P.x<sx?-1:1)*210;P.vy=-230;S.kb=.2;S.g=0};
  if(P.y>S.b+190)back();for(const k of S.K)if(Math.abs(P.x-k.x)<k.w/2+3&&P.y+DSF>k.y-9&&P.y+DSF<k.y+8&&P.inv<=0){hurt(9*dunDmS(D.n),k.x);break}
  for(const q of S.A)if(Math.hypot(P.x-q.x,P.y-q.y)<q.r+9)hurt(10*dunDmS(D.n),q.x);
  for(const j of S.J)if(Math.abs(P.x-j.x)<17&&P.vy>=0&&Math.abs(P.y+DSF-j.y)<9){P.vy=-650;S.jn=1;S.g=0;S.co=0;S.ju=0;j.t=.3;dunSfx('da');S.sq=-.14}for(const j of S.J)if(j.t>0)j.t-=dt;
  for(const c of S.C)if(!c.u&&Math.hypot(P.x-c.x,P.y-4-c.y)<20){c.u=1;D.coins+=1;dunSfx('co');dunPart(D,c.x,c.y,'#ffd24a',4,70)}
  if(!S.ch.u&&Math.abs(P.x-S.ch.x)<24&&Math.abs(P.y+DSF-S.ch.y)<30){S.ch.u=1;const m=S.C.length,g=S.C.filter(c=>c.u).length;D.loot.push(dunGear(D.n+2,g>=m*.8?2:1));dunRqAdd(D,3+Math.floor((D.n-1)/5)*2,P.x,P.y);if(g==m){D.coins+=10+D.n;dunSay(D,P.x,P.y-60,'Tutte le monete! +'+(10+D.n)+' 🪙','#ffd24a')}dunSfx('lv')}
  for(const d of S.D)if((Math.abs(P.x-d.x)<13||d.y==S.D[0].y&&P.x>d.x)&&Math.abs(P.y+DSF-d.y)<8&&S.g){S.to=d;S.out=.42;P.vx=0;dunSfx('clr');return}
  dSdFight(D,S,dt,hurt);
  /* colpi, bombe, effetti */
  for(const s of D.sh){if(s.boom==2){const dx=P.x-s.x,dy=P.y-s.y,d=Math.hypot(dx,dy)||1;s.vx=dx/d*380;s.vy=dy/d*380;if(d<18){s.dead=1;continue}}s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;if(s.boom){s.a+=dt*14;if(s.boom==1&&s.life<=0){s.boom=2;s.hit=[]}}else if(s.life<=0||s.w!='onda'&&dSdHit(S,s.x,s.y+2,2,4)){s.dead=1;dunPart(D,s.x,s.y,'#ddd',3,60);continue}
    for(const e of D.en){if(e.dead||s.hit.includes(e)||Math.hypot(e.x-s.x,e.y-s.y)>=e.r+s.r+3)continue;D.fin=s.fin;dunHit(D,e,s.dmg,Math.atan2(s.vy,s.vx),!!DWP[s.w],(DWP[s.w]||{kb:60}).kb);D.fin=false;s.hit.push(e);if(!s.boom){if(s.pierce>0)s.pierce--;else{s.dead=1;break}}}}
  for(const l of D.lob)if((l.t-=dt)<=0){l.done=1;dunBoom(D,l.tx,l.ty,l.r,l.dmg,0)}for(const q of D.sq)if((q.t-=dt)<=0){q.done=1;q.f()}D.lob=D.lob.filter(l=>!l.done);D.sq=D.sq.filter(q=>!q.done);
  for(const b of D.eb){b.x+=b.vx*dt;b.y+=b.vy*dt;b.lf=(b.lf||0)+dt;if(b.lf>3||dSdHit(S,b.x,b.y,2,4)){b.dead=1;continue}if(Math.hypot(b.x-P.x,b.y-P.y)<b.r+11&&P.inv<=0){b.dead=1;hurt(b.dmg,b.x-b.vx,b.o)}}
  for(const h of D.pk){h.vy=(h.vy||0)+500*dt;h.y+=h.vy*dt;const q=dSdHit(S,h.x,h.y+8,3,6);if(q){h.y=q.y-8;h.vy=0}if(Math.hypot(h.x-P.x,h.y-P.y)<30){h.dead=1;P.hp=Math.min(P.max,P.hp+P.max*.15);dunPart(D,P.x,P.y,'#4ff0a8',8,90)}}
  for(const f of D.fx){f.t-=dt;if(f.k=='p'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.92;f.vy=f.vy*.94+160*dt}else if(f.k=='n'){f.pop=Math.max(0,(f.pop||0)-dt*1.6);f.y-=(f.say?34:22)*dt}else if(f.k=='dd'){f.vy=(f.vy||0)+420*dt;f.x+=f.vx*dt;f.y+=f.vy*dt}else if(f.k=='c'||f.k=='ess'){const dx=P.x-f.x,dy=P.y-f.y,d=Math.hypot(dx,dy)||1,k=f.t<.75?900:0;f.vx+=dx/d*k*dt;f.vy+=dy/d*k*dt+(k?0:300*dt);f.vx*=.94;f.vy*=.94;f.x+=f.vx*dt;f.y+=f.vy*dt;if(k&&d<14)f.t=0}}
  if(P.mv&&(P.mv.t-=dt)<=0)P.mv=null;dunAir(D,dt);if(D.kx0){const f=Math.exp(-13*dt);D.kx0*=f;D.ky0*=f}
  if(D.cmp){const c=D.cmp,k=Math.min(1,dt*5),ox=c.x;c.x+=(P.x-P.fx*32-c.x)*k;c.y+=(P.y+2-c.y)*k;c.mv=Math.abs(c.x-ox)>.4;c.dx=P.fx;c.at=Math.max(0,(c.at||0)-dt)}
  D.en=D.en.filter(e=>!e.dead);D.sh=D.sh.filter(s=>!s.dead);D.eb=D.eb.filter(b=>!b.dead);D.pk=D.pk.filter(h=>!h.dead);D.fx=D.fx.filter(f=>f.t>0);if(D.tg&&D.tg.dead)D.tg=null;
  /* la prima volta spiega i due tasti, uno alla volta */
  D.tip=null;if((M.sdt||0)<2&&!DMUTE){if(!M.sdt){D.tip=['Tocca','⬆️ per saltare, anche due volte','dd'];if((S.nj||0)>2)M.sdt=1}else{D.tip=['Tocca','💨 per scattare','ds'];if(S.nd)M.sdt=2}}
  if(D.loot.length&&!D.dead){D.pause=true;return}if(D.pend>0&&!D.pick&&!D.dead){D.pick=dunPerks(P);D.pause=true}}
/* attacchi e nemici */
function dSdFight(D,S,dt,hurt){const P=D.p,W=DWP[P.w],L=D.en.filter(e=>!e.dead),rg=W.melee?Math.max(56,W.rng*P.area):300;
  const near=(d0,any)=>{let t=null,b=d0;for(const e of L){const dx=e.x-P.x,d=Math.hypot(dx,e.y-P.y)-e.r;if(d<b&&(any||dx*P.fx>-12)&&Math.abs(e.y-P.y)<(W.melee?70:130)){b=d;t=e}}return t};
  if(P.acd<=0&&!(P.dash>0)&&(P.q>0||(D.man?D.hd&&D.ch>.12&&near(rg):near(rg)))){P.q=0;let t=near(rg)||(Math.abs(D.jx)<.2?near(rg,1):null);if(t&&(t.x-P.x)*P.fx<-12)P.fx=-P.fx;const da=P.dat>0;P.dat=0;P.cn=P.cn%3+1;P.cnt=W.cd/P.as+.9;const fin=da||P.cn==3,fm=fin?(W.melee?1.5:1.35):1,up=D.jy<-.7&&Math.abs(D.jx)<.5;let a=up?-Math.PI/2:P.fx<0?Math.PI:0;if(t&&!up)a=Math.atan2(Math.max(-.7,Math.min(.7,(t.y-P.y)/Math.max(30,Math.abs(t.x-P.x))))*30,30*P.fx);P.aa=a;P.acd=W.cd/P.as/dunFl(D);if(fin)dunKickCam(D,a,6);
    if(W.melee){dunSfx('sw');const h=W.k=='arc'?1.15:.6;if(W.k=='thrust')D.fx.push({k:'th',fin,a,r:rg,t:.16});else if(W.k=='slam')D.fx.push({k:'sm',a,t:.24});D.fx.push({k:'sl',fin,a,h,r:rg*(fin?1.1:1),t:.2,d:(P.sd=-(P.sd||1)*1)});dunMv(P,da?'corsa':dunMvK(P,W),a);
      for(const e of L){const d=Math.hypot(e.x-P.x,e.y-P.y)-e.r;if(d>rg)continue;let q=Math.atan2(e.y-P.y,e.x-P.x)-a;q=Math.abs(Math.atan2(Math.sin(q),Math.cos(q)));if(q<1.2||d<10){D.fin=fin;dunHit(D,e,dunAD(P,W.dmg*(1+.15*P.multi))*fm,e.x<P.x?Math.PI:0,1,W.kb*(fin?1.8:1));D.fin=false;if(W.leech)P.hp=Math.min(P.max,P.hp+W.leech)}}}
    else{dunSfx('sh');P.rc=1;dunMv(P,'rec',a);const m=(W.n||1)+P.multi+(da?1:0);if(W.lob){const tx=t?t.x:P.x+P.fx*130,ty=t?t.y:P.y+8;for(let i=0;i<m;i++)D.lob.push({x:P.x,y:P.y,tx:tx+(i?dR(-34,34):0),ty,t:.42,T:.42,r:54*P.area*(fin?1.2:1),dmg:dunAD(P,W.dmg)*fm,k:'bomb'})}
      else for(let i=0;i<m;i++){const b=a+(i-(m-1)/2)*(W.spread||.15);D.sh.push({x:P.x+Math.cos(b)*8,y:P.y-2,vx:Math.cos(b)*W.sp,vy:Math.sin(b)*W.sp,fin,r:W.pr||5,dmg:dunAD(P,W.dmg)*fm,pierce:(W.pierce||0)+P.pierce+(fin?1:0),bnc:0,life:W.boom?.45:.75,hit:[],boom:W.boom?1:0,a:b,w:P.w})}}}
  for(const e of L){if(e.dead)continue;e.fl=Math.max(0,e.fl-dt);if(e.rx>0)e.rx-=dt;if(e.shk>0)e.shk-=dt;if(e.slow>0)e.slow-=dt;if(e.burn>0){e.burn-=dt;e.hp-=Math.max(P.burn,.3)*10*P.dm*dt}if(e.pt>0){e.pt-=dt;e.hp-=e.poi*.9*P.dm*P.mg*dt}else e.poi=0;if(e.hp<=0){dunKill(D,e);continue}
    const gr=(x,y)=>S.S.find(q=>x>q.x&&x<q.x+q.w&&Math.abs(y-q.y)<4)||S.P.find(q=>!(q.off>0)&&Math.abs(x-q.x)<q.w/2&&Math.abs(y-q.y)<5),ft=()=>e.y+e.r*.85;
    if(e.kt>0){e.kt-=dt;const f=Math.exp(-7*dt),nx=e.x+e.kx*dt;if(!dSdHit(S,nx,ft()-3,e.r*.6,e.r))e.x=nx;e.kx*=f;e.ky*=f}else e.kx=e.ky=0;
    /* chi viene spinto oltre il bordo cade */
    if(e.sm!=2){const on=gr(e.x,ft());if(!on||e.gv){e.gv=(e.gv||0)+DSG*dt;const y0=ft();e.y+=e.gv*dt;const q=S.S.concat(S.P.map(p=>({x:p.x-p.w/2,y:p.y,w:p.w}))).find(q=>e.x>q.x&&e.x<q.x+q.w&&y0<=q.y+3&&ft()>=q.y);if(q){e.y=q.y-e.r*.85;e.gv=0;e.fy0=e.y}else if(e.y>S.b+190){e.fallen=1;dunSay(D,e.x,S.b+60,'Nel vuoto!','#b388ff');dunKill(D,e);continue}}}
    if(e.stn>0){e.stn-=dt;continue}if(e.frz>0){e.frz-=dt;continue}const dx=P.x-e.x,dy=P.y-e.y,see=Math.abs(dx)<220&&Math.abs(dy)<70,k=(e.slow>0?.55:1);e.t-=dt*k;
    if(e.sm==0){if(see&&Math.abs(dx)>14)e.dr=dx<0?-1:1;const v=Math.min(105,e.spd*(see?1.05:.6))*k,nx=e.x+e.dr*v*dt,edge=!e.gv&&!gr(nx+e.dr*e.r*.7,ft()),wall=dSdHit(S,nx+e.dr*4,ft()-4,e.r*.6,e.r);if(edge||wall||S.K.some(q=>Math.abs(nx-q.x)<q.w/2+e.r*.6&&Math.abs(q.y-ft())<6)){if(!see)e.dr=-e.dr}else if(!e.gv)e.x=nx;e.cx=e.dr}
    else if(e.sm==1){e.cx=dx<0?-1:1;if(see||Math.abs(dx)<260&&Math.abs(dy)<150){if(e.t<.45&&!e.tel)e.tel=1;if(e.t<=0){e.tel=0;e.t=dR(1.6,2.4);const a=Math.atan2(dy,dx);D.eb.push({x:e.x,y:e.y-2,vx:Math.cos(a)*150,vy:Math.sin(a)*150,r:6,dmg:e.dmg,o:e});dunSfx('sh2')}}else{e.tel=0;e.t=Math.max(e.t,.7)}}
    else{const on=Math.abs(dx)<240;e.cx=dx<0?-1:1;if(on){e.x+=Math.sign(dx)*48*k*dt;e.y+=(P.y-10-e.y)*Math.min(1,dt*.7)}e.y+=Math.sin(S.t*4+e.ph)*26*dt}
    /* addosso: se gli salti in testa lo schiacci e rimbalzi */
    if(Math.abs(dx)<e.r+7&&Math.abs(dy)<e.r+14){if(P.vy>60&&P.y+DSF<e.y+2){P.vy=S.ju||D.jy<-.5?-430:-330;S.jn=1;S.sq=-.1;D.stm=(D.stm||0)+1;dunHit(D,e,dunAD(P,16),Math.PI/2,0,0);if(!e.dead)e.stn=.6;dunPart(D,e.x,e.y-e.r,'#fff',6,110);D.shake=Math.max(D.shake,.2)}else if(P.dash>0){if(e.dh!==P.did){e.dh=P.did;dunHit(D,e,dunAD(P,6),P.fx<0?Math.PI:0,0,220)}}else hurt(e.dmg,e.x,e)}}}
/* ---------- Scena ---------- */
function dSdDraw(D){const x=D.cx,S=D.sd,P=D.p,T=D.t,V=dFh(D),tp=dTp(D),fb=V-dBi(D),B=dBio(D),Z=D.Z=1.18,vw=D.vw=VW/Z,vh=D.vh=(D.F?V:V-WB)/Z,cdt=Math.max(.001,Math.min(.05,T-(D._ct==null?T:D._ct)));D._ct=T;
  const look=P.fx*34+P.vx*.12;S.lk=(S.lk||0)+(look-(S.lk||0))*(1-Math.exp(-cdt*3));const tx=Math.max(0,Math.min(S.W-vw,P.x+S.lk-vw/2)),ty=Math.min(S.b+(D.F?34:92)-fb/Z,P.y-(tp+(fb-tp)*.58)/Z),kc=1-Math.exp(-cdt*9);D.cx0=D.cx0==null?tx:D.cx0+(tx-D.cx0)*kc;D.cy=D.cy==null?ty:D.cy+(ty-D.cy)*(1-Math.exp(-cdt*(S.g?6:3.4)));const cx=D.cx0,cy=D.cy;
  x.setTransform(D.s,0,0,D.s,0,0);x.lineCap='round';x.lineJoin='round';x.textAlign='center';x.textBaseline='middle';
  /* fondale a tre piani */
  const g=x.createLinearGradient(0,0,0,V);g.addColorStop(0,dCol(B[0],-.45));g.addColorStop(.7,dCol(B[1],-.2));g.addColorStop(1,dCol(B[0],-.55));x.fillStyle=g;x.fillRect(0,0,VW,V);
  const hz=(S.b-cy)*Z;for(const [p,w,h,c,k] of [[.18,150,300,dCol(B[1],-.05),0],[.42,210,230,dCol(B[1],-.38),1]]){const o=-(cx*p*Z)%w,yb=hz*(p*.4)+V*(.62-.18*k)+(k?60:0);x.fillStyle=c;for(let u=o-w;u<VW+w;u+=w){x.beginPath();if(k){x.rect(u+20,yb-h,34,h+V);x.rect(u+10,yb-h,54,16);x.rect(u+12,yb-h*.42,50,12)}else{x.moveTo(u+14,V);x.lineTo(u+14,yb-h*.5);x.quadraticCurveTo(u+w/2,yb-h*1.05,u+w-14,yb-h*.5);x.lineTo(u+w-14,V)}x.fill()}}
  x.fillStyle=dCol(B[2],.35);for(let i=0;i<14;i++){const u=((i*97-cx*.6+Math.sin(T*.6+i)*16)%(VW+40)+VW+40)%(VW+40)-20,v=((i*61+T*(8+i%5*3))%V+V)%V;x.globalAlpha=.16+.14*Math.sin(T*2+i);dCi(x,u,V-v,1.6+i%3*.5)}x.globalAlpha=1;
  x.save();
  /* entrata e uscita: il pavimento si alza e diventa scena, e viceversa */
  const q=S.out>0?Math.max(0,S.out/.42):Math.min(1,S.t/.62),e3=1-Math.pow(1-q,3);if(q<1){const hy=(P.y+DSF-cy)*Z;x.translate(VW/2,hy);x.scale(1+(1-e3)*.12,.22+.78*e3);x.translate(-VW/2,-hy)}
  x.scale(Z,Z);x.translate(-cx-(D.kx0||0),-cy-(D.ky0||0));if(D.shake>0&&!dunOp('noshk'))x.translate(Math.sin(T*47)*D.shake*3,Math.cos(T*53)*D.shake*3);
  const vis=(a,w)=>a<cx+vw+40&&a+w>cx-40,B2=B[2];
  for(const t of S.T)if(vis(t.x-10,20)){const f=1+.16*Math.sin(T*15+t.x);dLit(x,'#ffb02e',t.x,t.y-62,74*f,.36);x.fillStyle='#3a2a1a';x.fillRect(t.x-2,t.y-54,4,20);x.fillStyle='#ff9f1c';dEl(x,t.x,t.y-61,4.6*f,8.5*f);x.fillStyle='#ffe08a';dEl(x,t.x,t.y-59,2.2,4.4)}
  for(const d of S.D){const N=DDOOR[d.k];dLit(x,'#ffd678',d.x,d.y-24,62,.5);x.fillStyle='#1a1226';dunRR(x,d.x-21,d.y-54,42,54,18);x.fill();x.fillRect(d.x-21,d.y-18,42,18);const h=x.createLinearGradient(0,d.y-50,0,d.y);h.addColorStop(0,'rgba(255,220,130,.95)');h.addColorStop(1,'rgba(255,170,70,.5)');x.fillStyle=h;dunRR(x,d.x-16,d.y-49,32,49,14);x.fill();x.font='19px serif';x.fillStyle='#fff';x.fillText(N[0],d.x,d.y-27);x.font='700 12px system-ui';x.lineWidth=3;x.strokeStyle='rgba(0,0,0,.75)';const l=N[1].split(':')[0];x.strokeText(l,d.x,d.y-63);x.fillStyle='#ffd24a';x.fillText(l,d.x,d.y-63)}
  for(const k of S.K)if(vis(k.x-k.w/2,k.w)){const m=Math.round(k.w/11);for(let i=0;i<m;i++){const u=k.x-k.w/2+(i+.5)*k.w/m;dPg(x,[[u-5,k.y+2],[u,k.y-15],[u+5,k.y+2]],'#dfe6f5',1.4)}}
  for(const j of S.J)if(vis(j.x-20,40)){const h=j.t>0?20:9;x.strokeStyle='#cfd6e6';x.lineWidth=2.6;x.beginPath();for(let i=0;i<4;i++){x.moveTo(j.x-9,j.y-h*i/4);x.lineTo(j.x+9,j.y-h*(i+.6)/4)}x.stroke();dunRR(x,j.x-16,j.y-h-6,32,7,3);dFS(x,'#ff5a7d',1.6)}
  /* terreno */
  for(const s of S.S){if(!vis(s.x,s.w)||s.w<61&&s.h>900)continue;const y1=Math.min(s.y+s.h,cy+vh+60),a=Math.max(s.x,cx-30),z=Math.min(s.x+s.w,cx+vw+30),h=x.createLinearGradient(0,s.y,0,s.y+150);h.addColorStop(0,dCol(B2,-.42));h.addColorStop(1,dCol(B[0],-.4));x.fillStyle=h;x.fillRect(s.x,s.y,s.w,y1-s.y);x.fillStyle='rgba(0,0,0,.2)';for(let v=s.y+22,r=0;v<y1;v+=22,r++){x.fillRect(a,v,z-a,1.6);for(let u=Math.floor(a/44)*44+(r%2)*22;u<z;u+=44)if(u>s.x+2&&u<s.x+s.w-2)x.fillRect(u,v,1.6,22)}
    x.strokeStyle=DINK;x.lineWidth=2.4;x.beginPath();x.moveTo(s.x,y1);x.lineTo(s.x,s.y);x.lineTo(s.x+s.w,s.y);x.lineTo(s.x+s.w,y1);x.stroke();x.fillStyle=dCol(B2,.12);dunRR(x,s.x-3,s.y-1,s.w+6,9,4);x.fill();x.fillStyle=dCol(B2,.45);dunRR(x,s.x-2,s.y-1,s.w+4,3.4,1.7);x.fill();x.fillStyle=dCol(B2,.12);for(let u=Math.floor(a/26)*26+8;u<z-8;u+=26)if(u>s.x+4&&u<s.x+s.w-8){const l=4+(u*7%9+9)%9;x.beginPath();x.moveTo(u-4,s.y+6);x.lineTo(u+4,s.y+6);x.lineTo(u,s.y+7+l);x.fill()}}
  for(const o of S.P){if(!vis(o.x-o.w/2,o.w)||o.off>0)continue;const sh=o.ct>0?Math.sin(T*70)*1.8:0,a=o.x-o.w/2+sh;if(o.ax||o.ay){x.strokeStyle='rgba(255,255,255,.12)';x.lineWidth=2;x.setLineDash([4,6]);x.beginPath();x.moveTo(o.x0-(o.ax||0),o.y0-(o.ay||0)+6);x.lineTo(o.x0+(o.ax||0),o.y0+(o.ay||0)+6);x.stroke();x.setLineDash([])}dunRR(x,a,o.y,o.w,13,5);dFS(x,o.cr?'#8a6a4a':dCol(B2,-.12),2);x.fillStyle=o.cr?'#c9a070':dCol(B2,.4);dunRR(x,a+2,o.y+1,o.w-4,3.6,1.8);x.fill();if(o.cr){x.strokeStyle='rgba(20,10,30,.7)';x.lineWidth=1.6;x.beginPath();x.moveTo(a+o.w*.3,o.y+2);x.lineTo(a+o.w*.38,o.y+11);x.moveTo(a+o.w*.66,o.y+3);x.lineTo(a+o.w*.6,o.y+12);x.stroke()}}
  for(const q of S.A)if(vis(q.x-30,60)){x.save();x.translate(q.x,q.y);x.rotate(T*11);x.fillStyle=DINK;dStar(x,10,q.r+3,q.r*.72,0);x.fill();x.fillStyle='#c9d0e0';dStar(x,10,q.r,q.r*.74,0);x.fill();x.fillStyle='#8a94ad';dCi(x,0,0,q.r*.5);x.fillStyle='#ff4a5e';dCi(x,0,0,q.r*.18);x.restore()}
  for(const c of S.C)if(!c.u&&vis(c.x-8,16)){const w=Math.abs(Math.cos(T*3.4+c.x*.03));x.fillStyle=DINK;dEl(x,c.x,c.y,7.6*w+1.6,8.8);x.fillStyle='#ffc933';dEl(x,c.x,c.y,6.4*w+.6,7.2);x.fillStyle='#fff3c4';dEl(x,c.x-1.6*w,c.y-1.6,2*w,2.8)}
  if(vis(S.ch.x-30,60)){const c=S.ch;if(!c.u)dLit(x,'#ffc933',c.x,c.y-14,52,.4+.15*Math.sin(T*4));dunRR(x,c.x-19,c.y-19,38,19,3);dFS(x,'#7a4f24',2);x.fillStyle='#ffc933';x.fillRect(c.x-3.5,c.y-19,7,10);x.save();x.translate(c.x-19,c.y-19);if(c.u)x.rotate(-.7);dunRR(x,0,-13,38,14,6);dFS(x,'#9a6a35',2);x.fillStyle='#ffc933';x.fillRect(1,-4,36,3);x.restore()}
  /* chi si muove */
  const sha=(u,r)=>{let b=1e9;for(const s of S.S)if(u>s.x&&u<s.x+s.w&&s.y>=P.y&&s.y<b)b=s.y;for(const o of S.P)if(!(o.off>0)&&Math.abs(u-o.x)<o.w/2&&o.y>=P.y+DSF-3&&o.y<b)b=o.y;if(b<1e8){const k=Math.max(.25,1-(b-P.y-DSF)/170);x.fillStyle=`rgba(0,0,0,${.42*k})`;dEl(x,u,b+2,r*k,3.4*k)}};sha(P.x,14);
  dunTrail(x,D);if(D.cmp)dunCmpDraw(x,D,T);for(const e of D.en)if(vis(e.x-30,60)){if(e.sm!=2){x.fillStyle='rgba(0,0,0,.35)';dEl(x,e.x,e.y+e.r*.85+1,e.r*.9,3.2)}if(e.tel){x.strokeStyle='rgba(255,80,110,.85)';x.lineWidth=2;x.beginPath();x.arc(e.x,e.y,e.r+7+2*Math.sin(T*30),0,7);x.stroke()}dunFoe(x,D,e)}
  for(const f of D.fx)if(f.k=='dd')dunDeath(x,D,f);for(const h of D.pk){x.font='17px serif';x.fillText('❤️',h.x,h.y-2+Math.sin(T*5)*2)}
  /* eroe: di profilo, si allunga quando sale e si schiaccia quando atterra */
  {const jx=D.jx,jy=D.jy,fly=!S.g&&!(P.dash>0);D.jy=0;if(fly)D.jx=0;x.save();x.translate(P.x,P.y+DSF);const v=fly?Math.max(-1,Math.min(1,P.vy/480)):0,k=S.sq>0?S.sq/.14:0;if(S.sq<0)S.sq=Math.min(0,S.sq+cdt);const sy=1+.1*Math.abs(v)-.2*k-(S.sq<0?S.sq*1.1:0);x.scale(2-sy,sy);if(S.fl>0){x.translate(0,-17);x.rotate(P.fx*(1-S.fl/.36)*6.283);x.translate(0,17)}else if(fly)x.rotate(P.fx*v*.12);x.translate(-P.x,-P.y-DSF);dunHero(x,D);x.restore();D.jx=jx;D.jy=jy}
  for(const s of D.sh)dunShDraw(x,s,T);for(const l of D.lob){const p=1-l.t/l.T;x.save();x.translate(l.x+(l.tx-l.x)*p,l.y+(l.ty-l.y)*p-Math.sin(p*Math.PI)*58);x.rotate(p*9);dunShape.bomba(x,T);x.restore()}
  dunFxAll(x,D);for(const b of D.eb){x.fillStyle='#2a0414';dCi(x,b.x,b.y,b.r+3.4);x.fillStyle='#ff3358';dCi(x,b.x,b.y,b.r+1.6);x.fillStyle='#fff';dCi(x,b.x,b.y,b.r*.55)}dunAzDraw(x,D);dunNumAll(x,D);x.restore();
  /* buio ai bordi, percorso in alto */
  {const u=(P.x-cx)*Z,v=(P.y-cy)*Z,r=x.createRadialGradient(u,v,90,u,v,Math.max(V,VW)*.78);r.addColorStop(0,'rgba(6,3,14,0)');r.addColorStop(1,'rgba(6,3,14,.72)');x.fillStyle=r;x.fillRect(0,0,VW,V)}
  x.save();x.translate(0,D.F?tp-4:0);{const w=VW-90,p=Math.max(0,Math.min(1,P.x/S.W));x.fillStyle='rgba(0,0,0,.5)';dunRR(x,45,12,w,7,3.5);x.fill();x.fillStyle='#ffc933';dunRR(x,45,12,Math.max(7,w*p),7,3.5);x.fill();x.fillStyle='#fff';dCi(x,45+w*p,15.5,6);x.font='15px serif';x.fillText('🚪',45+w+16,16);x.font='700 13px Fredoka,system-ui';x.fillStyle='#ffd24a';x.fillText('🪙 '+S.C.filter(c=>c.u).length+'/'+S.C.length,VW/2,33)}x.restore();
  dunHudAll(x,D,V);if(S.out>0){x.fillStyle=`rgba(5,3,10,${1-S.out/.42})`;x.fillRect(0,0,VW,V)}}
