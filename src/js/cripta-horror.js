/* =====================================================================
   🗡️ SOTTERRANEI — parti horror
   incubo 🕯️: stanza al buio, tre candele da accendere e Lei che si muove
              solo quando non la guardi.
   blackout: in certe lotte si spengono le luci per qualche secondo.
   mimo:     un forziere che morde (si tradisce mostrando i denti).
   Contorno: scritte a terra, occhi nel vuoto, battito e sussurri.
   Opzione 'nohor': spegne tutto questo.
   ===================================================================== */
DEN.mimo={e:'🎁',ai:'leap',r:15,hp:95,spd:84,dmg:13,xp:14,c:9,from:1e9,cost:9,col:'#c23a4a'};
const DWRT=['NON VOLTARTI','TI STA GUARDANDO','NON SEI SOLO','TORNA INDIETRO','LEI SI MUOVE','SPEGNI LA LUCE','ERA QUI'];
const dDarkA=(D,a)=>{const k=D.dark||0,b=a-(D.clear?.12:0);return b+(.965-b)*k};
const dHush=()=>DMUTE||typeof ac!='function';
function dunWhisper(){if(dHush())return;for(let i=0;i<5;i++)setTimeout(()=>dunNoise(.12+Math.random()*.1,2600+Math.random()*1800,3600+Math.random()*1500,.05,5),i*115+Math.random()*50)}
function dunBeat(v){if(dHush())return;dunThud(118,58,.13,.5*v);setTimeout(()=>dunThud(98,50,.15,.36*v),190)}
function dunMoan(){if(dHush())return;dunThud(196+Math.random()*30,92,1.7,.09,'triangle');dunThud(207,97,1.8,.07,'sine')}
function dunScreech(){if(dHush())return;dunThud(1250,240,.5,.16,'sawtooth');dunThud(930,180,.55,.14,'square');dunNoise(.5,3600,500,.34,.7)}
/* ---------- Stanza dell'incubo ---------- */
function dunNight(D){const P=D.p,H=D.H;D.pit=[];D.spk=[];D.tz=[];D.trp=[];D.pl=[];D.it=[];D.br=D.br.filter(b=>b.k=='cassa');D.gk=null;P.y=H-WB-30;let L=[];const C=Math.ceil(DW/20);
  /* se la stanza è troppo ingombra per tre candele raggiungibili, si toglie qualche muro: mai restare bloccati */
  for(let tr=0;tr<3&&L.length<3;tr++){L=[];if(tr==1)D.obs=D.obs.filter(o=>o[4]);if(tr==2)D.obs=[];D.gk=null;const {F}=dunFlow(D,P.x,H-WB-70);
  for(let gap=230;L.length<3&&gap>50;gap-=30)for(let i=0;i<60&&L.length<3;i++){const x=dR(40,DW-40),y=dR(WT+44,H-WB-60),c=Math.floor(y/20)*C+Math.floor(x/20);if(dunIn(x,y,D.obs,22)||!(F[c]>=0)||Math.hypot(x-P.x,y-P.y)<150||L.some(q=>Math.hypot(q.x-x,q.y-y)<gap))continue;L.push({x,y,on:0})}}
  D.gk=null;D.inc={L,n:0,s:{x:DW/2,y:WT+50,p:0,t:2.5,w:0},hb:0,wh:3,m:1};D.dark=1;D.ban={t:4,txt:'🕯️ Accendi le tre candele'}}
function dunNightStep(D,dt){const I=D.inc,P=D.p,s=I.s,dx=P.x-s.x,dy=P.y-s.y,d=Math.hypot(dx,dy)||1,see=d<300&&(-dx*P.fx-dy*P.fy)/d>.15;
  for(const c of I.L)if(!c.on&&Math.hypot(c.x-P.x,c.y-P.y)<27){c.on=1;c.t0=D.t;I.n++;P.ult=Math.min(1,P.ult+.2);D.fx.push({k:'rg',x:c.x,y:c.y-8,r:60,t:.4,c:'#ffb45a'});dunNoise&&!dHush()&&dunNoise(.35,500,1900,.2,.8);dunSay(D,c.x,c.y-34,I.n<3?`${I.n} su 3`:'Luce!','#ffd98a');
      if(I.n<3){dunWhisper();dunNightFar(D,190)}else return dunNightEnd(D)}
  if(s.t>0)s.t-=dt;else if(!see){const v=(78+20*I.n+Math.min(24,D.n))*(d>330?1.7:1);s.x+=dx/d*Math.min(d,v*dt);s.y+=dy/d*Math.min(d,v*dt);if((s.w-=dt)<=0){s.w=.42;s.p=Math.floor(Math.random()*4)}}
  s.see=see;if(d<24&&s.t<=0&&P.inv<=0&&P.dash<=0){dunHurt(D,P.max*((D.meta&&D.meta.lore||{}).f=='avanti'?.1:.2));D.scare=dunOp('nohor')?0:.5;dunScreech();dunNightFar(D,300);s.t=2.6}
  if((I.hb-=dt)<=0){I.hb=Math.max(.5,Math.min(1.7,d/190));dunBeat(Math.max(.25,Math.min(1,150/d)))}
  if((I.wh-=dt)<=0){I.wh=dR(5,9);Math.random()<.5?dunMoan():dunWhisper()}}
function dunNightFar(D,m){const P=D.p,s=D.inc.s;let b=null,bd=-1;for(let i=0;i<24;i++){const x=dR(30,DW-30),y=dR(WT+30,D.H-WB-30),d=Math.hypot(x-P.x,y-P.y),q=d>=m&&d<m+170?1000-d:d;if(q>bd){bd=q;b=[x,y]}}s.x=b[0];s.y=b[1];s.t=Math.max(s.t,.8)}
function dunNightEnd(D){const P=D.p,s=D.inc.s,st=(D.meta||{}).st;D.fx.push({k:'nv',x:s.x,y:s.y,r:90,t:.6,c:'#d8ccff'});dunPart(D,s.x,s.y,'#d8ccff',16,160);dunScreech();D.inc.end=1;if(st)st.inc=(st.inc||0)+1;D.pend++;D.fk=Math.min(3,D.fk+1);
  let c=null;for(let i=0;i<60&&!c;i++){const a=Math.random()*6.28,r=dR(60,120),x=P.x+Math.cos(a)*r,y=P.y+Math.sin(a)*r;if(x>40&&x<DW-40&&y>WT+50&&y<D.H-WB-40&&!dunIn(x,y,D.obs,24))c=[x,y]}c=c||[P.x,Math.max(WT+60,P.y-60)];D.it.push({k:'chest',rare:1,x:c[0],y:c[1]});if((D.meta&&D.meta.lore||{}).f=='voltato')D.it.push({k:'chest',rare:1,x:Math.max(40,Math.min(DW-40,c[0]+(c[0]<DW/2?58:-58))),y:c[1]});D.ban={t:2.2,txt:'La luce è tornata'}}
/* ---------- A ogni passo ---------- */
function dunHorror(D,dt){const no=dunOp('nohor');if(D.hrn!==D.n){D.hrn=D.n;D.scare=0;D.blk=!no&&D.kind=='lotta'&&D.n>=4&&Math.random()<.18?dR(3,7):-1;D.blt=0;D.scr=!no&&(D.kind=='incubo'||D.n>2&&!D.boss&&Math.random()<.2)?pick((D.meta&&D.meta.lore||{}).f?['TI ASPETTO','TRE PASSI','NORA','ANCORA UNA CANDELA']:DWRT):'';if(!no&&D.n>=3)for(const it of D.it)if(it.k=='chest'&&!it.rare&&!it.mini&&D.kind!='tesoro'&&Math.random()<.16)it.mim=1;dunPage(D)}
  if(D.scare>0)D.scare-=dt;let T=0;if(D.inc&&!D.inc.end&&D.kind=='incubo'){T=1;dunNightStep(D,dt)}
  else if(D.blk>0&&!D.clear){if((D.blk-=dt)<=0){D.blt=9;dunMoan();if(!dHush())dunNoise(.5,1800,160,.25,.8);D.ban={t:1.8,txt:'Si è spento tutto'}}}
  if(D.blt>0&&!D.clear){D.blt-=dt;T=.86;if((D.bht=(D.bht||0)-dt)<=0){D.bht=1;dunBeat(.5)}}
  if(D.p.bui)T=Math.max(T,.5);D.dark=(D.dark||0)+(T-(D.dark||0))*Math.min(1,dt*(T?3:2));if(D.dark<.01)D.dark=0}
/* forziere che morde */
function dunMimic(D,it){if(!it.mim)return false;it.used=1;it.gone=1;const e=dunMk(D,'mimo',it.x,it.y);e.sp=0;e.aw=1;e.t=.5;D.en.push(e);D.shake=Math.max(D.shake,.35);dunSay(D,it.x,it.y-34,'Un mimo!','#ff8fa6');dunScreech();dunPart(D,it.x,it.y,'#a9743a',12,170);return true}
/* ---------- Disegno ---------- */
function dunScrawl(x,D,e){const t=D.scr;x.save();x.translate(e.x,e.y);x.rotate(((D.n*37)%9-4)*.03);x.scale(1,.72);x.font='700 23px "Fredoka",system-ui';x.textAlign='center';x.textBaseline='middle';x.globalAlpha=.62;x.fillStyle='#8e1226';const w=[...t],W=w.map(c=>x.measureText(c).width+1.5),S=W.reduce((a,b)=>a+b,0);let u=-S/2;w.forEach((c,i)=>{const j=((i*53+D.n)%7-3);x.save();x.translate(u+W[i]/2,j);x.rotate(j*.03);x.fillText(c,0,0);x.restore();if(c!=' '&&(i*31+D.n)%3==0)x.fillRect(u+W[i]/2-1,j+7,1.8,7+(i*17)%13);u+=W[i]});x.restore();x.globalAlpha=1}
/* cose a terra, sotto ai personaggi */
function dunDread(x,D){const T=D.t,P=D.p;if(!dunOp('nohor')&&(D.n%2==0))D.pit.forEach((q,i)=>{if(q[2]<50||q[3]<50)return;for(let j=0;j<2;j++){const u=q[0]+q[2]*(.28+.44*((i*37+j*53+D.n*7)%10)/10),v=q[1]+q[3]*(.35+.4*((i*29+j*41+D.n*3)%10)/10),far=Math.min(1,Math.max(0,(Math.hypot(P.x-u,P.y-v)-95)/50)),op=Math.max(0,Math.min(1,Math.sin(T*.55+i*2+j*3)*3))*far;if(op<.05)continue;x.fillStyle=`rgba(255,226,150,${.8*op})`;dEl(x,u-5,v,3,2.6*op);dEl(x,u+5,v,3,2.6*op);x.fillStyle='#000';const lx=Math.sign(P.x-u)*.9;dEl(x,u-5+lx,v,1,2*op);dEl(x,u+5+lx,v,1,2*op)}});
  for(const it of D.it)if(it.mim&&!it.used){const k=Math.max(0,Math.sin(T*1.3+it.x)-.72)/.28;if(k>0)it.tee=k;else it.tee=0}
  if(D.inc)for(const c of D.inc.L){x.fillStyle='rgba(0,0,0,.4)';dEl(x,c.x,c.y+7,11,4)}}
function dunCandle(x,c,T){dunRR(x,c.x-9,c.y+1,18,7,3);dFS(x,'#5d5670',1.5);for(const [u,h] of [[-5,12],[1,19],[6,9]]){dunRR(x,c.x+u-2.4,c.y-h+3,4.8,h,1.6);dFS(x,'#e9dfc8',1.3)}if(c.on)for(const [u,h] of [[-5,12],[1,19],[6,9]]){const f=1+.12*Math.sin(T*6+u);x.fillStyle='#ff9f2e';dEl(x,c.x+u,c.y-h-3,2.6,5.4*f);x.fillStyle='#fff1b8';dEl(x,c.x+u,c.y-h-1.6,1.2,2.6)}}
/* Lei: abito da sposa consumato, capelli bagnati, nessun volto (finché non glielo restituisci) */
const dHasF=D=>!!((D.meta&&D.meta.lore||{}).b||{})[3];
function dunHer(x,s,T,d,fc){const p=s.p,tl=[0,.3,-.26,.12][p],near=Math.max(0,Math.min(1,(150-d)/110)),dr=x.createLinearGradient(0,-34,0,18);dr.addColorStop(0,'#b8b2c6');dr.addColorStop(.6,'#837b98');dr.addColorStop(1,'rgba(60,52,84,.25)');x.save();x.translate(s.x,s.y);x.lineCap='round';x.lineJoin='round';
  x.fillStyle=dr;x.beginPath();x.moveTo(-6,-33);x.quadraticCurveTo(-6,-18,-9,-10);x.quadraticCurveTo(-15,4,-18+[0,3,-3,1][p],16);x.lineTo(-11,12);x.lineTo(-6,18);x.lineTo(0,13);x.lineTo(7,18);x.lineTo(11,12);x.lineTo(18+[0,-3,2,3][p],16);x.quadraticCurveTo(14,2,9,-10);x.quadraticCurveTo(6,-18,6,-33);x.closePath();x.fill();x.strokeStyle='rgba(20,13,36,.8)';x.lineWidth=1.3;x.stroke();x.fillStyle='rgba(110,20,38,.55)';dEl(x,-3,-6,3.4,6);dEl(x,4,3,2.2,4);
  for(const g of [-1,1]){const r=near*26+(p==1&&g>0?14:0)+(p==2&&g<0?14:0),hx=g*(15+r*.3),hy=1-r;x.lineWidth=3.6;x.strokeStyle='#8f86a4';x.beginPath();x.moveTo(g*6,-29);x.quadraticCurveTo(g*18,-18,hx,hy);x.stroke();x.lineWidth=1.3;x.strokeStyle='#d8d0e2';for(const o of [-.6,-.2,.2,.6]){x.beginPath();x.moveTo(hx,hy);x.lineTo(hx+Math.sin(o)*7+g*1.5,hy+(r>12?-8:8)*Math.cos(o));x.stroke()}}
  x.translate(0,-41);x.rotate(tl);dunFace(x,1,near,fc,T);x.restore()}
function dunFace(x,k,open,fc,T){x.save();x.scale(k,k);x.lineCap='round';x.fillStyle='#0d0914';x.beginPath();x.moveTo(-8,-6);x.quadraticCurveTo(-9,-13,0,-13);x.quadraticCurveTo(9,-13,8,-6);x.quadraticCurveTo(11,8,9,24);x.lineTo(6,18);x.lineTo(-5,20);x.lineTo(-9,26);x.quadraticCurveTo(-11,8,-8,-6);x.fill();
  const g=x.createLinearGradient(-6,0,7,3);g.addColorStop(0,'#a9a2b4');g.addColorStop(.45,'#e6e0ea');g.addColorStop(1,'#8d8599');x.fillStyle=g;x.beginPath();x.moveTo(-5.8,-5);x.quadraticCurveTo(-6.6,4,0,9.6);x.quadraticCurveTo(6.6,4,5.8,-5);x.quadraticCurveTo(0,-11,-5.8,-5);x.fill();
  if(fc){x.strokeStyle='#3a2f45';x.lineWidth=.8;x.beginPath();x.moveTo(-4,-1.4);x.quadraticCurveTo(-2.700,-.4,-1.4,-1.4);x.moveTo(1.4,-1.4);x.quadraticCurveTo(2.700,-.4,4,-1.4);x.moveTo(-1.300,5);x.quadraticCurveTo(0,5.700,1.300,5);x.stroke();x.lineWidth=.6;x.strokeStyle='#9a4a5a';x.beginPath();x.moveTo(1.8,-4.4);x.lineTo(4,-3);x.stroke()}
  else{x.fillStyle='rgba(60,48,78,.3)';dEl(x,-2.700,-1.200,1.9,1.5);dEl(x,2.700,-1.200,1.9,1.5);x.strokeStyle='rgba(50,36,66,.75)';x.lineWidth=.45;x.beginPath();x.moveTo(1.2,-8);x.lineTo(.2,-5);x.lineTo(1.5,-2.400);x.lineTo(.3,.6);x.moveTo(.2,-5);x.lineTo(-1.700,-3.600);x.stroke();if(open>.12){const h=3.400*open;x.fillStyle='#19060c';x.beginPath();x.moveTo(-3.600,4.300);x.quadraticCurveTo(0,4.300-h*.5,3.600,4.300);x.quadraticCurveTo(0,4.300+h*1.300,-3.600,4.300);x.fill();x.strokeStyle='#e6e0ea';x.lineWidth=.3;for(let i=-2;i<3;i++){x.beginPath();x.moveTo(i*1.150,4.100-h*.2);x.lineTo(i*1.150+.25,4.300+h*(.75-Math.abs(i)*.18));x.stroke()}}}
  x.strokeStyle='#0d0914';x.lineWidth=1.1;for(const [a,b,c,d] of [[-5,-9,-4.800,7],[-3,-10,-5.200,2],[4.200,-9,5.400,6],[2,-10.500,3.700,-3.500]]){x.beginPath();x.moveTo(a,b);x.quadraticCurveTo((a+c)/2-1,(b+d)/2,c,d);x.stroke()}x.restore()}
/* sopra al buio: candele spente appena visibili, occhi dei nemici, Lei */
function dunDarkFx(x,D){const T=D.t,P=D.p,k=D.dark||0;if(D.inc){for(const c of D.inc.L)if(!c.on&&!D.inc.end){const g=.5+.3*Math.sin(T*2.2+c.x);dLit(x,'#7fb4ff',c.x,c.y-14,26,.5*g);x.fillStyle=`rgba(190,220,255,${g})`;dEl(x,c.x+1,c.y-19,1.7,3.200)}if(!D.inc.end)dunHer(x,D.inc.s,T,Math.hypot(P.x-D.inc.s.x,P.y-D.inc.s.y),dHasF(D))}
  else if(k>.25)for(const e of D.en){if(e.sp>0||e.dead||e.frz>0)continue;const w=e.k=='boss'?9:4,q=(e.ph*10|0)%7+T%5<.3?0:1;x.fillStyle=`rgba(255,60,60,${k*q})`;dEl(x,e.x-w,e.y-6,w*.5,w*.42);dEl(x,e.x+w,e.y-6,w*.5,w*.42)}}
function dunScareDraw(x,D,V){if(!(D.scare>0))return;const q=1-D.scare/.5,a=q<.75?1:(1-q)*4,k=17+q*9;x.save();x.globalAlpha=a*.92;x.fillStyle='#050208';x.fillRect(0,0,VW,V);x.globalAlpha=a;x.translate(VW/2,V*.42);dunFace(x,k,.6+.4*q,dHasF(D));x.restore();x.globalAlpha=1}
DFX.mimo=(x,e,T,C)=>{const o=e.st==1?.75:e.st==2?1:.3+.2*Math.sin(T*7+e.ph);dunRR(x,-16,-1,32,16,3);dFS(x,C('#7a4f24'),1.8);x.fillStyle='#ffc933';x.fillRect(-16,5,32,3);x.fillStyle='#3a0612';x.fillRect(-15,-3-o*9,30,4+o*9);x.beginPath();x.moveTo(6,0);x.quadraticCurveTo(20,4+o*6,24,12+Math.sin(T*8)*3);x.lineWidth=6;x.strokeStyle='#e0486a';x.stroke();x.fillStyle='#fff8e6';for(let i=0;i<6;i++){const u=-14+i*5;x.beginPath();x.moveTo(u,1);x.lineTo(u+2.4,-5);x.lineTo(u+4.8,1);x.fill()}x.save();x.translate(0,-3-o*10);x.rotate(-.1*o);for(let i=0;i<6;i++){const u=-14+i*5;x.beginPath();x.moveTo(u,-1);x.lineTo(u+2.4,5);x.lineTo(u+4.8,-1);x.fill()}dunRR(x,-17,-12,34,12,5);dFS(x,C('#9a6a35'),1.8);x.fillStyle='#ffc933';x.fillRect(-17,-4,34,2.600);x.fillStyle='#fff';dEl(x,-7,-9,4,4.400);dEl(x,7,-9,4,4.400);x.fillStyle='#c0102a';dCi(x,-6,-8.500,1.800);dCi(x,8,-8.500,1.800);x.restore()};
