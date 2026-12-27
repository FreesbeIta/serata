/* =====================================================================
   🗡️ SOTTERRANEI — i cinque scatti
   Se ne sceglie uno prima di scendere (M.scat). Usandolo sale di grado
   (M.scx): +15% potenza a grado, dal terzo si scatta due volte di fila.
   ===================================================================== */
const DSC={
 ombra:['👤','Ombra','Lasci una tua copia: i nemici inseguono lei, poi scoppia','#b07cff'],
 fuoco:['🔥','Fuoco','Lasci una striscia di fiamme che brucia chi la tocca','#ff8a3a'],
 gelo:['❄️','Gelo','Scivoli più lontano e congeli chi sfiori','#8fdcff'],
 tuono:['⚡','Tuono','Ti teletrasporti: all\'arrivo un fulmine colpisce i vicini','#ffe45a'],
 toro:['🐂','Toro','Travolgi i nemici, sfondi i muri crepati e lanci gli oggetti lontanissimo','#ff6a5a']};
const DSCN=[0,20,80,180,320,500];
const dScG=(M,k)=>{const n=(M.scx||{})[k]||0;let g=0;while(g<5&&n>=DSCN[g+1])g++;return g};
DPK.slancio=['👟','Doppio scatto','Puoi scattare due volte di fila',P=>{P.dxm=1;P.dxc=1},P=>!P.dxm];
const dScHit=(D,e,m,a,kb)=>dunHit(D,e,dunAD(D.p,m*.75*(1+.15*(D.p.scg||0))),a,0,kb);
/* all'inizio dello scatto */
function dunScGo(D){const P=D.p,M=D.meta;if(M){M.scx=M.scx||{};M.scx[P.sc]=(M.scx[P.sc]||0)+1}const c=(DSC[P.sc]||DSC.ombra)[3];D.fx.push({k:'rg',x:P.x,y:P.y+4,r:24,t:.22,c});P.sx1=P.x;P.sy1=P.y;P.sct=null;
  if(P.sc=='ombra')D.omb={x:P.x,y:P.y,fx:P.fx,t:1.7+.15*P.scg,T:2};
  else if(P.sc=='gelo'){if(!P.jq)P.dash=P.dT=.23}
  else if(P.sc=='toro'){if(!P.jq)P.dash=P.dT=.21}
  else if(P.sc=='tuono'&&!D.pl.length){let b=null;const H=D.H;for(let d=104;d>20;d-=7){const x=P.x+P.fx*d,y=P.y+P.fy*d;if(x>WM+P.r&&x<DW-WM-P.r&&y>WT+P.r-4&&y<H-WB-P.r&&!dunIn(x,y,D.obs,P.r)&&!dunIn(x,y,D.pit,4)){b=[x,y];break}}
    if(b){D.fx.push({k:'z',x:P.x,y:P.y,x2:b[0],y2:b[1],t:.24});P.x=b[0];P.y=b[1];P.dash=P.dT=.05;P.vx=P.fx*P.spd;P.vy=P.fy*P.spd;dunSfx('zap');D.fx.push({k:'rg',x:P.x,y:P.y,r:62,t:.28,c});
      const L=dunNear(D,P.x,P.y,86).sort((a,q)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(q.x-P.x,q.y-P.y)).slice(0,3+P.scg);for(const e of L){D.fx.push({k:'z',x:P.x,y:P.y-10,x2:e.x,y2:e.y,t:.2});if(e.k!='boss')e.stn=Math.max(e.stn,.45);dScHit(D,e,1.7,Math.atan2(e.y-P.y,e.x-P.x),160)}}}}
/* a ogni passo */
function dunScStep(D,dt){const P=D.p,k=P.sc;D.scia=D.scia||[];
  if(P.dxm&&P.dxc<1&&(P.dxt-=dt)<=0)P.dxc=1;
  if(P.dash>0&&D.fall<=0){P.sch=1;
    if(k=='fuoco'||k=='gelo'){const l=P.sct;if(!l||Math.hypot(l[0]-P.x,l[1]-P.y)>13){P.sct=[P.x,P.y];if(D.scia.length<60)D.scia.push({k,x:P.x,y:P.y+8,t:k=='fuoco'?2.2+.2*P.scg:2.6,s:Math.random()*6})}}
    if(k=='gelo'||k=='toro')for(const e of D.en)if(!e.dead&&e.sp<=0&&e.sd!==P.did&&Math.hypot(e.x-P.x,e.y-P.y)<e.r+P.r+(k=='toro'?12:9)){e.sd=P.did;const a=Math.atan2(P.fy,P.fx);
      if(k=='toro'){D.shake=Math.max(D.shake,.2);dScHit(D,e,1.8,a+(Math.random()-.5)*.5,560);if(!e.dead&&e.k!='boss')e.stn=Math.max(e.stn,.5)}else{if(e.k=='boss')e.slow=1.5;else e.frz=Math.max(e.frz||0,1+.12*P.scg);dScHit(D,e,.8,a)}}
    if(k=='toro')for(const o of D.obs.slice())if(o[5]&&dunIn(P.x+P.fx*10,P.y+P.fy*10,[o],P.r+4))dunCrack(D,o,2)}
  else if(P.sch){P.sch=0;if(k=='gelo'&&D.fall<=0&&!D.pl.length){P.vx=P.fx*300;P.vy=P.fy*300;P.boing=.16}}
  if(D.scia.length){D.sck=(D.sck||0)-dt;const go=D.sck<=0;if(go)D.sck=.25;for(const s of D.scia)s.t-=dt;if(go)for(const e of D.en){if(e.dead||e.sp>0||e.fly)continue;const s=D.scia.find(s=>Math.hypot(s.x-e.x,s.y-e.y)<e.r+13);if(!s)continue;if(s.k=='fuoco'){e.burn=Math.max(e.burn||0,1.6);dScHit(D,e,.4,0)}else if(e.k!='boss')e.slow=Math.max(e.slow||0,1.4)}D.scia=D.scia.filter(s=>s.t>0)}
  if(D.omb&&(D.omb.t-=dt)<=0){const o=D.omb;D.omb=null;D.fx.push({k:'rg',x:o.x,y:o.y,r:66,t:.3,c:'#b07cff'});for(const e of dunNear(D,o.x,o.y,62))dScHit(D,e,1.7,Math.atan2(e.y-o.y,e.x-o.x),240)}}
/* disegno: strisce a terra, copia d'ombra, scia dietro all'eroe */
function dunScGround(x,D){const T=D.t;for(const s of D.scia||[]){const a=Math.min(1,s.t/.5);if(s.k=='fuoco'){x.fillStyle=`rgba(255,110,30,${.26*a})`;dEl(x,s.x,s.y,13,7);const h=(9+3*Math.sin(T*12+s.s))*a;x.fillStyle=`rgba(255,140,40,${.9*a})`;x.beginPath();x.moveTo(s.x-5,s.y+2);x.quadraticCurveTo(s.x-6,s.y-h*.6,s.x+Math.sin(T*9+s.s)*2,s.y-h);x.quadraticCurveTo(s.x+6,s.y-h*.5,s.x+5,s.y+2);x.fill();x.fillStyle=`rgba(255,232,150,${.9*a})`;dEl(x,s.x,s.y-1,2.2,h*.3)}else{x.fillStyle=`rgba(190,235,255,${.34*a})`;dEl(x,s.x,s.y,15,7.5);x.fillStyle=`rgba(255,255,255,${.5*a})`;dEl(x,s.x-4,s.y-2,4,1.4)}}}
function dunDecoy(x,o,T){const a=Math.min(1,o.t*3)*(.72+.12*Math.sin(T*9)),f=o.t<.3;x.save();x.translate(o.x,o.y-2);x.scale(1.28,1.28);x.globalAlpha=a;const c=f?'#e9d4ff':'#4a2a86';x.beginPath();x.moveTo(-8,-4);x.lineTo(8,-4);x.quadraticCurveTo(10,8,7+Math.sin(T*5)*2,14);x.lineTo(2,10);x.lineTo(-3,14);x.lineTo(-8+Math.sin(T*6)*2,11);x.closePath();dFS(x,c,1.4);x.beginPath();x.arc(0,-10,8.4,0,7);dFS(x,c,1.4);x.fillStyle='#f1e2ff';dEl(x,-2.8+o.fx*2,-9.5,1.5,2.1);dEl(x,3+o.fx*2,-9.5,1.5,2.1);x.restore();x.globalAlpha=1}
function dunTrail(x,D){const P=D.p,G=D.fx.filter(f=>f.k=='gh');if(!G.length)return;const c=(DSC[P.sc]||DSC.ombra)[3];x.lineCap='round';for(let i=0;i<G.length;i++){const f=G[i],n=G[i+1]||P,k=Math.max(0,f.t/.2);if(Math.hypot(n.x-f.x,n.y-f.y)>60)continue;x.globalAlpha=.42*k;x.strokeStyle=c;x.lineWidth=4+18*k;x.beginPath();x.moveTo(f.x,f.y-4);x.lineTo(n.x,n.y-4);x.stroke();x.globalAlpha=.5*k;x.strokeStyle='#fff';x.lineWidth=1+3*k;x.stroke()}x.globalAlpha=1;
  if(P.sc=='toro'&&P.dash>0){const a=Math.atan2(P.fy,P.fx);x.save();x.translate(P.x+P.fx*17,P.y-4+P.fy*17);x.rotate(a);x.strokeStyle='#fff0d2';x.lineWidth=4.5;x.beginPath();x.moveTo(-4,-9);x.quadraticCurveTo(10,-16,15,-7);x.moveTo(-4,9);x.quadraticCurveTo(10,16,15,7);x.stroke();x.restore()}}
/* ---------- Scelta nel menu ---------- */
function dunScPick(k){const M=dunMeta();M.scat=k;save();beep(900,.08,.08,'sine');dunMenu(1)}
function dunTScat(M){const k=M.scat,S0=DSC[k],g=dScG(M,k),n=(M.scx||{})[k]||0,a=DSCN[g],b=DSCN[g+1];return `<section class="pn"><div class="ph"><h3>Scatto</h3><em>${S0[1]}${g?' · grado '+g:''}</em></div><div class="scs">${Object.keys(DSC).map(q=>`<button class="${q==k?'on':''}" style="--ec:${DSC[q][3]}" onclick="dunScPick('${q}')"><b>${DSC[q][0]}</b><small>${DSC[q][1]}</small></button>`).join('')}</div>
  <div class="pvw"><canvas id="dps" width="720" height="600"></canvas><span>Anteprima</span></div><p class="scd">${S0[2]}.</p><div class="scg"><i><u style="width:${b?(n-a)/(b-a)*100:100}%"></u></i><small>${b?`Grado ${g+1} tra ${b-n} scatti`:'Grado massimo'}${g<3?' · dal grado 3 scatti due volte di fila':''}</small></div></section>`}
function dunScPrev(){const cv=$('#dps'),x=cv&&cv.getContext&&cv.getContext('2d');if(!x)return;const M=dunMeta(),id=++DPVN,D=dunNew({wx:{},scat:M.scat,scx:{[M.scat]:(M.scx||{})[M.scat]||0},gear:M.gear,look:M.look,wc:M.wc,wt:M.wt},{n:1,w:M.w,pk:[]},300);D.cx=x;D.s=2;let last=performance.now(),w=.5,dir=1;const put=()=>{D.en=['ratto','schel','slime'].map((q,i)=>{const e=dunMk(D,q,130+i*50,150+(i%2)*26);e.sp=0;e.hp=e.max=1e6;e.spd=30;e.ai='ring';e.t=1e9;e.aw=1;return e});D.br=[{k:'palla',x:dir>0?250:110,y:128,r:16,fuse:-1,vx:0,vy:0,hp:3}];D.w2=[];D.tz=[];D.dc=[];D.p.x=dir>0?85:275;D.p.y=162;D.p.vx=D.p.vy=0;D.omb=null;D.scia=[]};put();
  const f=t=>{if(!cv.isConnected||DN||id!==DPVN)return;const dt=Math.max(.001,Math.min(.034,(t-last)/1000));last=t;DMUTE=true;try{const P=D.p;P.acd=99;P.scd=P.sc2=99;P.ult=0;P.hp=P.max;D.ban=null;D.rt=0;D.pause=false;D.pick=null;D.loot=[];D.pend=0;D.fade=0;D.jx=D.jy=0;P.inv=Math.max(P.inv,.01);if((w-=dt)<=0){w=2.9;dir=-dir;put();P.fx=dir;P.fy=0;P.dcd=0;dunDash(D)}else if(w<2.9&&w>.3)D.jx=0;dunStep(D,dt);for(const e of D.en)e.hp=e.max=1e6;D.shake*=.3;D.sm=0;dunDraw(D)}catch(e){}DMUTE=false;requestAnimationFrame(f)};requestAnimationFrame(f)}
