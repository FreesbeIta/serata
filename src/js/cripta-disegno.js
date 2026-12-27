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
const dTorch=D=>D.doors.length>1?[24,DW/2,DW-24]:[DW/2-DG-36,DW/2+DG+36];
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
 lancia(x){x.strokeStyle='#7a5230';x.lineWidth=2.6;x.beginPath();x.moveTo(-14,0);x.lineTo(27,0);x.stroke();x.fillStyle='#dfe6f5';x.beginPath();x.moveTo(26,-4.5);x.lineTo(40,0);x.lineTo(26,4.5);x.closePath();x.fill();x.strokeStyle='#8a94ad';x.lineWidth=.8;x.stroke();x.fillStyle='#ff5a7d';dCi(x,23,2.6,2.2)},
 martello(x){x.strokeStyle='#7a5230';x.lineWidth=3.2;x.beginPath();x.moveTo(-6,0);x.lineTo(20,0);x.stroke();x.fillStyle='#8a8fa3';dunRR(x,15,-10,14,20,3);x.fill();x.fillStyle='#c5c9d6';dunRR(x,16.5,-8.5,4,17,2);x.fill();x.strokeStyle='#4a4e63';x.lineWidth=1;dunRR(x,15,-10,14,20,3);x.stroke()},
 falce(x){x.strokeStyle='#5a4030';x.lineWidth=2.8;x.beginPath();x.moveTo(-10,0);x.lineTo(23,0);x.stroke();x.fillStyle='#dfe6f5';x.beginPath();x.moveTo(23,1);x.quadraticCurveTo(33,-15,9,-21);x.quadraticCurveTo(23,-12,18,1);x.closePath();x.fill();x.strokeStyle='#b388ff';x.lineWidth=1.2;x.beginPath();x.moveTo(23,1);x.quadraticCurveTo(33,-15,9,-21);x.stroke()},
 balestra(x,pull){x.fillStyle='#7a5230';dunRR(x,-7,-2.2,26,4.4,2);x.fill();x.strokeStyle='#5d6b8a';x.lineWidth=3;x.beginPath();x.moveTo(14,-11);x.quadraticCurveTo(21,0,14,11);x.stroke();const sx=14-pull*8;x.strokeStyle='#eee';x.lineWidth=1;x.beginPath();x.moveTo(14,-11);x.lineTo(sx,0);x.lineTo(14,11);x.stroke();if(pull>.2){x.save();x.translate(sx+10,0);dunShape.dardo(x);x.restore()}},
 pugnale(x){x.fillStyle='#3a2a1a';x.fillRect(-4,-1.4,6,2.8);x.fillStyle='#ffc933';x.fillRect(1.5,-3.2,1.6,6.4);x.fillStyle='#e6eefc';x.beginPath();x.moveTo(3,-2.2);x.lineTo(14,0);x.lineTo(3,2.2);x.closePath();x.fill()},
 tomo(x,T,rc){x.fillStyle=`rgba(230,120,210,${.25+rc*.4})`;dCi(x,0,0,12+rc*5);x.fillStyle='#8a2f78';dunRR(x,-9,-7,18,13,2);x.fill();x.fillStyle='#fff6e6';x.fillRect(-7.5,-5.5,7,10);x.fillRect(.5,-5.5,7,10);x.fillStyle='#b0489a';x.fillRect(-.6,-7,1.2,13);x.fillStyle='#b0489a';for(let i=0;i<3;i++){x.fillRect(-6.5,-4+i*3,5,.9);x.fillRect(1.5,-4+i*3,5,.9)}},
 bomba(x,T){x.fillStyle='#262a35';dCi(x,0,0,7.5);x.fillStyle='rgba(255,255,255,.3)';dCi(x,-2.5,-2.5,2.2);x.strokeStyle='#b08a50';x.lineWidth=1.6;x.beginPath();x.moveTo(3,-6);x.quadraticCurveTo(7,-11,9,-8);x.stroke();x.fillStyle='#ffd24a';dCi(x,9,-8,1.6+Math.abs(Math.sin(T*25))*1.6)},
 dardo(x){x.strokeStyle='#cfd6e6';x.lineWidth=3.2;x.beginPath();x.moveTo(-10,0);x.lineTo(6,0);x.stroke();x.fillStyle='#fff';x.beginPath();x.moveTo(13,0);x.lineTo(5,-4.2);x.lineTo(5,4.2);x.fill()},
 scheggia(x){x.fillStyle='rgba(140,220,255,.35)';dEl(x,0,0,13,6);x.fillStyle='#c9efff';x.beginPath();x.moveTo(-9,0);x.lineTo(0,-4);x.lineTo(11,0);x.lineTo(0,4);x.closePath();x.fill();x.strokeStyle='#fff';x.lineWidth=1;x.stroke()},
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
  for(const d of D.doors){x.fillStyle=dCol(B[1],.38);dunRR(x,d.x-DG-6,1,DG*2+12,WT,7);x.fill();x.fillStyle='#05030a';dunRR(x,d.x-DG,6,DG*2,WT-5,5);x.fill()}
  for(const tx of dTorch(D)){x.fillStyle='#3a2a1a';x.fillRect(tx-2,WT-14,4,10);x.fillStyle='#8a8fa3';x.fillRect(tx-4,WT-15,8,2.5)}
  D.bg=c;
}

function dunHero(x,D){
  const P=D.p,W=DWP[P.w],T=D.t,dash=P.dash>0,z=dash?Math.sin((1-P.dash/.17)*Math.PI)*16:0,fall=D.fall>0?D.fall/.55:1,mov=Math.hypot(D.jx,D.jy)>.2&&!D.pause&&D.fall<=0,bob=mov?Math.abs(Math.sin(P.wk))*2.2:Math.sin(T*3)*.6,st=mov?Math.sin(P.wk):0;
  if(P.evo){x.fillStyle=W.col;for(let i=0;i<3;i++){const an=T*2.2+i*2.094;x.globalAlpha=.55+.3*Math.sin(T*5+i);dCi(x,P.x+Math.cos(an)*19,P.y+9+Math.sin(an)*7-(1+Math.sin(T*3+i))*3,1.9)}x.globalAlpha=1}
  if(P.ult>=1){x.strokeStyle=W.col;x.globalAlpha=.5+.3*Math.sin(T*8);x.lineWidth=2;x.beginPath();x.ellipse(P.x,P.y+11,17,7,0,0,7);x.stroke();x.globalAlpha=1}
  x.save();x.translate(P.x,P.y-z-bob-3);x.scale(1.28,1.28);if(fall<1){x.scale(fall,fall);x.rotate((1-fall)*5);x.globalAlpha=fall}else if(P.inv>0&&!dash&&Math.floor(T*18)%2==0)x.globalAlpha=.45;
  const sw=Math.sin(T*6)*(mov?1.8:.5);x.fillStyle=dCol(W.col,-.4);x.beginPath();x.moveTo(-7,-2);x.lineTo(7,-2);x.lineTo(6-P.fx*12+sw,13-P.fy*6);x.lineTo(-6-P.fx*12+sw,13-P.fy*6);x.closePath();x.fill();
  x.fillStyle='#2a2140';dEl(x,-4+P.fx*st*3,11+bob+P.fy*st*2,3.4,2.4);dEl(x,4-P.fx*st*3,11+bob-P.fy*st*2,3.4,2.4);
  x.fillStyle=W.col;dunRR(x,-8,-3,16,14,6);x.fill();x.fillStyle=dCol(W.col,.3);dunRR(x,-6,-2,5,8,3);x.fill();x.fillStyle='#2a2140';x.fillRect(-8,5.5,16,2.4);x.fillStyle='#ffc933';x.fillRect(-1.6,5,3.2,3.4);
  x.fillStyle='#f2c9a0';dCi(x,0,-9,7.6);x.fillStyle='#5a3420';if(P.fy<-.55)dCi(x,0,-9.6,7.7);else{x.beginPath();x.arc(0,-10.4,7.9,Math.PI*1.02,Math.PI*1.98);x.fill();x.fillStyle='#1b1430';dCi(x,-2.7+P.fx*2.2,-8.2+P.fy*1.6,1.35);dCi(x,2.7+P.fx*2.2,-8.2+P.fy*1.6,1.35)}
  const hx=Math.cos(P.aa)*9,hy=2+Math.sin(P.aa)*6;x.save();x.translate(hx,hy);
  const sl=D.fx.find(f=>f.k=='sl'),th=D.fx.find(f=>f.k=='th'),sm=D.fx.find(f=>f.k=='sm'),pull=mov&&W.still?0:Math.max(0,Math.min(1,1-P.acd/(W.cd/P.as))),swp=sl?sl.a-sl.d*sl.h+2*sl.d*sl.h*Math.min(1,(1-sl.t/.2)*1.15):0;
  switch(P.w){
   case 'spada':x.rotate(D.ul?P.aa:sl?swp:P.aa-.95+Math.sin(T*3)*.06);dunShape.spada(x);break;
   case 'falce':x.rotate(D.ul?P.aa:sl?swp:P.aa-1.15+Math.sin(T*2.5)*.06);dunShape.falce(x);break;
   case 'frusta':{const a=sl?swp:P.aa+.5,len=sl?sl.r/1.28*.92:13,la=sl?a-sl.d*.55:a+1.4;x.strokeStyle='#5a3a1a';x.lineWidth=3.4;x.beginPath();x.moveTo(-3*Math.cos(a),-3*Math.sin(a));x.lineTo(5*Math.cos(a),5*Math.sin(a));x.stroke();
     x.strokeStyle='#c9963a';x.lineWidth=sl?2.4:2;x.beginPath();x.moveTo(5*Math.cos(a),5*Math.sin(a));x.quadraticCurveTo(Math.cos(la)*len*.6,Math.sin(la)*len*.6,Math.cos(a)*len,Math.sin(a)*len);x.stroke();if(sl){x.fillStyle='#fff';dCi(x,Math.cos(a)*len,Math.sin(a)*len,2.6)}break}
   case 'lancia':x.rotate(P.aa);x.translate(th?Math.sin((1-th.t/.16)*Math.PI)*24-4:-7,0);dunShape.lancia(x);break;
   case 'martello':x.rotate(D.ul?P.aa:sm?P.aa-1.9+2.2*Math.min(1,(1-sm.t/.24)*1.7):P.aa-1.35+Math.sin(T*2.5)*.05);dunShape.martello(x);break;
   case 'arco':x.rotate(P.aa);dunShape.arco(x,pull,P.rc);break;
   case 'balestra':x.rotate(P.aa);x.translate(-P.rc*3,0);dunShape.balestra(x,pull);break;
   case 'pugnali':x.rotate(P.aa);x.save();x.translate(P.rc*6,-4);dunShape.pugnale(x);x.restore();x.translate(-2,5);x.rotate(.25);dunShape.pugnale(x);break;
   case 'bastone':x.rotate(P.aa-.35+Math.sin(T*2)*.05);dunShape.bastone(x,T,P.rc);break;
   case 'tomo':x.translate(Math.cos(P.aa)*4,Math.sin(P.aa)*4-3+Math.sin(T*3)*1.5);dunShape.tomo(x,T,P.rc);break;
   case 'ascia':if(!D.sh.some(s=>s.w=='ascia')){x.rotate(P.aa-.9+Math.sin(T*4)*.07);dunShape.ascia(x)}break;
   default:x.translate(2,-2);x.scale(.8,.8);dunShape.bomba(x,T)}
  x.restore();x.fillStyle='#f2c9a0';dCi(x,hx,hy,2.6);x.restore();
  if(P.sh>0){x.fillStyle='rgba(143,224,255,.1)';dCi(x,P.x,P.y-z-5,24);x.strokeStyle=`rgba(143,224,255,${.5+.2*Math.sin(T*5)})`;x.lineWidth=2;x.beginPath();x.arc(P.x,P.y-z-5,24,0,7);x.stroke()}
}
function dunFoe(x,D,e){
  const T=D.t,z=e.sp>0?0:e.fly?9+Math.sin(T*4+e.ph)*3:Math.abs(Math.sin(T*7+e.ph))*(e.spd?3.5:1.2),k=e.sp>0?Math.max(0,1-e.sp/.7):1,sc=e.sp>0?.25+.9*k-.15*k*k:1,sq=1+e.fl*1.8,jt=e.tel?Math.sin(T*60)*1.2:0;
  x.save();x.translate(e.x+jt,e.y-z);x.scale(sc*sq,sc/sq);x.globalAlpha=e.sp>0?.35+.65*k:1;x.fillStyle='#fff';x.font=Math.round(e.r*2.2)+'px serif';x.fillText(e.e,0,1);
  if(e.fl>0){x.globalAlpha=.55;dCi(x,0,0,e.r)}x.restore();
  if(e.sp>0)return;if(e.frz>0){x.fillStyle='rgba(170,228,255,.5)';dunRR(x,e.x-e.r-3,e.y-z-e.r-3,e.r*2+6,e.r*2+6,6);x.fill();x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=1.5;x.stroke();x.beginPath();x.moveTo(e.x-e.r,e.y-z-e.r+3);x.lineTo(e.x-e.r+7,e.y-z-e.r-2);x.stroke()}
  if(e.pt>0){x.fillStyle='#8be04e';for(let i=0;i<e.poi;i++)dCi(x,e.x-8+i*4,e.y-z+e.r+5,1.7)}if(e.slow>0){x.strokeStyle='#9fe3ff';x.lineWidth=2;x.beginPath();x.arc(e.x,e.y-z,e.r+2,0,7);x.stroke();x.font='10px serif';x.fillText('❄️',e.x+e.r,e.y-z-e.r)}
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
  const o=D.door;
  for(const d of D.doors){const dx=d.x-DG;
    if(o>0){x.fillStyle=`rgba(255,214,120,${.5*o})`;dunRR(x,dx,6,DG*2,WT-5,5);x.fill();const g=x.createLinearGradient(0,WT,0,WT+100);g.addColorStop(0,`rgba(255,214,120,${.28*o})`);g.addColorStop(1,'rgba(255,214,120,0)');x.fillStyle=g;x.beginPath();x.moveTo(dx,WT);x.lineTo(dx+DG*2,WT);x.lineTo(dx+DG*2+26,WT+100);x.lineTo(dx-26,WT+100);x.fill()}
    x.globalAlpha=.45+.55*o;x.font='19px serif';x.fillText(DDOOR[d.k][0],d.x,WT/2+3);x.globalAlpha=1;
    if(o<1){x.strokeStyle='#8a8fa3';x.lineWidth=3;x.beginPath();for(let i=0;i<5;i++){const bx=dx+8+i*(DG*2-16)/4;x.moveTo(bx,7);x.lineTo(bx,7+(WT-8)*(1-o))}x.stroke()}
    else{x.fillStyle=`rgba(255,201,51,${.6+.4*Math.sin(T*6)})`;x.font='700 12px system-ui';x.fillText('▲ '+DDOOR[d.k][1],d.x,WT+13+Math.sin(T*6)*2)}}
  for(const tx of dTorch(D)){const f=1+.18*Math.sin(T*17+tx);x.fillStyle='rgba(255,160,40,.16)';dCi(x,tx,WT-19,16*f);x.fillStyle='#ff9f1c';dEl(x,tx,WT-20,4*f,7.5*f);x.fillStyle='#ffe08a';dEl(x,tx,WT-18.5,2,4)}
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
  for(const z of D.zn){const a=Math.min(1,z.t*2)*Math.min(1,(z.T-z.t)*5+.3),c=z.k=='veleno'?['120,220,70','140,240,90']:z.k=='greco'?['200,190,50','255,140,40']:['255,120,40','255,200,80'],g=x.createRadialGradient(z.x,z.y,2,z.x,z.y,z.r);
    g.addColorStop(0,`rgba(${c[0]},${.42*a})`);g.addColorStop(.75,`rgba(${c[0]},${.26*a})`);g.addColorStop(1,`rgba(${c[0]},0)`);x.fillStyle=g;dEl(x,z.x,z.y,z.r,z.r*.82);x.strokeStyle=`rgba(${c[1]},${.5*a})`;x.lineWidth=1.5;x.beginPath();x.ellipse(z.x,z.y,z.r*.92,z.r*.75,0,0,7);x.stroke();
    for(let i=0;i<7;i++){const an=i*.9+z.x,d=(.25+.6*((i*37)%10)/10)*z.r,px=z.x+Math.cos(an)*d,py=z.y+Math.sin(an)*d*.8,k=(T*1.4+i*.37)%1;x.fillStyle=`rgba(${c[1]},${a*(1-k)})`;if(z.k=='veleno')dCi(x,px,py-k*14,2+k*3);else dEl(x,px,py-k*12,3*(1-k)+1,7*(1-k)+2)}}
  for(const l of D.lob){const pr=1-l.t/l.T;x.strokeStyle=`rgba(255,120,60,${.4+.5*pr})`;x.lineWidth=2;x.beginPath();x.ellipse(l.tx,l.ty,l.r*(.4+.6*pr),l.r*.8*(.4+.6*pr),0,0,7);x.stroke();x.fillStyle=`rgba(255,120,60,${.12*pr})`;dEl(x,l.tx,l.ty,l.r,l.r*.8)}
  for(const f of D.fx)if(f.k=='bo'){x.fillStyle=`rgba(0,0,0,${.35*f.t/.38})`;dEl(x,f.x,f.y+4,f.r*.8,f.r*.4)}
  x.fillStyle='rgba(0,0,0,.4)';if(D.fall<=0)dEl(x,P.x,P.y+12,12*(P.dash>0?.7:1),4.6*(P.dash>0?.7:1));for(const s of D.sh)dEl(x,s.x,s.y+9,s.r*.8,s.r*.3);for(const b of D.eb)dEl(x,b.x,b.y+9,5,2);for(const b of D.br)dEl(x,b.x+2,b.y+9,13,5);
  if(D.tg&&!D.tg.dead&&!DWP[P.w].melee){const e=D.tg;x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=1.5;x.beginPath();for(let i=0;i<4;i++){const a=T*2+i*1.571;x.moveTo(e.x+Math.cos(a)*(e.r+5),e.y+Math.sin(a)*(e.r+5));x.arc(e.x,e.y,e.r+5,a,a+.6)}x.stroke()}
  /* tutto ciò che ha un'altezza, dal fondo verso chi guarda */
  const L=[];
  for(const b of D.obs)L.push([b[1]+b[3],()=>{const hh=16;x.fillStyle='rgba(0,0,0,.3)';dunRR(x,b[0]+5,b[1]+b[3]-4,b[2],9,4);x.fill();x.fillStyle=dCol(B[2],-.45);dunRR(x,b[0],b[1]+b[3]-hh-4,b[2],hh+4,5);x.fill();
    x.fillStyle='rgba(0,0,0,.2)';for(let k=b[0]+10;k<b[0]+b[2]-4;k+=14)x.fillRect(k,b[1]+b[3]-hh+2,1.2,hh-4);x.fillStyle=B[2];dunRR(x,b[0],b[1]-hh,b[2],b[3],6);x.fill();x.fillStyle=dCol(B[2],.28);dunRR(x,b[0]+3,b[1]-hh+3,b[2]-6,5,3);x.fill();x.strokeStyle=dCol(B[2],-.3);x.lineWidth=1;dunRR(x,b[0]+.5,b[1]-hh+.5,b[2]-1,b[3]-1,6);x.stroke()}]);
  for(const b of D.br)L.push([b.y+9,()=>{x.fillStyle='#7a4f24';dunRR(x,b.x-10,b.y-15,20,25,4);x.fill();x.fillStyle='#4a2f14';x.fillRect(b.x-10,b.y-9,20,2.5);x.fillRect(b.x-10,b.y+2,20,2.5);x.fillStyle='#a9743a';dEl(x,b.x,b.y-15,10,4);x.font='11px serif';x.fillText('🔥',b.x,b.y-3);if(b.fuse>=0){x.fillStyle='rgba(255,255,255,.7)';dunRR(x,b.x-10,b.y-19,20,29,4);x.fill()}}]);
  for(const it of D.it)L.push([it.y+10,()=>{const u=it.used;x.fillStyle='rgba(0,0,0,.35)';dEl(x,it.x,it.y+12,22,7);
    if(it.k=='chest'){x.fillStyle='#7a4f24';dunRR(x,it.x-17,it.y-8,34,20,3);x.fill();x.fillStyle='#ffc933';x.fillRect(it.x-17,it.y-1,34,3);x.fillRect(it.x-3,it.y-4,6,9);
      x.save();x.translate(it.x,it.y-8);if(u){x.rotate(-.5);x.translate(-6,-4)}x.fillStyle='#9a6a35';dunRR(x,-18,-11,36,12,5);x.fill();x.fillStyle='#ffc933';x.fillRect(-18,-3,36,2.5);x.restore();if(!u){x.fillStyle=`rgba(255,201,51,${.25+.15*Math.sin(T*5)})`;dCi(x,it.x,it.y-6,28)}}
    else if(it.k=='font'){x.fillStyle='#6f7388';dEl(x,it.x,it.y+2,24,11);x.fillStyle='#4a4e63';dEl(x,it.x,it.y+5,24,9);x.fillStyle=u?'#3a4a5a':'#4fc3f7';dEl(x,it.x,it.y,19,7.5);
      if(!u){x.fillStyle='rgba(255,255,255,.8)';for(let i=0;i<3;i++){const a=T*2+i*2.1;dCi(x,it.x+Math.cos(a)*10,it.y+Math.sin(a)*3,1.6)}x.fillStyle='#8fe0ff';dEl(x,it.x,it.y-10-Math.abs(Math.sin(T*4))*4,3,6);x.fillStyle=`rgba(79,240,168,${.18+.1*Math.sin(T*4)})`;dCi(x,it.x,it.y-4,30)}}
    else{x.fillStyle='#55597a';dunRR(x,it.x-15,it.y-4,30,16,3);x.fill();x.fillStyle='#7a7fa3';dunRR(x,it.x-17,it.y-9,34,8,3);x.fill();
      if(!u){x.font='22px serif';x.fillText(it.e,it.x,it.y-24+Math.sin(T*3+it.x)*3);x.font='700 11px system-ui';x.fillStyle='#fff';x.fillText(it.t,it.x,it.y+22);x.fillStyle=D.coins>=it.c?'#ffc933':'#ff8fa6';x.fillText('🪙 '+it.c,it.x,it.y+36)}}}]);
  for(const h of D.pk)L.push([h.y+4,()=>{const zz=4+Math.sin(T*5+h.x)*3;x.fillStyle='rgba(0,0,0,.3)';dEl(x,h.x,h.y+8,7,2.5);x.fillStyle='rgba(255,90,120,.25)';dCi(x,h.x,h.y-zz,12);x.font='17px serif';x.fillText('❤️',h.x,h.y-zz)}]);
  for(const e of D.en)L.push([e.y+e.r,()=>dunFoe(x,D,e)]);L.push([P.y+P.r,()=>dunHero(x,D)]);
  for(const s of D.sh)L.push([s.y+12,()=>{x.save();x.translate(s.x,s.y-8);
    const dir=Math.atan2(s.vy,s.vx);
    if(s.w=='arco'){x.rotate(dir);x.strokeStyle='rgba(255,233,168,.35)';x.lineWidth=3;x.beginPath();x.moveTo(-30,0);x.lineTo(-10,0);x.stroke();dunShape.freccia(x)}
    else if(s.w=='balestra'){x.rotate(dir);x.strokeStyle='rgba(200,215,240,.4)';x.lineWidth=5;x.beginPath();x.moveTo(-40,0);x.lineTo(-10,0);x.stroke();dunShape.dardo(x)}
    else if(s.w=='pugnali'){x.rotate(dir+T*22);x.translate(-5,0);dunShape.pugnale(x)}
    else if(s.w=='scheggia'){x.rotate(dir);dunShape.scheggia(x)}
    else if(s.w=='bastone'||s.w=='tomo'){const c=s.w=='tomo'?['#ffd0f4','rgba(230,110,210,0)','#f09be0']:['#c9b0ff','rgba(179,136,255,0)','#c9b0ff'],g=x.createRadialGradient(0,0,1,0,0,s.r+7);g.addColorStop(0,'#fff');g.addColorStop(.4,c[0]);g.addColorStop(1,c[1]);x.fillStyle=g;dCi(x,0,0,s.r+7);
      if(s.w=='tomo'){x.rotate(dir);x.strokeStyle=c[2];x.globalAlpha=.5;x.lineWidth=4;x.beginPath();x.moveTo(-18,0);x.lineTo(-5,0);x.stroke();x.globalAlpha=1}else{x.fillStyle='#fff';for(let i=0;i<2;i++)dCi(x,Math.cos(T*9+i*3.14)*(s.r+2),Math.sin(T*9+i*3.14)*(s.r+2),1.6)}}
    else{x.rotate(s.a);x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=3;x.beginPath();x.arc(0,0,13,-1.2,.3);x.stroke();x.translate(-9,0);dunShape.ascia(x)}
    x.restore()}]);
  for(const l of D.lob){const pr=1-l.t/l.T,lx=l.x+(l.tx-l.x)*pr,ly=l.y+(l.ty-l.y)*pr-(l.k=='met'?0:Math.sin(pr*Math.PI)*48);L.push([l.ty+14,()=>{
    if(l.k=='met'){x.strokeStyle='rgba(255,150,60,.5)';x.lineWidth=12;x.beginPath();x.moveTo(lx,ly-46);x.lineTo(lx,ly);x.stroke();const g=x.createRadialGradient(lx,ly,2,lx,ly,20);g.addColorStop(0,'#fff');g.addColorStop(.4,'#ffb02e');g.addColorStop(1,'rgba(255,90,30,0)');x.fillStyle=g;dCi(x,lx,ly,20);x.fillStyle='#5a2a1a';dCi(x,lx,ly,8)}
    else{x.save();x.translate(lx,ly-6);x.rotate(pr*9);dunShape.bomba(x,T);x.restore()}}])}
  for(const b of D.eb)L.push([b.y+10,()=>{const g=x.createRadialGradient(b.x,b.y-7,1,b.x,b.y-7,b.r+5);g.addColorStop(0,'#fff');g.addColorStop(.45,'#ff5a7d');g.addColorStop(1,'rgba(255,60,100,0)');x.fillStyle=g;dCi(x,b.x,b.y-7,b.r+5)}]);
  for(let i=0;i<P.orb;i++){const a=T*3.2+i*6.283/P.orb,ox=P.x+Math.cos(a)*42,oy=P.y+Math.sin(a)*42;L.push([oy+8,()=>{x.fillStyle='rgba(0,0,0,.3)';dEl(x,ox,oy+9,6,2.2);x.fillStyle='rgba(79,195,247,.35)';dCi(x,ox,oy-6,11);x.fillStyle='#8fe0ff';dCi(x,ox,oy-6,7);x.fillStyle='#fff';dCi(x,ox-2,oy-8,2)}])}
  L.sort((a,b)=>a[0]-b[0]).forEach(o=>o[1]());
  /* effetti sopra a tutto */
  for(const f of D.fx){
    if(f.k=='sl'){const pr=1-f.t/.2,a0=f.a-f.d*f.h,a1=a0+2*f.d*f.h*Math.min(1,pr*1.15);x.fillStyle=`rgba(255,255,255,${.6*f.t/.2})`;x.beginPath();x.arc(P.x,P.y-2,f.r*.97,a0,a1,f.d<0);x.arc(P.x,P.y-2,f.r*.5,a1,a0,f.d>0);x.closePath();x.fill();x.strokeStyle=`rgba(200,225,255,${f.t/.2})`;x.lineWidth=2;x.beginPath();x.arc(P.x,P.y-2,f.r*.97,a0,a1,f.d<0);x.stroke()}
    else if(f.k=='th'){const a=f.t/.16,cx=Math.cos(f.a),cy=Math.sin(f.a);x.strokeStyle=`rgba(255,255,255,${.75*a})`;x.lineWidth=6*a+1;x.beginPath();x.moveTo(P.x+cx*20,P.y-4+cy*20);x.lineTo(P.x+cx*f.r,P.y-4+cy*f.r);x.stroke();x.strokeStyle=`rgba(150,210,255,${.5*a})`;x.lineWidth=14*a;x.stroke()}
    else if(f.k=='lt'){const a=f.t/.22;x.strokeStyle=`rgba(255,240,140,${a})`;x.lineWidth=5;x.beginPath();x.moveTo(f.x+dR(-20,20),f.y-250);for(let i=1;i<6;i++)x.lineTo(f.x+dR(-16,16)*(1-i/6),f.y-250+i*42);x.lineTo(f.x,f.y);x.stroke();x.strokeStyle=`rgba(255,255,255,${a})`;x.lineWidth=2;x.stroke();x.fillStyle=`rgba(255,240,140,${.5*a})`;dEl(x,f.x,f.y+4,26,10)}
    else if(f.k=='sp'){x.strokeStyle=`rgba(255,255,255,${.7*f.t/.14})`;x.lineWidth=9;x.beginPath();x.arc(P.x,P.y-2,f.r*.8,T*26,T*26+4.6);x.stroke()}
    else if(f.k=='gh'){x.fillStyle=`rgba(190,170,255,${.45*f.t/.2})`;dEl(x,f.x,f.y-6,9,13)}
    else if(f.k=='p'){x.globalAlpha=Math.min(1,f.t/.25);x.fillStyle=f.c;dCi(x,f.x,f.y,(f.s||3)*.6);x.globalAlpha=1}
    else if(f.k=='c'){x.fillStyle='#ffc933';dCi(x,f.x,f.y,3.4);x.fillStyle='#fff3c4';dCi(x,f.x-1,f.y-1,1.3)}
    else if(f.k=='pf'||f.k=='rg'){const d=f.k=='pf'?.3:(f.T||(f.T=f.t)),pr=1-f.t/d;x.strokeStyle=f.c||'#c8a0ff';x.globalAlpha=1-pr;x.lineWidth=4*(1-pr)+1;x.beginPath();x.arc(f.x,f.y,(f.r||26)*(.3+.7*pr),0,7);x.stroke();x.globalAlpha=1}
    else if(f.k=='bo'){const pr=1-f.t/.38,v=f.c=='vap';x.fillStyle=`rgba(${v?'200,230,255':'255,120,40'},${.75*(1-pr)})`;dCi(x,f.x,f.y-6,f.r*(.35+.65*pr));x.fillStyle=`rgba(${v?'255,255,255':'255,225,130'},${.9*(1-pr)})`;dCi(x,f.x,f.y-6,f.r*(.2+.4*pr));x.strokeStyle=`rgba(255,255,255,${1-pr})`;x.lineWidth=3;x.beginPath();x.arc(f.x,f.y-6,f.r*pr,0,7);x.stroke()}
    else if(f.k=='nv'){const pr=Math.min(1,1-f.t/(f.T||(f.T=f.t)));x.globalAlpha=.3*(1-pr);x.fillStyle=f.c||'#8cd2ff';dCi(x,f.x,f.y,f.r*pr);x.globalAlpha=1-pr;x.strokeStyle=f.c||'#dcf5ff';x.lineWidth=5;x.beginPath();for(let i=0;i<12;i++){const a=i*.5236;x.moveTo(f.x+Math.cos(a)*f.r*pr*.7,f.y+Math.sin(a)*f.r*pr*.7);x.lineTo(f.x+Math.cos(a)*f.r*pr,f.y+Math.sin(a)*f.r*pr)}x.arc(f.x,f.y,f.r*pr,0,7);x.stroke();x.globalAlpha=1}
    else if(f.k=='z'){x.globalAlpha=Math.min(1,f.t/.18);x.strokeStyle=f.c||'#bee6ff';x.lineWidth=3;x.beginPath();x.moveTo(f.x,f.y-6);for(let i=1;i<5;i++)x.lineTo(f.x+(f.x2-f.x)*i/5+dR(-7,7),f.y-6+(f.y2-f.y)*i/5+dR(-7,7));x.lineTo(f.x2,f.y2-6);x.stroke();x.globalAlpha=1}
    else if(f.k=='bm'){const a=Math.min(1,f.t/.2);x.globalAlpha=.6*a;x.strokeStyle=f.c||'#ff3c5a';x.lineWidth=(f.c?26:14)*a;x.beginPath();x.moveTo(f.x,f.y);x.lineTo(f.x+f.cx*700,f.y+f.cy*700);x.stroke();x.globalAlpha=a;x.strokeStyle='#fff';x.lineWidth=(f.c?8:4)*a;x.stroke();x.globalAlpha=1}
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
  x.textAlign='right';x.font='700 14px system-ui';x.fillStyle='#fff';x.fillText('Stanza '+D.n,DW-14,H-31);x.font='12px system-ui';x.fillStyle='#ffc933';x.fillText('Liv. '+P.lv+' · 🪙 '+Math.floor(D.coins)+' · 💀 '+(D.n%5==0?'ora':'tra '+(5-D.n%5)),DW-14,H-16);x.textAlign='center';
  if(D.cmb>1){const sc=1+D.cp*1.6;x.font=`800 ${Math.round(17*sc)}px system-ui`;x.lineWidth=3;x.strokeStyle='rgba(0,0,0,.7)';x.strokeText('🔥 ×'+D.cmb,DW/2,H-24);x.fillStyle=D.cmb>=10?'#ff7a45':'#ffc933';x.fillText('🔥 ×'+D.cmb,DW/2,H-24)}
  const bs=D.en.find(e=>e.k=='boss');if(bs){x.fillStyle='rgba(0,0,0,.6)';dunRR(x,40,WT+8,DW-80,16,8);x.fill();x.fillStyle='#ff7a45';dunRR(x,40,WT+8,(DW-80)*Math.max(0,bs.hp/bs.max),16,8);x.fill();x.fillStyle='#fff';x.font='700 11px system-ui';x.fillText(bs.e+' '+bs.nm,DW/2,WT+16.5)}
  if(D.ban){const a=Math.min(1,D.ban.t*3);x.fillStyle=`rgba(8,5,20,${.72*a})`;x.fillRect(0,H*.3-22,DW,44);x.globalAlpha=a;x.fillStyle='#ffc933';x.font='800 19px system-ui';x.fillText(D.ban.txt,DW/2,H*.3);x.globalAlpha=1}
  if(D.joy){x.strokeStyle='rgba(255,255,255,.25)';x.lineWidth=2;x.beginPath();x.arc(D.joy.ox,D.joy.oy,38,0,7);x.stroke();x.fillStyle='rgba(255,255,255,.3)';dCi(x,D.joy.x,D.joy.y,17)}
  if(D.fade>0){x.fillStyle=`rgba(5,3,10,${D.fade})`;x.fillRect(0,0,DW,H)}
}
