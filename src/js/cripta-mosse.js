/* =====================================================================
   🗡️ SOTTERRANEI — mosse: serie di colpi, attacco in corsa, nemici che
   volano, passi e pose. Le pose sono solo disegno e non toccano i comandi.
   ===================================================================== */
/* fendente: parte di scatto e rallenta in fondo */
const dSwE=u=>1-Math.pow(1-Math.max(0,Math.min(1,u*1.12)),2.5);
/* l'arma non salta da una posa all'altra: dopo il colpo torna indietro con calma */
function dWpn(P,T,to,sw){const dt=Math.max(0,Math.min(.05,T-(P._wt==null?T:P._wt)));P._wt=T;if(P._wr==null||!isFinite(P._wr))P._wr=to;let d=to-P._wr;d=Math.atan2(Math.sin(d),Math.cos(d));P._wr+=d*Math.min(1,dt*(sw?75:P.mv?5:13));return P._wr}
const DMVT={a1:.22,a2:.22,fin:.34,spin:.36,slam:.32,thrust:.24,rec:.16,corsa:.3,giro:.4,salto:.42};
function dunMv(P,k,a){P.mv={k,t:DMVT[k],T:DMVT[k],a:a==null?P.aa:a,d:P.sd||1}}
const dunMvK=(P,W)=>P.cn==3?(W.k=='slam'?'slam':P.w=='falce'?'spin':W.k=='thrust'?'thrust':W.melee?'fin':'rec'):W.k=='thrust'?'thrust':W.k=='slam'?'slam':W.melee?'a'+(P.cn||1):'rec';
/* più a lungo tieni viva la combo, più sei veloce (fino a +30%) */
const dunFl=D=>(D.man?1.2:1)*(D.an=='frenesia'?1.25:1)+Math.min(.3,(D.cmb||0)*.025);
/* attacco in corsa: premi ⚔️ durante lo scatto o subito dopo */
function dunDashAtk(D){const P=D.p,W=DWP[P.w],L=dunFree(D);let a=Math.atan2(P.fy,P.fx),bd=1e9;for(const e of L){const d=Math.hypot(e.x-P.x,e.y-P.y),b=Math.atan2(e.y-P.y,e.x-P.x);let q=b-Math.atan2(P.fy,P.fx);q=Math.abs(Math.atan2(Math.sin(q),Math.cos(q)));if(d<(W.melee?150:275)&&q<1.5&&d<bd){bd=d;a=b}}
  P.dat=0;P.aa=a;P.acd=W.cd/P.as*.8;P.cn=0;D.nda=(D.nda||0)+1;const cx=Math.cos(a),cy=Math.sin(a);dunSfx('sw');dunMv(P,'corsa',a);D.shake=Math.max(D.shake,.16);
  if(W.melee){const r=Math.max(84,W.rng*1.3)*P.area;D.fx.push({k:'sl',fin:1,a,h:1.15,r,t:.2,d:(P.sd=-(P.sd||1))},{k:'th',fin:1,a,r:r*1.05,t:.16});for(const e of L){const d=Math.hypot(e.x-P.x,e.y-P.y);if(d-e.r>r)continue;let q=Math.atan2(e.y-P.y,e.x-P.x)-a;q=Math.abs(Math.atan2(Math.sin(q),Math.cos(q)));if(q<1.2||d<e.r+18){D.fin=true;dunHit(D,e,dunAD(P,W.dmg*1.55),Math.atan2(e.y-P.y,e.x-P.x),1,W.kb*1.5);D.fin=false}}dunHitObj(D,P.x+cx*r*.6,P.y+cy*r*.6,r*.5,a)}
  else if(W.lob)for(let i=-1;i<2;i++)D.lob.push({x:P.x,y:P.y,tx:P.x+Math.cos(a+i*.45)*Math.min(200,bd>1e8?110:bd),ty:P.y+Math.sin(a+i*.45)*Math.min(200,bd>1e8?110:bd),t:.36,T:.36,r:46*P.area,dmg:dunAD(P,W.dmg*.6),k:'bomb'});
  else for(let i=-2;i<3;i++){const b=a+i*.16;D.sh.push({x:P.x,y:P.y,vx:Math.cos(b)*W.sp*1.15,vy:Math.sin(b)*W.sp*1.15,fin:i==0,r:W.pr||5,dmg:dunAD(P,W.dmg*.7),pierce:(W.pierce||0)+P.pierce+1,bnc:P.bnc,life:W.boom?.5:W.life||1.4,hit:[],boom:W.boom?1:0,home:W.home,a:b,w:P.w})}}
/* il terzo colpo e i caricati fanno volare: in aria si prende il 25% in più, e chi atterra travolge i vicini */
function dunLaunch(D,e,v){if(e.k=='boss'||!e.spd||e.fly||e.dead||e.k=='totem'||e.k=='golem')return;e.avz=Math.max(e.avz||0,v*(e.el?.6:1)*Math.min(1.15,13/e.r));if(!(e.az>0))e.az=.1;if(e.tel){e.tel=0;e.st=0;e.t=.8}e.stn=Math.max(e.stn,.45)}
function dunAirDmg(D,e,dmg,src){if(src&&D.an=='luna'&&!(e.az>0)&&Math.random()<.35)dunLaunch(D,e,150);if(!src||!(e.az>4))return dmg;e.avz=Math.max(e.avz,85);if(!e.jg){e.jg=1;D.jgl=(D.jgl||0)+1;dunSay(D,e.x,e.y-e.az-e.r-12,'Al volo!','#ffd24a')}return dmg*1.25}
function dunAir(D,dt){for(const e of D.en){if(!(e.az>0))continue;e.avz-=(D.an=='luna'?300:640)*dt;e.az+=e.avz*dt;e.stn=Math.max(e.stn,.08);if(e.az<=0){e.az=0;e.avz=0;e.jg=0;e.lnd=D.t;dunPart(D,e.x,e.y+e.r*.6,'#cdbfa8',6,90);D.fx.push({k:'rg',x:e.x,y:e.y+e.r*.6,r:e.r*2,t:.22,c:'#d9c2a0'});for(const o of D.en)if(o!==e&&!o.dead&&!(o.sp>0)&&!(o.az>0)&&Math.hypot(o.x-e.x,o.y-e.y)<e.r+o.r+8&&(o.bwl||0)<D.t){o.bwl=D.t+.6;dunHit(D,o,dunAD(D.p,.5),Math.atan2(o.y-e.y,o.x-e.x),0,170)}}}}
function dunMosse(D,dt){const P=D.p;if(P.mv&&/corsa|giro|salto|fin|spin/.test(P.mv.k)&&!(P.dash>0)&&(P.ght=(P.ght||0)-dt)<=0){P.ght=.045;const s=Math.sin((1-P.mv.t/P.mv.T)*Math.PI);D.fx.push({k:'gh',x:P.x+Math.cos(P.mv.a)*10*s,y:P.y+Math.sin(P.mv.a)*7*s-(/fin|salto/.test(P.mv.k)?14*s:0),t:.16})}if(P.mv&&(P.mv.t-=dt)<=0)P.mv=null;if(P.dat>0)P.dat-=dt;dunAir(D,dt);
  /* passi: polvere in corsa e frenata quando inverti */
  const v=Math.hypot(P.vx||0,P.vy||0);if(v>90&&!(P.dash>0)&&D.fall<=0&&!D.pause){P.stp=(P.stp||0)+dt*v/150;const j=D.jx*P.vx+D.jy*P.vy;if(j<-v*.35&&!(P.skd>D.t)){P.skd=D.t+.35;for(let i=0;i<5;i++)D.fx.push({k:'p',x:P.x+dR(-5,5),y:P.y+12,vx:P.vx*.5+dR(-25,25),vy:P.vy*.35-dR(5,30),t:dR(.25,.4),c:'#cdbfa8',s:dR(3,5)})}else if(P.stp>.34){P.stp=0;if(D.fx.length<110)D.fx.push({k:'p',x:P.x-P.vx*.04,y:P.y+13,vx:-P.vx*.12,vy:-14,t:.3,c:'rgba(205,191,168,.75)',s:3.2})}}
  /* la telecamera accompagna il colpo per un istante */
  if(D.kx0){const f=Math.exp(-13*dt);D.kx0*=f;D.ky0*=f;if(Math.abs(D.kx0)+Math.abs(D.ky0)<.15)D.kx0=D.ky0=0}}
function dunKickCam(D,a,p){if(dunOp('noshk'))return;D.kx0=Math.cos(a)*p||.01;D.ky0=Math.sin(a)*p}
/* posa dell'eroe: spostamenti morbidi, sempre a zero all'inizio e alla fine */
function dunMvPose(x,P){const m=P.mv;if(!m)return;const p=1-m.t/m.T,s=Math.sin(p*Math.PI),e=1-(1-p)*(1-p),cx=Math.cos(m.a),cy=Math.sin(m.a),sg=cx<0?-1:1,st=(k,q)=>{x.rotate(m.a);x.scale(1+k,1-q);x.rotate(-m.a)};
  switch(m.k){
    case 'a1':case 'a2':x.translate(cx*10*s,cy*7*s);x.rotate(m.d*.24*Math.sin(p*Math.PI*2)+sg*.17*s);st(.1*s,.07*s);break;
    case 'thrust':x.translate(cx*15*s,cy*11*s);x.rotate(sg*.2*s);st(.16*s,.1*s);break;
    case 'fin':x.translate(cx*14*s,cy*10*s-18*s);x.rotate(sg*(-.32*Math.sin(p*Math.PI*2)));x.scale(1-.06*s,1+.09*s);break;
    case 'slam':x.translate(cx*8*s,cy*6*s-20*Math.sin(Math.min(1,p*1.5)*Math.PI));if(p>.62){const q=Math.sin((p-.62)/.38*Math.PI);x.scale(1+.16*q,1-.16*q)}break;
    case 'spin':case 'giro':{const c=Math.cos(e*Math.PI*2);x.translate(0,-5*s);x.scale((c<0?-1:1)*Math.max(.22,Math.abs(c)),1+.05*s);break}
    case 'corsa':x.translate(cx*15*s,cy*11*s);x.rotate(sg*.3*s);st(.17*s,.12*s);break;
    case 'salto':x.translate(0,-30*Math.sin(Math.min(1,p*1.35)*Math.PI));if(p>.74){const q=Math.sin((p-.74)/.26*Math.PI);x.scale(1+.2*q,1-.2*q)}break;
    case 'rec':x.translate(-cx*4.5*s,-cy*3*s);x.rotate(-sg*.07*s)}}
/* ---------- Nemici più mobili ---------- */
/* chi insegue e basta, da vicino si carica e si butta */
{const ch=DAI.chase;DAI.chase=(D,e,ux,uy,d,sf)=>{if(e.fly||e.k=='boss'||D.n<3||e.k=='fanta')return ch(D,e,ux,uy,d,sf);
  if(e.st==0||e.st==null){ch(D,e,ux,uy,d,sf);if(e.t<=0&&d<92&&d>e.r+10&&D.tok<3){e.st=1;e.t=.5;e.tel=1;e.at='charge';e.cx=ux;e.cy=uy}}
  else if(e.st==1){e.x-=e.cx*18*sf;e.y-=e.cy*18*sf;if(e.t<=0){e.st=2;e.t=.22;e.tel=0}}
  else if(e.st==2){e.x+=e.cx*290*sf;e.y+=e.cy*290*sf;if(e.t<=0){e.st=3;e.t=.6}}
  else if(e.t<=0){e.st=0;e.t=dR(1.6,2.8)}}}
/* chi balza ti gira intorno mentre aspetta il momento, e dopo l'attacco si allontana */
{const lp=DAI.leap;DAI.leap=(D,e,ux,uy,d,sf)=>{const s=e.ph>3?1:-1;if(e.st==0&&e.t>.15&&d<112){const m=d<74?-.55:.1;e.x+=(ux*m-uy*s*.95)*e.spd*sf;e.y+=(uy*m+ux*s*.95)*e.spd*sf;return}if(e.st==3&&e.t>.15&&d<120){e.x-=ux*e.spd*.8*sf;e.y-=uy*e.spd*.8*sf}lp(D,e,ux,uy,d,sf)}}
