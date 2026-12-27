/* =====================================================================
   🗡️ SOTTERRANEI — disegno
   Stile "2D con profondità": muro di fondo alto, blocchi con la faccia
   frontale, ombre a terra, salti con altezza, e tutto ordinato dal
   fondo verso chi guarda. Le armi sono disegnate a mano, ognuna con la
   sua animazione. Il fondale di ogni stanza si disegna una volta sola.
   ===================================================================== */
const dCol=(h,k)=>{const n=parseInt(h.slice(1),16),f=c=>Math.max(0,Math.min(255,Math.round(c+(k>0?(255-c)*k:c*k))));return `rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`}; // schiarisce (k>0) o scurisce (k<0)
function dunRR(x,a,b,w,h,r){x.beginPath();if(x.roundRect)x.roundRect(a,b,w,h,r);else x.rect(a,b,w,h)}
const dEl=(x,a,b,rx,ry)=>{x.beginPath();x.ellipse(a,b,Math.max(.1,rx),Math.max(.1,ry),0,0,7);x.fill()};
const dCi=(x,a,b,r)=>{x.beginPath();x.arc(a,b,Math.max(.1,r),0,7);x.fill()};
const dBio=D=>DBIO[Math.floor((D.n-1)/5)%DBIO.length];

/* Le armi, disegnate con l'impugnatura nell'origine e la punta verso destra */
const dunShape={
 spada(x){const L=27;x.fillStyle='#6b4a2b';x.fillRect(-5,-1.6,7,3.2);x.fillStyle='#ffc933';x.fillRect(1.5,-5,2.6,10);
   x.beginPath();x.moveTo(4,-2.6);x.lineTo(L-5,-2.6);x.lineTo(L,0);x.lineTo(L-5,2.6);x.lineTo(4,2.6);x.closePath();x.fillStyle='#dfe6f5';x.fill();x.strokeStyle='#8a94ad';x.lineWidth=.8;x.stroke();
   x.strokeStyle='#fff';x.lineWidth=1;x.beginPath();x.moveTo(6,-.8);x.lineTo(L-6,-.8);x.stroke()},
 ascia(x){x.strokeStyle='#7a5230';x.lineWidth=3;x.beginPath();x.moveTo(-5,0);x.lineTo(19,0);x.stroke();
   x.fillStyle='#cfd6e6';x.beginPath();x.moveTo(12,-2);x.quadraticCurveTo(15,-12,24,-10);x.quadraticCurveTo(20,-4,21,0);x.quadraticCurveTo(20,4,24,10);x.quadraticCurveTo(15,12,12,2);x.closePath();x.fill();
   x.strokeStyle='#fff';x.lineWidth=1.2;x.beginPath();x.moveTo(24,-10);x.quadraticCurveTo(20,-4,21,0);x.quadraticCurveTo(20,4,24,10);x.stroke()},
 bastone(x,T,rc){x.strokeStyle='#7a5230';x.lineWidth=3;x.beginPath();x.moveTo(-8,0);x.lineTo(19,0);x.stroke();x.strokeStyle='#ffc933';x.lineWidth=2;x.beginPath();x.arc(23,0,5.5,.9,5.4);x.stroke();
   const g=4+Math.sin(T*5)*.8+rc*4;x.fillStyle='rgba(179,136,255,.35)';dCi(x,23,0,g+4);x.fillStyle='#e6d9ff';dCi(x,23,0,g);x.fillStyle='#fff';dCi(x,21.5,-1.5,1.4)},
 arco(x,pull,rc){x.strokeStyle='#8a5a2b';x.lineWidth=3;x.beginPath();x.moveTo(2,-13);x.quadraticCurveTo(14-pull*3+rc*2,0,2,13);x.stroke();
   const sx=2-pull*8;x.strokeStyle='#eee';x.lineWidth=1;x.beginPath();x.moveTo(2,-13);x.lineTo(sx,0);x.lineTo(2,13);x.stroke();
   if(pull>.15){x.save();x.translate(sx+12,0);dunShape.freccia(x);x.restore()}},
 freccia(x){x.strokeStyle='#ffe9a8';x.lineWidth=2.2;x.beginPath();x.moveTo(-11,0);x.lineTo(6,0);x.stroke();x.fillStyle='#fff';x.beginPath();x.moveTo(11,0);x.lineTo(5,-3.4);x.lineTo(5,3.4);x.fill();
   x.strokeStyle='#ff7a9a';x.lineWidth=1.4;x.beginPath();x.moveTo(-11,0);x.lineTo(-14,-3);x.moveTo(-11,0);x.lineTo(-14,3);x.stroke()}
};

/* Fondale: pavimento a lastre, voragini, muri. Una volta per stanza. */
function dunBg(D){
  if(typeof document=='undefined'||!D.cx)return;const H=D.H,B=dBio(D),c=document.createElement('canvas');c.width=Math.round(DW*D.s);c.height=Math.round(H*D.s);const x=c.getContext('2d');if(!x)return;
  x.setTransform(D.s,0,0,D.s,0,0);x.textAlign='center';x.textBaseline='middle';x.fillStyle=dCol(B[0],-.45);x.fillRect(0,0,DW,H);
  for(let j=0,ty=WT;ty<H-WB;j++,ty+=30)for(let i=0,tx=WM-(j%2)*17;tx<DW-WM;i++,tx+=34){const a=Math.max(WM,tx),w=Math.min(DW-WM,tx+34)-a,h=Math.min(30,H-WB-ty);if(w<2)continue;
    x.fillStyle=dCol(B[0],.1+((i*7+j*13+D.n*5)%9)/9*.1);x.fillRect(a+.6,ty+.6,w-1.2,h-1.2);x.fillStyle='rgba(255,255,255,.035)';x.fillRect(a+.6,ty+.6,w-1.2,1.5)}
  x.globalAlpha=.22;x.font='13px serif';for(const d of D.deco)if(!dunIn(d.x,d.y,D.pit,8)&&!dunIn(d.x,d.y,D.obs,8)&&d.y>WT+14){x.save();x.translate(d.x,d.y);x.rotate(d.a);x.fillText(d.e,0,0);x.restore()}x.globalAlpha=1;
  for(const b of D.pit){const g=x.createLinearGradient(0,b[1],0,b[1]+b[3]);g.addColorStop(0,'#000');g.addColorStop(1,dCol(B[1],-.72));x.fillStyle=g;x.fillRect(b[0],b[1],b[2],b[3]);
    x.fillStyle=dCol(B[0],-.5);x.fillRect(b[0],b[1],b[2],13);x.fillStyle='rgba(0,0,0,.3)';for(let k=b[0]+12;k<b[0]+b[2];k+=22)x.fillRect(k,b[1],1.2,13);x.fillStyle='rgba(0,0,0,.45)';x.fillRect(b[0],b[1]+13,b[2],5);
    x.strokeStyle='rgba(255,255,255,.14)';x.lineWidth=1.5;x.strokeRect(b[0]+.5,b[1]+.5,b[2]-1,b[3]-1)}
  let g=x.createLinearGradient(0,0,0,WT);g.addColorStop(0,dCol(B[1],.12));g.addColorStop(1,dCol(B[1],-.3));x.fillStyle=g;x.fillRect(0,0,DW,WT);
  x.fillStyle='rgba(0,0,0,.22)';for(let r=0;r<3;r++){x.fillRect(0,7+r*9,DW,1.2);for(let k=(r%2)*14;k<DW;k+=28)x.fillRect(k,7+r*9,1.2,9)}
  x.fillStyle=dCol(B[1],.3);x.fillRect(0,0,DW,6);g=x.createLinearGradient(0,WT,0,WT+16);g.addColorStop(0,'rgba(0,0,0,.5)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(WM,WT,DW-2*WM,16);
  x.fillStyle=dCol(B[1],-.12);x.fillRect(0,0,WM,H);x.fillRect(DW-WM,0,WM,H);x.fillStyle=dCol(B[1],.22);x.fillRect(WM-2.5,WT,2.5,H);x.fillRect(DW-WM,WT,2.5,H);x.fillStyle=dCol(B[1],-.2);x.fillRect(0,H-WB,DW,WB);x.fillStyle=dCol(B[1],.3);x.fillRect(0,H-WB,DW,3);
  x.fillStyle=dCol(B[1],.38);dunRR(x,DW/2-DG-6,1,DG*2+12,WT,7);x.fill();x.fillStyle='#05030a';dunRR(x,DW/2-DG,6,DG*2,WT-5,5);x.fill();
  for(const tx of [DW/2-DG-36,DW/2+DG+36]){x.fillStyle='#3a2a1a';x.fillRect(tx-2,WT-14,4,10);x.fillStyle='#8a8fa3';x.fillRect(tx-4,WT-15,8,2.5)}
  D.bg=c;
}

function dunHero(x,D){
  const P=D.p,W=DWP[P.w],T=D.t,dash=P.dash>0,z=dash?Math.sin((1-P.dash/.17)*Math.PI)*16:0,fall=D.fall>0?D.fall/.55:1,mov=Math.hypot(D.jx,D.jy)>.2&&!D.pause&&D.fall<=0,bob=mov?Math.abs(Math.sin(P.wk))*2.2:Math.sin(T*3)*.6,st=mov?Math.sin(P.wk):0;
  if(P.ult>=1){x.strokeStyle=W.col;x.globalAlpha=.5+.3*Math.sin(T*8);x.lineWidth=2;x.beginPath();x.ellipse(P.x,P.y+11,17,7,0,0,7);x.stroke();x.globalAlpha=1}
  x.save();x.translate(P.x,P.y-z-bob-3);x.scale(1.28,1.28);if(fall<1){x.scale(fall,fall);x.rotate((1-fall)*5);x.globalAlpha=fall}else if(P.inv>0&&!dash&&Math.floor(T*18)%2==0)x.globalAlpha=.45;
  const sw=Math.sin(T*6)*(mov?1.8:.5);x.fillStyle=dCol(W.col,-.4);x.beginPath();x.moveTo(-7,-2);x.lineTo(7,-2);x.lineTo(6-P.fx*12+sw,13-P.fy*6);x.lineTo(-6-P.fx*12+sw,13-P.fy*6);x.closePath();x.fill();
  x.fillStyle='#2a2140';dEl(x,-4+P.fx*st*3,11+bob+P.fy*st*2,3.4,2.4);dEl(x,4-P.fx*st*3,11+bob-P.fy*st*2,3.4,2.4);
  x.fillStyle=W.col;dunRR(x,-8,-3,16,14,6);x.fill();x.fillStyle=dCol(W.col,.3);dunRR(x,-6,-2,5,8,3);x.fill();x.fillStyle='#2a2140';x.fillRect(-8,5.5,16,2.4);x.fillStyle='#ffc933';x.fillRect(-1.6,5,3.2,3.4);
  x.fillStyle='#f2c9a0';dCi(x,0,-9,7.6);x.fillStyle='#5a3420';if(P.fy<-.55)dCi(x,0,-9.6,7.7);else{x.beginPath();x.arc(0,-10.4,7.9,Math.PI*1.02,Math.PI*1.98);x.fill();x.fillStyle='#1b1430';dCi(x,-2.7+P.fx*2.2,-8.2+P.fy*1.6,1.35);dCi(x,2.7+P.fx*2.2,-8.2+P.fy*1.6,1.35)}
  const hx=Math.cos(P.aa)*9,hy=2+Math.sin(P.aa)*6;x.save();x.translate(hx,hy);
  if(P.w=='spada'){const sl=D.fx.find(f=>f.k=='sl');x.rotate(D.ul?P.aa:sl?sl.a-sl.d*sl.h+2*sl.d*sl.h*Math.min(1,(1-sl.t/.2)*1.15):P.aa-.95+Math.sin(T*3)*.06);dunShape.spada(x)}
  else if(P.w=='arco'){x.rotate(P.aa);dunShape.arco(x,mov?0:Math.max(0,Math.min(1,1-P.acd/(W.cd/P.as))),P.rc)}
  else if(P.w=='bastone'){x.rotate(P.aa-.35+Math.sin(T*2)*.05);dunShape.bastone(x,T,P.rc)}
  else if(!D.sh.some(s=>s.w=='ascia')){x.rotate(P.aa-.9+Math.sin(T*4)*.07);dunShape.ascia(x)}
  x.restore();x.fillStyle='#f2c9a0';dCi(x,hx,hy,2.6);x.restore();
  if(P.sh>0){x.fillStyle='rgba(143,224,255,.1)';dCi(x,P.x,P.y-z-5,24);x.strokeStyle=`rgba(143,224,255,${.5+.2*Math.sin(T*5)})`;x.lineWidth=2;x.beginPath();x.arc(P.x,P.y-z-5,24,0,7);x.stroke()}
}
function dunFoe(x,D,e){
  const T=D.t,z=e.sp>0?0:e.fly?9+Math.sin(T*4+e.ph)*3:Math.abs(Math.sin(T*7+e.ph))*(e.spd?3.5:1.2),k=e.sp>0?Math.max(0,1-e.sp/.7):1,sc=e.sp>0?.25+.9*k-.15*k*k:1,sq=1+e.fl*1.8,jt=e.tel?Math.sin(T*60)*1.2:0;
  x.save();x.translate(e.x+jt,e.y-z);x.scale(sc*sq,sc/sq);x.globalAlpha=e.sp>0?.35+.65*k:1;x.fillStyle='#fff';x.font=Math.round(e.r*2.2)+'px serif';x.fillText(e.e,0,1);
  if(e.fl>0){x.globalAlpha=.55;dCi(x,0,0,e.r)}x.restore();
  if(e.sp>0)return;if(e.slow>0){x.strokeStyle='#9fe3ff';x.lineWidth=2;x.beginPath();x.arc(e.x,e.y-z,e.r+2,0,7);x.stroke();x.font='10px serif';x.fillText('❄️',e.x+e.r,e.y-z-e.r)}
  if(e.burn>0){x.font='11px serif';x.fillText('🔥',e.x-e.r+2,e.y-z-e.r+Math.sin(T*20)*1.5)}
  if(e.el){x.font='13px serif';x.fillText('👑',e.x,e.y-z-e.r-9)}
  if(e.hp<e.max&&e.k!='boss'){const w=e.el?34:26,yy=e.y-z-e.r-(e.el?20:9);x.fillStyle='rgba(0,0,0,.6)';dunRR(x,e.x-w/2,yy,w,4.5,2);x.fill();x.fillStyle=e.el?'#ffc933':'#ff7a45';dunRR(x,e.x-w/2,yy,w*Math.max(0,e.hp/e.max),4.5,2);x.fill()}
}

function dunDraw(D){
  const x=D.cx;if(!x)return;if(D.bgN!==D.n||!D.bg){dunBg(D);D.bgN=D.n}
  const P=D.p,H=D.H,B=dBio(D),T=D.t;
  x.setTransform(D.s,0,0,D.s,0,0);x.save();if(D.shake>0)x.translate(dR(-1,1)*D.shake*10,dR(-1,1)*D.shake*10);
  x.fillStyle='#07050f';x.fillRect(-20,-20,DW+40,H+40);if(D.bg)x.drawImage(D.bg,0,0,DW,H);x.textAlign='center';x.textBaseline='middle';x.lineCap='round';x.lineJoin='round';
  /* porta, luce e torce */
  const o=D.door,dx=DW/2-DG;
  if(o>0){x.fillStyle=`rgba(255,214,120,${.5*o})`;dunRR(x,dx,6,DG*2,WT-5,5);x.fill();const g=x.createLinearGradient(0,WT,0,WT+110);g.addColorStop(0,`rgba(255,214,120,${.3*o})`);g.addColorStop(1,'rgba(255,214,120,0)');x.fillStyle=g;x.beginPath();x.moveTo(dx,WT);x.lineTo(dx+DG*2,WT);x.lineTo(dx+DG*2+34,WT+110);x.lineTo(dx-34,WT+110);x.fill()}
  if(o<1){x.strokeStyle='#8a8fa3';x.lineWidth=3;x.beginPath();for(let i=0;i<5;i++){const bx=dx+8+i*(DG*2-16)/4;x.moveTo(bx,7);x.lineTo(bx,7+(WT-8)*(1-o))}x.stroke()}
  else{x.fillStyle=`rgba(255,201,51,${.6+.4*Math.sin(T*6)})`;x.font='700 15px system-ui';x.fillText('▲',DW/2,WT+14+Math.sin(T*6)*2)}
  for(const tx of [DW/2-DG-36,DW/2+DG+36]){const f=1+.18*Math.sin(T*17+tx);x.fillStyle='rgba(255,160,40,.16)';dCi(x,tx,WT-19,16*f);x.fillStyle='#ff9f1c';dEl(x,tx,WT-20,4*f,7.5*f);x.fillStyle='#ffe08a';dEl(x,tx,WT-18.5,2,4)}
  /* segnali e ombre sul pavimento */
  for(const e of D.en){
    if(e.sp>0){const k=1-e.sp/.7;x.strokeStyle=`rgba(200,160,255,${.9-k*.5})`;x.lineWidth=2.5;x.beginPath();x.ellipse(e.x,e.y+e.r*.8,e.r*(1.7-k*.6),e.r*(.7-k*.25),0,0,7);x.stroke();continue}
    if(e.el){x.fillStyle=`rgba(255,201,51,${.22+.1*Math.sin(T*6)})`;dEl(x,e.x,e.y+e.r*.8,e.r*1.5,e.r*.6)}
    x.fillStyle='rgba(0,0,0,.36)';dEl(x,e.x,e.y+e.r*.85,e.r*(e.fly?.6:.85),e.r*(e.fly?.22:.32));
    if(e.tel==3){x.fillStyle=`rgba(255,70,50,${.2+.2*Math.abs(Math.sin(T*16))})`;dCi(x,e.x,e.y,62);x.strokeStyle='rgba(255,90,60,.9)';x.lineWidth=2;x.beginPath();x.arc(e.x,e.y,62,0,7);x.stroke()}
    else if(e.tel==2){const lk=e.t<=.32;x.strokeStyle=lk?'rgba(255,60,90,.95)':'rgba(255,60,90,.4)';x.lineWidth=lk?4:1.5;x.beginPath();x.moveTo(e.x,e.y);x.lineTo(e.x+e.cx*700,e.y+e.cy*700);x.stroke()}
    else if(e.tel&&(e.ai=='charge'||e.at=='charge')){x.strokeStyle='rgba(255,70,90,.3)';x.lineWidth=e.r*2;x.beginPath();x.moveTo(e.x,e.y);x.lineTo(e.x+e.cx*215,e.y+e.cy*215);x.stroke()}
    else if(e.tel){x.strokeStyle='rgba(255,80,110,.85)';x.lineWidth=2;x.beginPath();x.arc(e.x,e.y,e.r+6+3*Math.sin(T*30),0,7);x.stroke()}
  }
  for(const f of D.fx)if(f.k=='bo'){x.fillStyle=`rgba(0,0,0,${.35*f.t/.38})`;dEl(x,f.x,f.y+4,f.r*.8,f.r*.4)}
  x.fillStyle='rgba(0,0,0,.4)';if(D.fall<=0)dEl(x,P.x,P.y+12,12*(P.dash>0?.7:1),4.6*(P.dash>0?.7:1));for(const s of D.sh)dEl(x,s.x,s.y+9,s.r*.8,s.r*.3);for(const b of D.eb)dEl(x,b.x,b.y+9,5,2);for(const b of D.br)dEl(x,b.x+2,b.y+9,13,5);
  if(D.tg&&!D.tg.dead&&!DWP[P.w].melee){const e=D.tg;x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=1.5;x.beginPath();for(let i=0;i<4;i++){const a=T*2+i*1.571;x.moveTo(e.x+Math.cos(a)*(e.r+5),e.y+Math.sin(a)*(e.r+5));x.arc(e.x,e.y,e.r+5,a,a+.6)}x.stroke()}
  /* tutto ciò che ha un'altezza, dal fondo verso chi guarda */
  const L=[];
  for(const b of D.obs)L.push([b[1]+b[3],()=>{const hh=16;x.fillStyle='rgba(0,0,0,.3)';dunRR(x,b[0]+5,b[1]+b[3]-4,b[2],9,4);x.fill();x.fillStyle=dCol(B[2],-.45);dunRR(x,b[0],b[1]+b[3]-hh-4,b[2],hh+4,5);x.fill();
    x.fillStyle='rgba(0,0,0,.2)';for(let k=b[0]+10;k<b[0]+b[2]-4;k+=14)x.fillRect(k,b[1]+b[3]-hh+2,1.2,hh-4);x.fillStyle=B[2];dunRR(x,b[0],b[1]-hh,b[2],b[3],6);x.fill();x.fillStyle=dCol(B[2],.28);dunRR(x,b[0]+3,b[1]-hh+3,b[2]-6,5,3);x.fill();x.strokeStyle=dCol(B[2],-.3);x.lineWidth=1;dunRR(x,b[0]+.5,b[1]-hh+.5,b[2]-1,b[3]-1,6);x.stroke()}]);
  for(const b of D.br)L.push([b.y+9,()=>{x.fillStyle='#7a4f24';dunRR(x,b.x-10,b.y-15,20,25,4);x.fill();x.fillStyle='#4a2f14';x.fillRect(b.x-10,b.y-9,20,2.5);x.fillRect(b.x-10,b.y+2,20,2.5);x.fillStyle='#a9743a';dEl(x,b.x,b.y-15,10,4);x.font='11px serif';x.fillText('🔥',b.x,b.y-3);if(b.fuse>=0){x.fillStyle='rgba(255,255,255,.7)';dunRR(x,b.x-10,b.y-19,20,29,4);x.fill()}}]);
  for(const h of D.pk)L.push([h.y+4,()=>{const zz=4+Math.sin(T*5+h.x)*3;x.fillStyle='rgba(0,0,0,.3)';dEl(x,h.x,h.y+8,7,2.5);x.fillStyle='rgba(255,90,120,.25)';dCi(x,h.x,h.y-zz,12);x.font='17px serif';x.fillText('❤️',h.x,h.y-zz)}]);
  for(const e of D.en)L.push([e.y+e.r,()=>dunFoe(x,D,e)]);L.push([P.y+P.r,()=>dunHero(x,D)]);
  for(const s of D.sh)L.push([s.y+12,()=>{x.save();x.translate(s.x,s.y-8);
    if(s.w=='arco'){x.rotate(Math.atan2(s.vy,s.vx));x.strokeStyle='rgba(255,233,168,.35)';x.lineWidth=3;x.beginPath();x.moveTo(-30,0);x.lineTo(-10,0);x.stroke();dunShape.freccia(x)}
    else if(s.w=='bastone'){const g=x.createRadialGradient(0,0,1,0,0,s.r+7);g.addColorStop(0,'#fff');g.addColorStop(.4,'#c9b0ff');g.addColorStop(1,'rgba(179,136,255,0)');x.fillStyle=g;dCi(x,0,0,s.r+7);x.fillStyle='#fff';for(let i=0;i<2;i++)dCi(x,Math.cos(T*9+i*3.14)*(s.r+2),Math.sin(T*9+i*3.14)*(s.r+2),1.6)}
    else{x.rotate(s.a);x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=3;x.beginPath();x.arc(0,0,13,-1.2,.3);x.stroke();x.translate(-9,0);dunShape.ascia(x)}
    x.restore()}]);
  for(const b of D.eb)L.push([b.y+10,()=>{const g=x.createRadialGradient(b.x,b.y-7,1,b.x,b.y-7,b.r+5);g.addColorStop(0,'#fff');g.addColorStop(.45,'#ff5a7d');g.addColorStop(1,'rgba(255,60,100,0)');x.fillStyle=g;dCi(x,b.x,b.y-7,b.r+5)}]);
  for(let i=0;i<P.orb;i++){const a=T*3.2+i*6.283/P.orb,ox=P.x+Math.cos(a)*42,oy=P.y+Math.sin(a)*42;L.push([oy+8,()=>{x.fillStyle='rgba(0,0,0,.3)';dEl(x,ox,oy+9,6,2.2);x.fillStyle='rgba(79,195,247,.35)';dCi(x,ox,oy-6,11);x.fillStyle='#8fe0ff';dCi(x,ox,oy-6,7);x.fillStyle='#fff';dCi(x,ox-2,oy-8,2)}])}
  L.sort((a,b)=>a[0]-b[0]).forEach(o=>o[1]());
  /* effetti sopra a tutto */
  for(const f of D.fx){
    if(f.k=='sl'){const pr=1-f.t/.2,a0=f.a-f.d*f.h,a1=a0+2*f.d*f.h*Math.min(1,pr*1.15);x.fillStyle=`rgba(255,255,255,${.6*f.t/.2})`;x.beginPath();x.arc(P.x,P.y-2,f.r*.97,a0,a1,f.d<0);x.arc(P.x,P.y-2,f.r*.5,a1,a0,f.d>0);x.closePath();x.fill();x.strokeStyle=`rgba(200,225,255,${f.t/.2})`;x.lineWidth=2;x.beginPath();x.arc(P.x,P.y-2,f.r*.97,a0,a1,f.d<0);x.stroke()}
    else if(f.k=='sp'){x.strokeStyle=`rgba(255,255,255,${.7*f.t/.14})`;x.lineWidth=9;x.beginPath();x.arc(P.x,P.y-2,f.r*.8,T*26,T*26+4.6);x.stroke()}
    else if(f.k=='gh'){x.fillStyle=`rgba(190,170,255,${.45*f.t/.2})`;dEl(x,f.x,f.y-6,9,13)}
    else if(f.k=='p'){x.globalAlpha=Math.min(1,f.t/.25);x.fillStyle=f.c;dCi(x,f.x,f.y,(f.s||3)*.6);x.globalAlpha=1}
    else if(f.k=='c'){x.fillStyle='#ffc933';dCi(x,f.x,f.y,3.4);x.fillStyle='#fff3c4';dCi(x,f.x-1,f.y-1,1.3)}
    else if(f.k=='pf'||f.k=='rg'){const d=f.k=='pf'?.3:(f.T||(f.T=f.t)),pr=1-f.t/d;x.strokeStyle=f.c||'#c8a0ff';x.globalAlpha=1-pr;x.lineWidth=4*(1-pr)+1;x.beginPath();x.arc(f.x,f.y,(f.r||26)*(.3+.7*pr),0,7);x.stroke();x.globalAlpha=1}
    else if(f.k=='bo'){const pr=1-f.t/.38;x.fillStyle=`rgba(255,120,40,${.75*(1-pr)})`;dCi(x,f.x,f.y-6,f.r*(.35+.65*pr));x.fillStyle=`rgba(255,225,130,${.9*(1-pr)})`;dCi(x,f.x,f.y-6,f.r*(.2+.4*pr));x.strokeStyle=`rgba(255,255,255,${1-pr})`;x.lineWidth=3;x.beginPath();x.arc(f.x,f.y-6,f.r*pr,0,7);x.stroke()}
    else if(f.k=='nv'){const pr=1-f.t/.45;x.fillStyle=`rgba(140,210,255,${.3*(1-pr)})`;dCi(x,f.x,f.y,f.r*pr);x.strokeStyle=`rgba(220,245,255,${1-pr})`;x.lineWidth=5;x.beginPath();for(let i=0;i<12;i++){const a=i*.5236;x.moveTo(f.x+Math.cos(a)*f.r*pr*.7,f.y+Math.sin(a)*f.r*pr*.7);x.lineTo(f.x+Math.cos(a)*f.r*pr,f.y+Math.sin(a)*f.r*pr)}x.arc(f.x,f.y,f.r*pr,0,7);x.stroke()}
    else if(f.k=='z'){x.strokeStyle=`rgba(190,230,255,${f.t/.18})`;x.lineWidth=3;x.beginPath();x.moveTo(f.x,f.y-6);for(let i=1;i<5;i++)x.lineTo(f.x+(f.x2-f.x)*i/5+dR(-7,7),f.y-6+(f.y2-f.y)*i/5+dR(-7,7));x.lineTo(f.x2,f.y2-6);x.stroke()}
    else if(f.k=='bm'){const a=f.t/.2;x.strokeStyle=`rgba(255,60,90,${.6*a})`;x.lineWidth=14*a;x.beginPath();x.moveTo(f.x,f.y);x.lineTo(f.x+f.cx*700,f.y+f.cy*700);x.stroke();x.strokeStyle=`rgba(255,255,255,${a})`;x.lineWidth=4*a;x.stroke()}
  }
  for(const f of D.fx)if(f.k=='n'){const sc=(f.big?1.35:1)*(1+Math.max(0,f.t-.5)*3.5);x.globalAlpha=Math.min(1,f.t/.3);x.font=`800 ${Math.round(14*sc)}px system-ui`;x.lineWidth=3;x.strokeStyle='rgba(0,0,0,.75)';x.strokeText(f.txt,f.x,f.y-8);x.fillStyle=f.c;x.fillText(f.txt,f.x,f.y-8);x.globalAlpha=1}
  /* buio ai bordi: la luce segue l'eroe */
  const lg=x.createRadialGradient(P.x,P.y,110,P.x,P.y,360);lg.addColorStop(0,'rgba(4,2,12,0)');lg.addColorStop(1,'rgba(4,2,12,.48)');x.fillStyle=lg;x.fillRect(-20,-20,DW+40,H+40);
  x.restore();
  if(D.hurt>0){x.fillStyle=`rgba(255,30,60,${D.hurt})`;x.fillRect(0,0,DW,H)}
  /* barre e numeri */
  x.fillStyle='rgba(0,0,0,.6)';dunRR(x,14,H-27,136,15,7);x.fill();x.fillStyle='#fff';dunRR(x,14,H-27,136*Math.max(0,Math.min(1,P.hpv/P.max)),15,7);x.fill();x.fillStyle='#ff3d68';dunRR(x,14,H-27,136*Math.max(0,P.hp/P.max),15,7);x.fill();
  x.font='700 11px system-ui';x.fillStyle='#fff';x.fillText(Math.ceil(P.hp)+' / '+P.max+(P.shm?'  '+'🫧'.repeat(P.sh):''),82,H-19);
  x.fillStyle='rgba(0,0,0,.6)';dunRR(x,14,H-36,136,5,2.5);x.fill();x.fillStyle='#a48bff';dunRR(x,14,H-36,136*Math.min(1,P.xp/dunNeed(P.lv)),5,2.5);x.fill();
  x.textAlign='right';x.font='700 14px system-ui';x.fillStyle='#fff';x.fillText('Stanza '+D.n,DW-14,H-31);x.font='12px system-ui';x.fillStyle='#ffc933';x.fillText('Liv. '+P.lv+'  ·  🪙 '+Math.floor(D.coins),DW-14,H-16);x.textAlign='center';
  if(D.cmb>1){const sc=1+D.cp*1.6;x.font=`800 ${Math.round(17*sc)}px system-ui`;x.lineWidth=3;x.strokeStyle='rgba(0,0,0,.7)';x.strokeText('🔥 ×'+D.cmb,DW/2,H-24);x.fillStyle=D.cmb>=10?'#ff7a45':'#ffc933';x.fillText('🔥 ×'+D.cmb,DW/2,H-24)}
  const bs=D.en.find(e=>e.k=='boss');if(bs){x.fillStyle='rgba(0,0,0,.6)';dunRR(x,40,WT+8,DW-80,16,8);x.fill();x.fillStyle='#ff7a45';dunRR(x,40,WT+8,(DW-80)*Math.max(0,bs.hp/bs.max),16,8);x.fill();x.fillStyle='#fff';x.font='700 11px system-ui';x.fillText(bs.e+' '+bs.nm,DW/2,WT+16.5)}
  if(D.ban){const a=Math.min(1,D.ban.t*3);x.fillStyle=`rgba(8,5,20,${.72*a})`;x.fillRect(0,H*.3-22,DW,44);x.globalAlpha=a;x.fillStyle='#ffc933';x.font='800 19px system-ui';x.fillText(D.ban.txt,DW/2,H*.3);x.globalAlpha=1}
  if(D.joy){x.strokeStyle='rgba(255,255,255,.25)';x.lineWidth=2;x.beginPath();x.arc(D.joy.ox,D.joy.oy,38,0,7);x.stroke();x.fillStyle='rgba(255,255,255,.3)';dCi(x,D.joy.x,D.joy.y,17)}
  if(D.fade>0){x.fillStyle=`rgba(5,3,10,${D.fade})`;x.fillRect(0,0,DW,H)}
}
