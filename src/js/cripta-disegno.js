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
const dTorch=D=>{if(D.dark>.5||D.inc&&!D.inc.end)return [];const L=[24,DW-24];for(let a=104;a<DW-70;a+=84)L.push(a);for(const d of D.doors)L.push(d.x-DG-22,d.x+DG+22);const o=[];for(const a of L)if(a>16&&a<DW-16&&D.doors.every(d=>Math.abs(d.x-a)>DG+16)&&!o.some(b=>Math.abs(b-a)<62)&&!D.obs.some(m=>m[4]&&m[1]<=WT+2&&a>m[0]-8&&a<m[0]+m[2]+8))o.push(a);return o};
const dBio=D=>DBIO[Math.floor((D.n-1)/5)%DBIO.length];

/* Le armi, disegnate con l'impugnatura nell'origine e la punta verso destra */
let dT0=null;const dTn=c=>dT0||c; // tinta scelta per l'arma in mano
const DLK={sk:['#f2c9a0','#ffe0c4','#d9a273','#a8703f','#7a4a2a','#8fd08a','#a9b8e8'],hc:['#5a3420','#1d1626','#d9a441','#b5482a','#e8e4f0','#ff6fae','#4fc3f7','#6fdc6a'],ou:[null,'#7c5cff','#e0445f','#2f9d6c','#2f7fd0','#e09a2a','#3a3550','#e8e4f0','#d85fb8','#1fa8a0'],hr:['Corti','Lunghi','Cresta','Rasato','Ricci','Cappuccio'],ac:['Niente','Barba','Baffi','Benda','Occhiali','Maschera','Corna','Aureola'],bl:[null,'#ffd24a','#ff6a6a','#7fd8ff','#8be04e','#c08aff','#3b3450','#ff8fd0']};
const dunShape={
 spada(x){const L=27;x.fillStyle='#6b4a2b';x.fillRect(-5,-1.6,7,3.2);x.fillStyle='#ffc933';x.fillRect(1.5,-5,2.6,10);
   x.beginPath();x.moveTo(4,-2.6);x.lineTo(L-5,-2.6);x.lineTo(L,0);x.lineTo(L-5,2.6);x.lineTo(4,2.6);x.closePath();x.fillStyle=dTn('#dfe6f5');x.fill();x.strokeStyle='#8a94ad';x.lineWidth=.8;x.stroke();
   x.strokeStyle='#fff';x.lineWidth=1;x.beginPath();x.moveTo(6,-.8);x.lineTo(L-6,-.8);x.stroke()},
 ascia(x){x.strokeStyle='#7a5230';x.lineWidth=3;x.beginPath();x.moveTo(-5,0);x.lineTo(19,0);x.stroke();
   x.fillStyle=dTn('#cfd6e6');x.beginPath();x.moveTo(12,-2);x.quadraticCurveTo(15,-12,24,-10);x.quadraticCurveTo(20,-4,21,0);x.quadraticCurveTo(20,4,24,10);x.quadraticCurveTo(15,12,12,2);x.closePath();x.fill();
   x.strokeStyle='#fff';x.lineWidth=1.2;x.beginPath();x.moveTo(24,-10);x.quadraticCurveTo(20,-4,21,0);x.quadraticCurveTo(20,4,24,10);x.stroke()},
 bastone(x,T,rc){x.strokeStyle='#7a5230';x.lineWidth=3;x.beginPath();x.moveTo(-8,0);x.lineTo(19,0);x.stroke();x.strokeStyle=dTn('#ffc933');x.lineWidth=2;x.beginPath();x.arc(23,0,5.5,.9,5.4);x.stroke();
   const g=4+Math.sin(T*5)*.8+rc*4;x.fillStyle='rgba(179,136,255,.35)';dCi(x,23,0,g+4);x.fillStyle='#e6d9ff';dCi(x,23,0,g);x.fillStyle='#fff';dCi(x,21.5,-1.5,1.4)},
 arco(x,pull,rc){x.strokeStyle=dTn('#8a5a2b');x.lineWidth=3;x.beginPath();x.moveTo(2,-13);x.quadraticCurveTo(14-pull*3+rc*2,0,2,13);x.stroke();
   const sx=2-pull*8;x.strokeStyle='#eee';x.lineWidth=1;x.beginPath();x.moveTo(2,-13);x.lineTo(sx,0);x.lineTo(2,13);x.stroke();
   if(pull>.15){x.save();x.translate(sx+12,0);dunShape.freccia(x);x.restore()}},
 lancia(x){x.strokeStyle='#7a5230';x.lineWidth=2.6;x.beginPath();x.moveTo(-14,0);x.lineTo(27,0);x.stroke();x.fillStyle=dTn('#dfe6f5');x.beginPath();x.moveTo(26,-4.5);x.lineTo(40,0);x.lineTo(26,4.5);x.closePath();x.fill();x.strokeStyle='#8a94ad';x.lineWidth=.8;x.stroke();x.fillStyle='#ff5a7d';dCi(x,23,2.6,2.2)},
 martello(x){x.strokeStyle='#7a5230';x.lineWidth=3.2;x.beginPath();x.moveTo(-6,0);x.lineTo(20,0);x.stroke();x.fillStyle=dTn('#8a8fa3');dunRR(x,15,-10,14,20,3);x.fill();x.fillStyle='#c5c9d6';dunRR(x,16.5,-8.5,4,17,2);x.fill();x.strokeStyle='#4a4e63';x.lineWidth=1;dunRR(x,15,-10,14,20,3);x.stroke()},
 falce(x){x.strokeStyle='#5a4030';x.lineWidth=2.8;x.beginPath();x.moveTo(-10,0);x.lineTo(23,0);x.stroke();x.fillStyle=dTn('#dfe6f5');x.beginPath();x.moveTo(23,1);x.quadraticCurveTo(33,-15,9,-21);x.quadraticCurveTo(23,-12,18,1);x.closePath();x.fill();x.strokeStyle='#b388ff';x.lineWidth=1.2;x.beginPath();x.moveTo(23,1);x.quadraticCurveTo(33,-15,9,-21);x.stroke()},
 balestra(x,pull){x.fillStyle='#7a5230';dunRR(x,-7,-2.2,26,4.4,2);x.fill();x.strokeStyle=dTn('#5d6b8a');x.lineWidth=3;x.beginPath();x.moveTo(14,-11);x.quadraticCurveTo(21,0,14,11);x.stroke();const sx=14-pull*8;x.strokeStyle='#eee';x.lineWidth=1;x.beginPath();x.moveTo(14,-11);x.lineTo(sx,0);x.lineTo(14,11);x.stroke();if(pull>.2){x.save();x.translate(sx+10,0);dunShape.dardo(x);x.restore()}},
 pugnale(x){x.fillStyle='#3a2a1a';x.fillRect(-4,-1.4,6,2.8);x.fillStyle='#ffc933';x.fillRect(1.5,-3.2,1.6,6.4);x.fillStyle=dTn('#e6eefc');x.beginPath();x.moveTo(3,-2.2);x.lineTo(14,0);x.lineTo(3,2.2);x.closePath();x.fill()},
 tomo(x,T,rc){x.fillStyle=`rgba(230,120,210,${.25+rc*.4})`;dCi(x,0,0,12+rc*5);x.fillStyle=dTn('#8a2f78');dunRR(x,-9,-7,18,13,2);x.fill();x.fillStyle='#fff6e6';x.fillRect(-7.5,-5.5,7,10);x.fillRect(.5,-5.5,7,10);x.fillStyle='#b0489a';x.fillRect(-.6,-7,1.2,13);x.fillStyle='#b0489a';for(let i=0;i<3;i++){x.fillRect(-6.5,-4+i*3,5,.9);x.fillRect(1.5,-4+i*3,5,.9)}},
 bomba(x,T){x.fillStyle=dTn('#262a35');dCi(x,0,0,7.5);x.fillStyle='rgba(255,255,255,.3)';dCi(x,-2.5,-2.5,2.2);x.strokeStyle='#b08a50';x.lineWidth=1.6;x.beginPath();x.moveTo(3,-6);x.quadraticCurveTo(7,-11,9,-8);x.stroke();x.fillStyle='#ffd24a';dCi(x,9,-8,1.6+Math.abs(Math.sin(T*25))*1.6)},
 dardo(x){x.strokeStyle=dTn('#cfd6e6');x.lineWidth=3.2;x.beginPath();x.moveTo(-10,0);x.lineTo(6,0);x.stroke();x.fillStyle='#fff';x.beginPath();x.moveTo(13,0);x.lineTo(5,-4.2);x.lineTo(5,4.2);x.fill()},
 scheggia(x){x.fillStyle='rgba(140,220,255,.35)';dEl(x,0,0,13,6);x.fillStyle='#c9efff';x.beginPath();x.moveTo(-9,0);x.lineTo(0,-4);x.lineTo(11,0);x.lineTo(0,4);x.closePath();x.fill();x.strokeStyle='#fff';x.lineWidth=1;x.stroke()},
 freccia(x){x.strokeStyle='#ffe9a8';x.lineWidth=2.2;x.beginPath();x.moveTo(-11,0);x.lineTo(6,0);x.stroke();x.fillStyle='#fff';x.beginPath();x.moveTo(11,0);x.lineTo(5,-3.4);x.lineTo(5,3.4);x.fill();
   x.strokeStyle='#ff7a9a';x.lineWidth=1.4;x.beginPath();x.moveTo(-11,0);x.lineTo(-14,-3);x.moveTo(-11,0);x.lineTo(-14,3);x.stroke()}
};

/* Luci: bagliori già pronti, uno per colore, così costano poco a ogni fotogramma */
const dGC={};
function dGlow(c){if(dGC[c])return dGC[c];const k=document.createElement('canvas');k.width=k.height=64;const x=k.getContext('2d');if(!x)return null;const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,c);g.addColorStop(1,c.length==7?c+'00':'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return dGC[c]=k}
const dLit=(x,c,a,b,r,al)=>{const g=dGlow(c);if(!g)return;x.globalAlpha=al;x.drawImage(g,a-r,b-r,r*2,r*2);x.globalAlpha=1};
/* casuale ma uguale a ogni ridisegno della stessa stanza */
const dRnd=n=>()=>{n=(n*16807+11)%2147483647;return (n&0xffffff)/0x1000000};
/* Cinque ambienti: [buio, colore della luce, colore delle particelle, verso delle particelle] */
const DAMB=[[.36,'#ffb45a','#cbb8ff',-6],[.3,'#9fdcff','#ffffff',16],[.33,'#b8ff9a','#c8f560',-9],[.36,'#ff8a3a','#ffb02e',-26],[.4,'#d08aff','#c77dff',-14]];
const dZi=D=>Math.floor((D.n-1)/5)%DBIO.length;
function dunFloor(x,D,B,H,rn){const Z=dZi(D),y0=WT,y1=H-WB,x0=WM,x1=DW-WM;x.save();x.beginPath();x.rect(x0,y0,x1-x0,y1-y0);x.clip();
  const tile=(pts,l)=>{x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.fillStyle=dCol(B[0],l);x.fill();x.strokeStyle='rgba(0,0,0,.26)';x.lineWidth=1.1;x.stroke();x.strokeStyle='rgba(255,255,255,.035)';x.lineWidth=1.2;x.beginPath();x.moveTo(pts[0][0]+2,pts[0][1]+2);x.lineTo(pts[1][0]-2,pts[1][1]+2);x.stroke()};
  if(Z==4)for(let j=-1,ty=y0;ty<y1+44;j++,ty+=22)for(let tx=x0-22+(j%2?0:22);tx<x1+44;tx+=44)tile([[tx,ty-22],[tx+22,ty],[tx,ty+22],[tx-22,ty]],.06+rn()*.13);
  else if(Z==1||Z==3)for(let ty=y0;ty<y1;ty+=44)for(let tx=x0;tx<x1;tx+=42.5){const k=rn();if(k<.3){tile([[tx,ty],[tx+21,ty],[tx+21,ty+44],[tx,ty+44]],.05+rn()*.12);tile([[tx+21,ty],[tx+42.5,ty],[tx+42.5,ty+44],[tx+21,ty+44]],.05+rn()*.12)}else tile([[tx,ty],[tx+42.5,ty],[tx+42.5,ty+44],[tx,ty+44]],.05+rn()*.14)}
  else for(let j=0,ty=y0;ty<y1;j++){const h=26+rn()*12;for(let tx=x0-(j%2)*18;tx<x1;){const w=28+rn()*26,q=()=>rn()*3-1.5;tile([[tx+q(),ty],[tx+w+q(),ty],[tx+w+q(),ty+h],[tx+q(),ty+h]],.05+rn()*.14);tx+=w}ty+=h}
  /* dettagli d'ambiente */
  const spot=()=>[x0+10+rn()*(x1-x0-20),y0+24+rn()*(y1-y0-40)];
  for(let i=0;i<5;i++){const [a,b]=spot();x.strokeStyle='rgba(0,0,0,.28)';x.lineWidth=1.3;x.beginPath();x.moveTo(a,b);let u=a,v=b,an=rn()*6.3;for(let k=0;k<4;k++){an+=rn()*1.4-.7;u+=Math.cos(an)*9;v+=Math.sin(an)*9;x.lineTo(u,v)}x.stroke();
    if(Z==3&&i<6){x.strokeStyle='#ff6a1f';x.lineWidth=2.6;x.stroke();x.strokeStyle='#ffe08a';x.lineWidth=1;x.stroke();dLit(x,'#ff6a1f',(a+u)/2,(b+v)/2,34,.35)}}
  if(Z==0)for(let i=0;i<7;i++){const [a,b]=spot();x.save();x.translate(a,b);x.rotate(rn()*6);x.globalAlpha=.4;if(i%3){x.strokeStyle='#d8d0bc';x.lineWidth=2.6;x.lineCap='round';x.beginPath();x.moveTo(-6,0);x.lineTo(6,0);x.stroke();x.fillStyle='#d8d0bc';[[-6,-1.6],[-6,1.6],[6,-1.6],[6,1.6]].forEach(p=>dCi(x,p[0],p[1],1.9))}else{x.fillStyle='#d8d0bc';dCi(x,0,0,5);x.fillRect(-3,2,6,5);x.fillStyle='#1b1430';dCi(x,-2,0,1.4);dCi(x,2,0,1.4)}x.restore()}
  if(Z==1)for(let i=0;i<5;i++){const [a,b]=spot(),r=18+rn()*22;x.fillStyle='rgba(170,225,255,.13)';dEl(x,a,b,r,r*.55);x.strokeStyle='rgba(220,245,255,.25)';x.lineWidth=1.4;x.beginPath();x.moveTo(a-r*.5,b);x.lineTo(a-r*.1,b-r*.25);x.moveTo(a,b+r*.1);x.lineTo(a+r*.35,b-r*.15);x.stroke()}
  if(Z==2)for(let i=0;i<30;i++){const [a,b]=spot();if(i%6==0){x.fillStyle='rgba(90,160,70,.16)';dEl(x,a,b,22+rn()*14,11+rn()*6)}x.strokeStyle=i%2?'#4f9a48':'#3a7a3c';x.lineWidth=1.6;x.beginPath();for(let k=-1;k<2;k++){x.moveTo(a+k*2,b);x.quadraticCurveTo(a+k*3,b-5,a+k*5,b-8-rn()*3)}x.stroke();if(i%7==3){x.fillStyle='#ff8fc0';dCi(x,a+3,b-9,2);x.fillStyle='#ffe45a';dCi(x,a+3,b-9,.8)}}
  if(Z==4)for(let i=0;i<4;i++){const [a,b]=spot();dLit(x,'#c77dff',a,b,30,.3);x.strokeStyle='rgba(215,160,255,.6)';x.lineWidth=1.6;x.beginPath();x.arc(a,b,9,0,7);x.moveTo(a-6,b+5);x.lineTo(a,b-7);x.lineTo(a+6,b+5);x.closePath();x.stroke()}
  x.restore()}
function dunWall(x,D,B,rn){const Z=dZi(D),free=a=>D.doors.every(d=>Math.abs(d.x-a)>DG+20)&&dTorch(D).every(t=>Math.abs(t-a)>17);
  for(let a=22;a<DW-16;a+=27){if(!free(a))continue;const k=rn();
    if(Z==0&&k<.6){x.fillStyle='#07050f';dunRR(x,a-9,8,18,20,8);x.fill();x.fillStyle='#d8d0bc';dCi(x,a,20,5);x.fillRect(a-3,22,6,5);x.fillStyle='#07050f';dCi(x,a-2,20,1.4);dCi(x,a+2,20,1.4)}
    else if(Z==1){for(let i=0;i<3;i++){const h=8+rn()*14;x.fillStyle=i%2?'#d6f1ff':'#9fd3f0';x.beginPath();x.moveTo(a-10+i*7,0);x.lineTo(a-3+i*7,0);x.lineTo(a-6.5+i*7,h);x.fill()}}
    else if(Z==2){x.strokeStyle='#3f8a45';x.lineWidth=2;for(let i=0;i<3;i++){const h=12+rn()*18;x.beginPath();x.moveTo(a-8+i*7,0);x.quadraticCurveTo(a-4+i*7,h/2,a-9+i*7,h);x.stroke();x.fillStyle='#62b45a';dEl(x,a-7+i*7,h*.5,3,1.8);dEl(x,a-9+i*7,h,2.6,1.8)}}
    else if(Z==3&&k<.7){x.fillStyle='#1a0a08';dunRR(x,a-9,10,18,16,3);x.fill();dLit(x,'#ff6a1f',a,18,16,.8);x.fillStyle='#ff8a2a';x.fillRect(a-7,20,14,4);x.strokeStyle='#4a2a22';x.lineWidth=2;for(let i=-1;i<2;i++){x.beginPath();x.moveTo(a+i*5,10);x.lineTo(a+i*5,26);x.stroke()}}
    else if(Z==4&&k<.7){dLit(x,'#c77dff',a,16,18,.5);x.fillStyle='#9a4fe0';x.beginPath();x.moveTo(a-6,30);x.lineTo(a-3,9);x.lineTo(a+1,4);x.lineTo(a+5,14);x.lineTo(a+7,30);x.fill();x.fillStyle='#e0b8ff';x.beginPath();x.moveTo(a-3,9);x.lineTo(a+1,4);x.lineTo(a+1,30);x.lineTo(a-3,30);x.fill()}}}

/* Fondale: pavimento a lastre, voragini, muri. Una volta per stanza. */
function dunBg(D){
  if(typeof document=='undefined'||!D.cx)return;const H=D.H,B=dBio(D),c=document.createElement('canvas');const bs=Math.min(D.s,Math.sqrt(5.5e6/(DW*H)));c.width=Math.round(DW*bs);c.height=Math.round(H*bs);const x=c.getContext('2d');if(!x)return; // le stanze enormi usano un fondale un po' meno fitto, per la memoria del telefono
  x.setTransform(bs,0,0,bs,0,0);x.textAlign='center';x.textBaseline='middle';x.fillStyle=dCol(B[0],-.45);x.fillRect(0,0,DW,H);
  const rn=dRnd(D.n*7919+13);dunFloor(x,D,B,H,rn);
  for(const b of D.pit){const g=x.createLinearGradient(0,b[1],0,b[1]+b[3]);g.addColorStop(0,'#000');g.addColorStop(1,dCol(B[1],-.72));x.fillStyle=g;x.fillRect(b[0],b[1],b[2],b[3]);for(let k=0;k<b[2]*b[3]/900;k++){x.fillStyle=`rgba(200,180,255,${.08+rn()*.3})`;dCi(x,b[0]+4+rn()*(b[2]-8),b[1]+18+rn()*Math.max(1,b[3]-22),.6+rn()*.9)}
    x.fillStyle=dCol(B[0],-.5);x.fillRect(b[0],b[1],b[2],13);x.fillStyle='rgba(0,0,0,.3)';for(let k=b[0]+12;k<b[0]+b[2];k+=22)x.fillRect(k,b[1],1.2,13);x.fillStyle='rgba(0,0,0,.45)';x.fillRect(b[0],b[1]+13,b[2],5);
    x.strokeStyle='rgba(255,255,255,.14)';x.lineWidth=1.5;x.strokeRect(b[0]+.5,b[1]+.5,b[2]-1,b[3]-1)}
  let g=x.createLinearGradient(0,0,0,WT);g.addColorStop(0,dCol(B[1],.12));g.addColorStop(1,dCol(B[1],-.3));x.fillStyle=g;x.fillRect(0,0,DW,WT);
  x.fillStyle='rgba(0,0,0,.22)';for(let r=0;r<3;r++){x.fillRect(0,7+r*9,DW,1.2);for(let k=(r%2)*14;k<DW;k+=28)x.fillRect(k,7+r*9,1.2,9)}
  x.fillStyle=dCol(B[1],.3);x.fillRect(0,0,DW,6);g=x.createLinearGradient(0,WT,0,WT+16);g.addColorStop(0,'rgba(0,0,0,.5)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(WM,WT,DW-2*WM,16);
  x.fillStyle=dCol(B[1],-.12);x.fillRect(0,0,WM,H);x.fillRect(DW-WM,0,WM,H);x.fillStyle=dCol(B[1],.22);x.fillRect(WM-2.5,WT,2.5,H);x.fillRect(DW-WM,WT,2.5,H);x.fillStyle=dCol(B[1],-.2);x.fillRect(0,H-WB,DW,WB);x.fillStyle=dCol(B[1],.3);x.fillRect(0,H-WB,DW,3);
  dunWall(x,D,B,rn);
  for(const d of D.doors){x.fillStyle=dCol(B[1],.38);dunRR(x,d.x-DG-6,1,DG*2+12,WT,7);x.fill();x.fillStyle='#05030a';dunRR(x,d.x-DG,6,DG*2,WT-5,5);x.fill()}
  for(const tx of dTorch(D)){x.fillStyle='#3a2a1a';x.fillRect(tx-2,WT-14,4,10);x.fillStyle='#8a8fa3';x.fillRect(tx-4,WT-15,8,2.5)}
  D.bg=c;D.bgx=x;
}

function dunHero(x,D){
  const P=D.p,W=DWP[P.w],LK=P.lk||{},SKN=DLK.sk[LK.sk||0],HRC=DLK.hc[LK.hc||0],HR=LK.hr||0,AC=LK.ac||0,OUT=LK.ou?DLK.ou[LK.ou]:W.col,CLK=LK.cl?DLK.ou[LK.cl]:dCol(OUT,-.45),T=D.t,dash=P.dash>0,z=dash?Math.sin((1-P.dash/(P.dT||.17))*Math.PI)*(D.sd?0:P.jq?26:16):0,fall=D.fall>0?D.fall/.55:1,mov=Math.hypot(D.jx,D.jy)>.2&&!D.pause&&D.fall<=0,bob=mov?Math.abs(Math.sin(P.wk))*3.2:Math.sin(T*3)*.6,st=mov?Math.sin(P.wk):0;
  if(P.evo){x.fillStyle=W.col;for(let i=0;i<3;i++){const an=T*2.2+i*2.094;x.globalAlpha=.55+.3*Math.sin(T*5+i);dCi(x,P.x+Math.cos(an)*19,P.y+9+Math.sin(an)*7-(1+Math.sin(T*3+i))*3,1.9)}x.globalAlpha=1}
  if(P.ult>=1){x.strokeStyle=W.col;x.globalAlpha=.5+.3*Math.sin(T*8);x.lineWidth=2;x.beginPath();x.ellipse(P.x,P.y+11,17,7,0,0,7);x.stroke();x.globalAlpha=1}
  x.save();x.translate(P.x,P.y-z-bob-3);x.scale(1.28,1.28);if(fall<1){x.scale(fall,fall);x.rotate((1-fall)*5);x.globalAlpha=fall}
  /* si piega nella direzione della corsa, mantello con inerzia, gambe vere, e addosso si vede quello che indossi */
  const lean=Math.max(-.25,Math.min(.25,(P.svx||0)/620)),Q=P.gq||{},hq=q=>DGQ[q][1],vx=(P.svx||0)/150,vy=(P.svy||0)/150,sw=Math.sin(T*(mov?11:3))*(mov?2.4:.8);x.rotate(lean);if(dash){const a=Math.atan2(P.fy,P.fx);x.rotate(a);x.scale(1.22,.84);x.rotate(-a)}
  const arm=()=>{const hx=Math.cos(P.aa)*9,hy=2+Math.sin(P.aa)*6;x.save();x.translate(hx,hy);
  const sl=D.fx.find(f=>f.k=='sl'),th=D.fx.find(f=>f.k=='th'),sm=D.fx.find(f=>f.k=='sm'),pull=mov&&W.still?0:Math.max(0,Math.min(1,1-P.acd/(W.cd/P.as))),swp=sl?sl.a-sl.d*sl.h+2*sl.d*sl.h*dSwE(1-sl.t/.2):0,wr=(id,go)=>dWpn(P,T,go!=null?go:id,go!=null);
  dT0=P.bt;const alk=()=>{x.save();x.rotate(P.aa);dunArmLook(x,P,T);x.restore()};alk();switch(P.w){
   case 'spada':x.rotate(D.ul?P.aa:wr(P.aa-.95+Math.sin(T*3)*.06,sl?swp:null));dunShape.spada(x);break;
   case 'falce':x.rotate(D.ul?P.aa:wr(P.aa-1.15+Math.sin(T*2.5)*.06,sl?swp:null));dunShape.falce(x);break;
   case 'frusta':{const a=sl?swp:P.aa+.5,len=sl?sl.r/1.28*.92:13,la=sl?a-sl.d*.55:a+1.4;x.strokeStyle='#5a3a1a';x.lineWidth=3.4;x.beginPath();x.moveTo(-3*Math.cos(a),-3*Math.sin(a));x.lineTo(5*Math.cos(a),5*Math.sin(a));x.stroke();
     x.strokeStyle=dTn('#c9963a');x.lineWidth=sl?2.4:2;x.beginPath();x.moveTo(5*Math.cos(a),5*Math.sin(a));x.quadraticCurveTo(Math.cos(la)*len*.6,Math.sin(la)*len*.6,Math.cos(a)*len,Math.sin(a)*len);x.stroke();if(sl){x.fillStyle='#fff';dCi(x,Math.cos(a)*len,Math.sin(a)*len,2.6)}break}
   case 'lancia':x.rotate(P.aa);x.translate(th?Math.sin((1-th.t/.16)*Math.PI)*24-4:-7,0);dunShape.lancia(x);break;
   case 'martello':x.rotate(D.ul?P.aa:wr(P.aa-1.35+Math.sin(T*2.5)*.05,sm?P.aa-1.9+2.4*dSwE((1-sm.t/.24)*1.25):null));dunShape.martello(x);break;
   case 'arco':x.rotate(P.aa);dunShape.arco(x,pull,P.rc);break;
   case 'balestra':x.rotate(P.aa);x.translate(-P.rc*3,0);dunShape.balestra(x,pull);break;
   case 'pugnali':x.rotate(P.aa);x.save();x.translate(P.rc*6,-4);dunShape.pugnale(x);x.restore();x.translate(-2,5);x.rotate(.25);dunShape.pugnale(x);break;
   case 'bastone':x.rotate(P.aa-.35+Math.sin(T*2)*.05);dunShape.bastone(x,T,P.rc);break;
   case 'tomo':x.translate(Math.cos(P.aa)*4,Math.sin(P.aa)*4-3+Math.sin(T*3)*1.5);dunShape.tomo(x,T,P.rc);break;
   case 'ascia':if(!D.sh.some(s=>s.w=='ascia')){x.rotate(P.aa-.9+Math.sin(T*4)*.07);dunShape.ascia(x)}break;
   default:x.translate(2,-2);x.scale(.8,.8);dunShape.bomba(x,T)}
  dT0=null;x.restore();if(P.sp){const E=DEL[P.el[0]].c,gx=hx+Math.cos(P.aa)*15,gy=hy+Math.sin(P.aa)*13;dLit(x,E,gx,gy,13,.42+.14*Math.sin(T*6));x.fillStyle=E;x.fillStyle=E;for(let i=0;i<2;i++){const q=(T*1.1+i*.5)%1;dCi(x,gx+Math.sin(i*4+T*2)*4,gy-q*10,1.6*(1-q)+.2)}}x.fillStyle=SKN;dCi(x,hx,hy,2.9);x.strokeStyle=DINK;x.lineWidth=1;x.stroke();if(P.gi&&P.gi.anello)dunRing(x,P.gi.anello,hx,hy,T)};
  const back=P.abk;if(back)arm();
  x.beginPath();x.moveTo(-7,-3);x.lineTo(7,-3);x.quadraticCurveTo(8-vx*8,6-vy*4,8-vx*15+sw,15-vy*9);x.lineTo(-vx*15,13-vy*10+sw*.5);x.lineTo(-8-vx*15+sw,15-vy*9);x.quadraticCurveTo(-8-vx*8,6-vy*4,-7,-3);x.closePath();dFS(x,CLK,1.4);
  for(const g of [-1,1]){const mvq=P.mv&&!mov&&!dash?Math.sin((1-P.mv.t/P.mv.T)*Math.PI):0,k=st*g+(mvq?mvq*1.7*((Math.cos(P.mv.a)<0?-1:1)==g?1:-.8)*(P.fx<0?-1:1)*(Math.cos(P.mv.a)<0?-1:1):0);x.strokeStyle=DINK;x.lineWidth=5;x.beginPath();x.moveTo(g*3.4,7);x.lineTo(g*3.4+P.fx*k*3.4,11.5+P.fy*k*2-Math.max(0,k)*2);x.stroke();x.fillStyle='#4a3a5e';dEl(x,g*3.4+P.fx*k*3.8,12.4+P.fy*k*2-Math.max(0,k)*2,3.3,2.3)}
  dunRR(x,-8,-4,16,14,6);dFS(x,OUT,1.6);x.fillStyle=dCol(OUT,.32);dunRR(x,-6,-2.6,5,9,3);x.fill();
  if(P.gi&&P.gi.corazza)dunPlate(x,P.gi.corazza,{T});
  x.fillStyle='#2a2140';x.fillRect(-7.6,6,15.2,2.4);x.fillStyle='#ffc933';x.fillRect(-1.7,5.5,3.4,3.4);if(P.gi&&P.gi.amuleto)dunPend(x,P.gi.amuleto,T);
  const bk=P.fbk,ex=(P.sfx==null?P.fx:P.sfx)*2.4,ey=(P.sfy==null?P.fy:P.sfy)*1.6,bl=T%3.4<.12,hs=(st*1.2),dk=dCol(HRC,-.25),hat=Q.elmo!=null&&!LK.hm;
  if(AC==6)for(const g of [-1,1]){x.beginPath();x.moveTo(g*5,-14);x.quadraticCurveTo(g*13,-16,g*11,-24);x.quadraticCurveTo(g*7,-19,g*2,-17);x.closePath();dFS(x,'#c23a3a',1.2)}
  if(HR==1){x.beginPath();x.moveTo(-8.4,-12);x.quadraticCurveTo(-12-vx*4,0,-8-vx*6+hs,6);x.lineTo(8-vx*6+hs,6);x.quadraticCurveTo(12-vx*4,0,8.4,-12);x.closePath();dFS(x,dk,1.3)}
  if(HR==5){x.beginPath();x.arc(0,-10,10.4,Math.PI*.82,Math.PI*2.18);x.quadraticCurveTo(0,4,-8.4,-4);x.closePath();dFS(x,CLK,1.5)}
  x.beginPath();x.arc(0,-9.4,7.8,0,7);dFS(x,SKN,1.6);
  if(bk){if(HR==3){x.fillStyle=dCol(SKN,-.08);dCi(x,0,-10,7)}else{x.fillStyle=HR==5?CLK:HRC;dCi(x,0,-9.8,HR==5?9.4:7.6)}}
  else{x.fillStyle=HRC;if(HR==0||HR==1){x.beginPath();x.arc(0,-10.4,8,Math.PI,Math.PI*2);x.quadraticCurveTo(4+ex,-9.5,1+ex,-12.5);x.quadraticCurveTo(-3+ex,-8.5,-8,-10.4);x.closePath();x.fill()}else if(HR==4){for(let i=0;i<7;i++){const a=Math.PI*(1.02+i*.16);dCi(x,Math.cos(a)*7.6,-11+Math.sin(a)*6.4,3.7)}}else if(HR==3){x.globalAlpha*=.35;x.beginPath();x.arc(0,-10.8,7.4,Math.PI*1.03,Math.PI*1.97);x.closePath();x.fill();x.globalAlpha/=.35}
    x.fillStyle='#1b1430';if(bl){x.fillRect(-4.2+ex,-8.3+ey,3,1);x.fillRect(1.6+ex,-8.3+ey,3,1)}else{dEl(x,-2.8+ex,-8+ey,1.4,1.8);dEl(x,2.9+ex,-8+ey,1.4,1.8);x.fillStyle='#fff';dCi(x,-2.4+ex,-8.6+ey,.5);dCi(x,3.3+ex,-8.6+ey,.5)}x.fillStyle='rgba(255,110,110,.35)';dCi(x,-5+ex,-5.6+ey,1.6);dCi(x,5+ex,-5.6+ey,1.6);
    if(AC==1){x.beginPath();x.moveTo(-6.6+ex*.5,-7+ey);x.quadraticCurveTo(ex,-3+ey,6.6+ex*.5,-7+ey);x.quadraticCurveTo(6,1.6,ex,2.4);x.quadraticCurveTo(-6,1.6,-6.6+ex*.5,-7+ey);x.closePath();dFS(x,HRC,1.1)}
    if(AC==2){x.fillStyle=HRC;dEl(x,-2.2+ex,-5+ey,2.6,1.1);dEl(x,2.2+ex,-5+ey,2.6,1.1)}
    if(AC==3){x.strokeStyle='#140d24';x.lineWidth=1.5;x.beginPath();x.moveTo(-7.4,-12);x.lineTo(7.4,-7);x.stroke();x.fillStyle='#140d24';dEl(x,2.9+ex,-8+ey,2.7,2.5)}
    if(AC==4){x.strokeStyle='#ffd24a';x.lineWidth=1.2;x.beginPath();x.arc(-2.9+ex,-8+ey,2.6,0,7);x.moveTo(5.6+ex,-8+ey);x.arc(3+ex,-8+ey,2.6,0,7);x.moveTo(-.4+ex,-8+ey);x.lineTo(.5+ex,-8+ey);x.stroke()}
    if(AC==5){x.fillStyle='#1b1430';x.beginPath();x.moveTo(-7.6,-7+ey*.5);x.lineTo(7.6,-7+ey*.5);x.quadraticCurveTo(7,-1.6,0,-1.2);x.quadraticCurveTo(-7,-1.6,-7.6,-7+ey*.5);x.fill()}}
  if(HR==2){x.beginPath();x.moveTo(-3,-16);x.quadraticCurveTo(-5-vx*4,-27,-1-vx*6+hs,-26);x.quadraticCurveTo(5-vx*4,-25,3.4,-16);x.closePath();dFS(x,HRC,1.3)}
  if(AC==7){x.strokeStyle='#ffe45a';x.lineWidth=1.8;x.beginPath();x.ellipse(0,-22+Math.sin(T*3),6.5,2.2,0,0,7);x.stroke()}
  if(hat&&P.gi&&P.gi.elmo)dunHelm(x,P.gi.elmo,{ex,bk,vx,sw,T});
  if(!back)arm();x.restore();
  if(P.foc>0){x.strokeStyle=`rgba(143,224,255,${.6*Math.min(1,P.foc)})`;x.lineWidth=2;for(let i=0;i<3;i++){const a=T*7+i*2.094;x.beginPath();x.arc(P.x,P.y-z-6,21,a,a+.9);x.stroke()}}
  if(P.sh>0){x.fillStyle='rgba(143,224,255,.1)';dCi(x,P.x,P.y-z-5,24);x.strokeStyle=`rgba(143,224,255,${.5+.2*Math.sin(T*5)})`;x.lineWidth=2;x.beginPath();x.arc(P.x,P.y-z-5,24,0,7);x.stroke()}
}
const dHit=c=>'#fff',dSame=c=>c;
let dunBodyPre=null; // posa del momento, impostata da cripta-vita.js
function dunBody(x,D,e,sc,al){const P=D.p,T=D.t,fc=e.k=='boss'?1.45:e.r/(({ragnetto:12,slimino:14,ratto:12.5,pipi:11.5})[e.k]||(DEN[e.k]?DEN[e.k].r:12))*1.12,dir=e.cx&&e.st&&e.ai!='boss'?e.cx:P.x-e.x;x.scale(sc*fc*(dir<0?-1:1),sc*fc);x.globalAlpha=al;x.lineCap='round';x.lineJoin='round';if(dunBodyPre)dunBodyPre();const f=e.k=='boss'?DFB[e.bk]:DFX[e.k];if(f)f(x,e,T,e.fl>(e.k=='boss'?.1:.07)?dHit:dSame);else{x.fillStyle='#fff';x.font='24px serif';x.fillText(e.e,0,1)}}
function dunFoe(x,D,e){
  const T=D.t,hop=e.ai=='hop'&&e.st==1?Math.sin((1-e.t/.42)*Math.PI)*20:(e.lz||0)+(e.az||0),lp=e.ai=='leap'&&e.st==2?Math.sin(Math.max(0,1-e.t/.27)*Math.PI)*13:0,still=e.frz>0||e.stn>0,z=e.sp>0?0:hop+lp+(e.fly?9+Math.sin(T*4+e.ph)*3:e.k=='boss'?1+Math.sin(T*3):e.spd&&!still&&e.ai!='hop'?Math.abs(Math.sin(T*8+e.ph))*2:0),k=e.sp>0?Math.max(0,1-e.sp/.7):1,sc=e.sp>0?.25+.9*k-.15*k*k:1,sq=1+e.fl*1.6,jt=e.tel&&e.tel!=4?Math.sin(T*60)*1.1:0;
  x.save();x.translate(e.x+jt,e.y-z);x.scale(sq,1/sq);dunBody(x,D,e,sc,e.sp>0?.35+.65*k:1);x.restore();x.globalAlpha=1;
  if(e.sp>0)return;const top=e.y-z-e.r-(e.k=='boss'?26:5);
  if(e.ai=='guard'&&e.brk<=0){const a=e.fa;x.save();x.translate(e.x+Math.cos(a)*13,e.y-z+2+Math.sin(a)*8);x.scale(.45+.55*Math.abs(Math.sin(a)),1);x.beginPath();x.moveTo(-10,-11);x.lineTo(10,-11);x.lineTo(10,2);x.quadraticCurveTo(8,10,0,14);x.quadraticCurveTo(-8,10,-10,2);x.closePath();dFS(x,e.fl>0?'#fff':'#4f78c8',2);x.fillStyle='#ffc933';x.fillRect(-1.6,-9,3.2,19);x.fillRect(-8,-3.5,16,3.2);x.restore()}
  if(e.frz>0){x.fillStyle='rgba(170,228,255,.45)';dunRR(x,e.x-e.r-5,e.y-z-e.r-6,e.r*2+10,e.r*2+12,7);x.fill();x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=1.6;x.stroke();x.beginPath();x.moveTo(e.x-e.r,e.y-z-e.r+5);x.lineTo(e.x-e.r+9,e.y-z-e.r-3);x.moveTo(e.x+e.r-2,e.y-z+e.r-4);x.lineTo(e.x+e.r-9,e.y-z+e.r+3);x.stroke()}
  else if(e.stn>0||e.brk>0)for(let i=0;i<3;i++){const a=T*6+i*2.094;x.fillStyle='#ffe45a';x.beginPath();const sx=e.x+Math.cos(a)*e.r,sy=top-1+Math.sin(a)*3.5;for(let q=0;q<10;q++){const r=q%2?1.4:3.3,b=q*.628;x.lineTo(sx+Math.sin(b)*r,sy-Math.cos(b)*r)}x.fill()}
  if(e.pt>0)for(let i=0;i<e.poi;i++){const q=(T*1.3+i*.23)%1;x.fillStyle=`rgba(139,224,78,${1-q})`;dCi(x,e.x-8+i*4,e.y-z-q*16,1.6+q*1.4)}
  if(e.slow>0&&!(e.frz>0)){x.fillStyle='rgba(159,227,255,.55)';dEl(x,e.x,e.y+e.r*.85,e.r*1.05,e.r*.4);x.fillStyle='#e6f8ff';for(let i=0;i<4;i++){const a=i*1.57+e.ph;x.beginPath();x.moveTo(e.x+Math.cos(a)*e.r-2.4,e.y+e.r*.85+Math.sin(a)*3);x.lineTo(e.x+Math.cos(a)*e.r,e.y+e.r*.85+Math.sin(a)*3-7);x.lineTo(e.x+Math.cos(a)*e.r+2.4,e.y+e.r*.85+Math.sin(a)*3);x.fill()}}
  if(e.burn>0)for(let i=0;i<3;i++){const q=(T*2.4+i*.33+e.ph)%1,fx=e.x+(i-1)*e.r*.6;x.fillStyle=`rgba(255,${Math.round(210-150*q)},50,${.85*(1-q)})`;dEl(x,fx,e.y-z+3-q*18,3.4*(1-q)+.6,5.5*(1-q)+1)}
  if(e.el){x.fillStyle='#ffc933';x.strokeStyle=DINK;x.lineWidth=1.4;x.beginPath();const cy=top-3+Math.sin(T*4);x.moveTo(e.x-8,cy);x.lineTo(e.x-8,cy-8);x.lineTo(e.x-4,cy-4);x.lineTo(e.x,cy-10);x.lineTo(e.x+4,cy-4);x.lineTo(e.x+8,cy-8);x.lineTo(e.x+8,cy);x.closePath();x.fill();x.stroke()}
  if(e.hp<e.max&&e.k!='boss'){const w=e.el?34:26,yy=top-(e.el?20:6);e.hv=e.hv==null?e.max:e.hv+(e.hp-e.hv)*.12;x.fillStyle='rgba(0,0,0,.7)';dunRR(x,e.x-w/2-1,yy-1,w+2,6,3);x.fill();x.fillStyle='#fff';dunRR(x,e.x-w/2,yy,w*Math.max(0,Math.min(1,e.hv/e.max)),4,2);x.fill();x.fillStyle=e.el?'#ffc933':'#ff5a4a';dunRR(x,e.x-w/2,yy,w*Math.max(0,e.hp/e.max),4,2);x.fill()}
}
/* Buio con le luci: si dipinge a un quarto della grandezza e si cancella dove c'è luce */
/* copia solo il pezzo di stanza che si vede */
/* schermo intero: D.F altezza vera, D.tp dove finisce la riga in alto, D.bi dove cominciano i tasti. D.V resta la misura delle stanze */
const dFh=D=>D.F||D.V,dTp=D=>D.F?D.tp:0,dBi=D=>D.F?D.bi:WB;
/* fuori dalla stanza: roccia, così la mappa riempie lo schermo anche sotto ai tasti */
function dunOut(x,D,cx,cy,vw,vh,B){const H=D.H-WB,go=(a,b,up)=>{if(b<=a)return;x.fillStyle=dCol(B[0],-.5);x.fillRect(cx-20,a,vw+40,b-a);x.fillStyle=dCol(B[1],-.52);for(let r=Math.floor(a/26);r*26<b;r++)for(let u=Math.floor((cx-20)/62)*62-(r%2?31:0);u<cx+vw+20;u+=62){const y0=Math.max(a,r*26+2),y1=Math.min(b,r*26+25);if(y1>y0)x.fillRect(u+2,y0,58,y1-y0)}x.fillStyle=dCol(B[2],up?-.5:-.15);x.fillRect(cx-20,up?b-3:a,vw+40,3)};if(cy<0)go(cy-20,0,1);if(cy+vh>H)go(H,cy+vh+20,0)}
function dCrop(x,c,D,cx,cy,w,h){const m=16,a=Math.max(0,cx-m),b=Math.max(0,cy-m),e=Math.min(DW,cx+w+m),f=Math.min(D.H,cy+h+m),kx=c.width/DW,ky=c.height/D.H;if(e>a&&f>b)x.drawImage(c,a*kx,b*ky,(e-a)*kx,(f-b)*ky,a,b,e-a,f-b)}
function dunLight(x,D){if(typeof document=='undefined')return;const H=D.H,P=D.p,A=DAMB[dZi(D)],T=D.t;let c=D.lc;if(!c||c.height!==Math.ceil(H/4)||c.width!==DW/4){c=D.lc=document.createElement('canvas');c.width=DW/4;c.height=Math.ceil(H/4);D.lx=c.getContext('2d')}const l=D.lx;if(!l)return;
  l.setTransform(.25,0,0,.25,0,0);l.globalCompositeOperation='source-over';l.clearRect(0,0,DW,H);l.fillStyle=`rgba(5,3,16,${dDarkA(D,A[0])})`;l.fillRect(0,0,DW,H);l.globalCompositeOperation='destination-out';
  const L=(a,b,r,k)=>dLit(l,'#ffffff',a,b,r,k);const dk=D.dark||0;L(P.x,P.y-6,190-82*dk,1);L(P.x,P.y-6,95-25*dk,.8);if(D.inc)for(const c of D.inc.L)if(c.on)L(c.x,c.y-10,150,1);for(const t of dTorch(D))L(t,WT-6,92+Math.sin(T*5+t)*4,.95);
  for(const s of D.sh)L(s.x,s.y,40,.7);for(const b of D.eb)L(b.x,b.y,34,.8);for(const z of D.zn)L(z.x,z.y,z.r*1.7,.9);for(const m of D.lob)L(m.tx,m.ty,m.r*1.3,.5);for(const m of D.mt)L(m.x,m.y,m.r*1.5,.7);for(const e of D.en)L(e.x,e.y,e.k=='boss'?120:42,(e.sp>0?.3:.55)*(e.tel?1:1-.7*dk));for(const it of D.it)if(!it.used)L(it.x,it.y,85,.9);for(const h of D.pk)L(h.x,h.y,44,.8);for(const q of D.pl)L(q.x,q.y,75,.6);for(const t of D.trp||[])if(t.on||t.k=='laser'||t.k=='sega')L(t.x+(t.k=='fiamma'?Math.cos(t.a)*50:0),t.y+(t.k=='fiamma'?Math.sin(t.a)*50:0),t.on?120:52,.75);for(const t of D.tz)if(t.k=='lava'||t.k=='portale'||t.ele>0)L(t.x,t.y,t.rx*2.4,.9);for(const q of D.tor)L(q.x,q.y-10,q.fire?130:95,.9);for(const q of D.bh)L(q.x,q.y,110,.7);for(const m of D.mg)if(m.k!='eclissi')L(m.x,m.y,m.v?110:190,.8);for(const q of D.cl)L(q.x,q.y,80,.7);for(const q of D.al)L(q.x,q.y,50,.8);if(D.aur)L(P.x,P.y,170,.8);for(const b of D.br)if(b.k!='cassa')L(b.x,b.y,42,.6);
  if(D.door>0)for(const d of D.doors)L(d.x,WT+16,130,D.door);for(const f of D.fx)if(f.k=='bo'||f.k=='nv'||f.k=='lt')L(f.x,f.y,(f.r||60)*2.2,Math.min(1,f.t*4));
  x.imageSmoothingEnabled=true;dCrop(x,c,D,D.cx0||0,D.cy||0,D.vw||VW,dFh(D)/(D.Z||1));
  x.globalCompositeOperation='lighter';for(const t of dTorch(D))dLit(x,A[1],t,WT-10,78+Math.sin(T*5+t)*4,.3);
  for(const s of D.sh)if(!s.boom)dLit(x,s.w=='tomo'?'#e06ad0':({scheggia:'#7fd8ff',spora:'#8be04e',teschio:'#ff8a2a',lama:'#9fc8ff',anima:'#8fe6ff',sputo:'#ff9a3a',scintilla:'#ffd24a',spina:'#ffd24a',ombra:'#b06cff'})[s.w]||DEL[P.el[0]].c,s.x,s.y-8,s.fin?30:20,.45);for(const b of D.eb)dLit(x,'#ff3d68',b.x,b.y-7,20,.55);for(const z of D.zn)dLit(x,z.k=='veleno'?'#7ae04a':'#ff7a2a',z.x,z.y,z.r*1.3,.3);for(const f of D.fx)if(f.k=='bo')dLit(x,f.c=='vap'?'#9fd8ff':f.c=='tox'?'#a0f050':'#ff8a2a',f.x,f.y-6,f.r*2,Math.min(.8,f.t*2.2));
  for(const t of D.tz)if(t.k=='lava')dLit(x,'#ff6a1f',t.x,t.y,t.rx*1.9,.4+.08*Math.sin(T*3+t.s));else if(t.ele>0)dLit(x,'#ffe45a',t.x,t.y,t.rx*1.6,.35);else if(t.k=='portale')dLit(x,'#b06cff',t.x,t.y,46,.4);for(const q of D.tor)if(q.fire)dLit(x,'#ff7a2a',q.x,q.y-16,90,.5);for(const q of D.bh)dLit(x,'#8a3fe0',q.x,q.y,110,.5);
  if(D.fall<=0)dLit(x,DEL[P.el[0]].c,P.x,P.y-4,44+P.rc*16,.13+P.rc*.2);x.globalCompositeOperation='source-over';
  /* particelle d'ambiente: polvere, neve, spore, braci */
  x.fillStyle=A[2];for(let i=0;i<16;i++){const sp=A[3]*(.6+(i%5)*.2),yy=((i*97.3+T*sp)%H+H)%H,xx=((i*61.7+Math.sin(T*.7+i)*16)%(DW-30)+DW-30)%(DW-30)+15;x.globalAlpha=.2+.25*Math.abs(Math.sin(T*1.6+i*1.9));dCi(x,xx,yy,.8+(i%3)*.5)}x.globalAlpha=1}

function dunShDraw(x,s,T){x.save();x.translate(s.x,s.y-8);
    const dir=Math.atan2(s.vy,s.vx);
    if(dunShotX(x,s,T,dir)){}else if(s.w=='arco'){x.rotate(dir);x.strokeStyle='rgba(255,233,168,.35)';x.lineWidth=3;x.beginPath();x.moveTo(-30,0);x.lineTo(-10,0);x.stroke();dunShape.freccia(x)}
    else if(s.w=='balestra'){x.rotate(dir);x.strokeStyle='rgba(200,215,240,.4)';x.lineWidth=5;x.beginPath();x.moveTo(-40,0);x.lineTo(-10,0);x.stroke();dunShape.dardo(x)}
    else if(s.w=='pugnali'){x.rotate(dir+T*22);x.translate(-5,0);dunShape.pugnale(x)}
    else if(s.w=='scheggia'){x.rotate(dir);dunShape.scheggia(x)}
    else if(s.w=='bastone'||s.w=='tomo'){const c=s.w=='tomo'?['#ffd0f4','rgba(230,110,210,0)','#f09be0']:['#c9b0ff','rgba(179,136,255,0)','#c9b0ff'],g=x.createRadialGradient(0,0,1,0,0,s.r+7);g.addColorStop(0,'#fff');g.addColorStop(.4,c[0]);g.addColorStop(1,c[1]);x.fillStyle=g;dCi(x,0,0,s.r+7);
      if(s.w=='tomo'){x.rotate(dir);x.strokeStyle=c[2];x.globalAlpha=.5;x.lineWidth=4;x.beginPath();x.moveTo(-18,0);x.lineTo(-5,0);x.stroke();x.globalAlpha=1}else{x.fillStyle='#fff';for(let i=0;i<2;i++)dCi(x,Math.cos(T*9+i*3.14)*(s.r+2),Math.sin(T*9+i*3.14)*(s.r+2),1.6)}}
    else{x.rotate(s.a);x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=3;x.beginPath();x.arc(0,0,13,-1.2,.3);x.stroke();x.translate(-9,0);dunShape.ascia(x)}
    x.restore()}
function dunFxAll(x,D){const P=D.p,T=D.t;
  for(const f of D.fx){if(f.k=='pz'){dunBit(x,f);continue}if(dunFxX(x,D,f))continue;
    if(f.k=='sl'){const k=f.t/.2,pr=dSwE(1-k),n=18,a0=f.a-f.d*f.h,tail=Math.max(0,pr-.75),c=DEL[P.el[0]].c,cr=(r1,r0,col,al)=>{x.globalAlpha=al;x.fillStyle=col;x.beginPath();for(let i=0;i<=n;i++){const q=tail+(pr-tail)*i/n,a=a0+2*f.d*f.h*q;x.lineTo(P.x+Math.cos(a)*f.r*r1,P.y-3+Math.sin(a)*f.r*r1)}for(let i=n;i>=0;i--){const q=tail+(pr-tail)*i/n,a=a0+2*f.d*f.h*q,w=r1-(r1-r0)*Math.sin(Math.PI*Math.min(1,.08+i/n*.72));x.lineTo(P.x+Math.cos(a)*f.r*w,P.y-3+Math.sin(a)*f.r*w)}x.closePath();x.fill();x.globalAlpha=1};
      cr(1.04,f.fin?.28:.45,c,.42*Math.min(1,k*2));cr(1,f.fin?.5:.64,'#fff',.8*Math.min(1,k*1.8));if(f.fin){cr(1.14,.96,c,.8*k);const h=a0+2*f.d*f.h*pr;for(let i=0;i<5;i++){const u=f.r*(1.02+(1-k)*(.12+i*.07)),v=h-f.d*i*.17;x.globalAlpha=k;x.fillStyle=i%2?c:'#fff';dCi(x,P.x+Math.cos(v)*u,P.y-3+Math.sin(v)*u,2.6*k+.4)}x.globalAlpha=1}}
    else if(f.k=='im'){const k=f.t/.16,r=(8+18*(1-k))*f.s;x.save();x.translate(f.x,f.y-4);x.rotate(f.a);x.globalAlpha=k;x.fillStyle=f.c;for(let i=0;i<5;i++){x.save();x.rotate((i-2)*.5);x.beginPath();x.moveTo(r*.35,-2.4*f.s*k);x.lineTo(r*(i==2?1.5:1.05),0);x.lineTo(r*.35,2.4*f.s*k);x.fill();x.restore()}x.fillStyle='#fff';dCi(x,0,0,5.5*f.s*k);x.restore();x.globalAlpha=1}
    else if(f.k=='th'){const a=f.t/.16,cx=Math.cos(f.a),cy=Math.sin(f.a);x.strokeStyle=`rgba(255,255,255,${.75*a})`;x.lineWidth=6*a+1;x.beginPath();x.moveTo(P.x+cx*20,P.y-4+cy*20);x.lineTo(P.x+cx*f.r,P.y-4+cy*f.r);x.stroke();x.strokeStyle=`rgba(150,210,255,${.5*a})`;x.lineWidth=14*a;x.stroke()}
    else if(f.k=='lt'){const a=f.t/.22;x.strokeStyle=`rgba(255,240,140,${a})`;x.lineWidth=5;x.beginPath();const lh=f.h||250;x.moveTo(f.x+dR(-20,20)*(lh/250),f.y-lh);for(let i=1;i<6;i++)x.lineTo(f.x+dR(-16,16)*(1-i/6),f.y-lh+i*lh/6);x.lineTo(f.x,f.y);x.stroke();x.strokeStyle=`rgba(255,255,255,${a})`;x.lineWidth=2;x.stroke();x.fillStyle=`rgba(255,240,140,${.5*a})`;dEl(x,f.x,f.y+4,26,10)}
    else if(f.k=='sp'){x.strokeStyle=`rgba(255,255,255,${.7*f.t/.14})`;x.lineWidth=9;x.beginPath();x.arc(P.x,P.y-2,f.r*.8,T*26,T*26+4.6);x.stroke()}
    else if(f.k=='gh')continue;
    else if(f.k=='p'){x.globalAlpha=Math.min(1,f.t/.25);x.fillStyle=f.c;dCi(x,f.x,f.y,(f.s||3)*.6);x.globalAlpha=1}
    else if(f.k=='ess'){dLit(x,f.c,f.x,f.y,13,.7);x.save();x.translate(f.x,f.y);x.rotate(T*5);x.fillStyle=f.c;dStar(x,4,6,2.2,0);x.fill();x.restore()}
    else if(f.k=='c'){x.fillStyle='#ffc933';dCi(x,f.x,f.y,3.4);x.fillStyle='#fff3c4';dCi(x,f.x-1,f.y-1,1.3)}
    else if(f.k=='pf'||f.k=='rg'){const d=f.k=='pf'?.3:(f.T||(f.T=f.t)),pr=1-f.t/d;x.strokeStyle=f.c||'#c8a0ff';x.globalAlpha=1-pr;x.lineWidth=4*(1-pr)+1;x.beginPath();x.arc(f.x,f.y,(f.r||26)*(.3+.7*pr),0,7);x.stroke();x.globalAlpha=1}
    else if(f.k=='bo'){const pr=1-f.t/.38,v=f.c=='vap',tx=f.c=='tox',ob=f.c=='omb';x.fillStyle=`rgba(${ob?'130,60,220':tx?'150,220,60':v?'200,230,255':'255,120,40'},${.75*(1-pr)})`;dCi(x,f.x,f.y-6,f.r*(.35+.65*pr));x.fillStyle=`rgba(${v?'255,255,255':'255,225,130'},${.9*(1-pr)})`;dCi(x,f.x,f.y-6,f.r*(.2+.4*pr));x.strokeStyle=`rgba(255,255,255,${1-pr})`;x.lineWidth=3;x.beginPath();x.arc(f.x,f.y-6,f.r*pr,0,7);x.stroke()}
    else if(f.k=='nv'){const pr=Math.min(1,1-f.t/(f.T||(f.T=f.t)));x.globalAlpha=.3*(1-pr);x.fillStyle=f.c||'#8cd2ff';dCi(x,f.x,f.y,f.r*pr);x.globalAlpha=1-pr;x.strokeStyle=f.c||'#dcf5ff';x.lineWidth=5;x.beginPath();for(let i=0;i<12;i++){const a=i*.5236;x.moveTo(f.x+Math.cos(a)*f.r*pr*.7,f.y+Math.sin(a)*f.r*pr*.7);x.lineTo(f.x+Math.cos(a)*f.r*pr,f.y+Math.sin(a)*f.r*pr)}x.arc(f.x,f.y,f.r*pr,0,7);x.stroke();x.globalAlpha=1}
    else if(f.k=='z'){x.globalAlpha=Math.min(1,f.t/.18);x.strokeStyle=f.c||'#bee6ff';x.lineWidth=3;x.beginPath();x.moveTo(f.x,f.y-6);for(let i=1;i<5;i++)x.lineTo(f.x+(f.x2-f.x)*i/5+dR(-7,7),f.y-6+(f.y2-f.y)*i/5+dR(-7,7));x.lineTo(f.x2,f.y2-6);x.stroke();x.globalAlpha=1}
    else if(f.k=='bm'){const a=Math.min(1,f.t/.2);x.globalAlpha=.6*a;x.strokeStyle=f.c||'#ff3c5a';x.lineWidth=(f.c?26:14)*a;x.beginPath();x.moveTo(f.x,f.y);x.lineTo(f.x+f.cx*700,f.y+f.cy*700);x.stroke();x.globalAlpha=a;x.strokeStyle='#fff';x.lineWidth=(f.c?8:4)*a;x.stroke();x.globalAlpha=1}
  }
}
function dunNumAll(x,D){for(const f of D.fx)if(f.k=='n'&&(f.say||!dunOp('nonum'))){const sc=f.say?1.1:(f.big?1.3:f.sm?.85:1)*(1+Math.max(0,(f.pop||0))*1.6);x.globalAlpha=Math.min(1,f.t/.22);x.font=`700 ${Math.round(14*sc)}px Fredoka,system-ui`;x.lineWidth=3.4;x.strokeStyle='rgba(12,6,24,.9)';x.strokeText(f.txt,f.x,f.y-8);x.fillStyle=f.c;x.fillText(f.txt,f.x,f.y-8);x.globalAlpha=1}}
function dunHudAll(x,D,V){const P=D.p,T=D.t;
  if(D.hurt>0){x.fillStyle=`rgba(255,30,60,${D.hurt})`;x.fillRect(0,0,VW,V)}
  if(D.slo>0){const a=Math.min(1,D.slo*2),g=x.createRadialGradient(VW/2,V/2,V*.25,VW/2,V/2,V*.62);g.addColorStop(0,'rgba(80,170,255,0)');g.addColorStop(1,`rgba(80,170,255,${.34*a})`);x.fillStyle=g;x.fillRect(0,0,VW,V)}
  if(P.hp<P.max*.25&&!D.dead){const g=x.createRadialGradient(VW/2,V/2,V*.28,VW/2,V/2,V*.62);g.addColorStop(0,'rgba(255,20,50,0)');g.addColorStop(1,`rgba(255,20,50,${.26+.14*Math.sin(T*6)})`);x.fillStyle=g;x.fillRect(0,0,VW,V)}
  /* in basso: solo la vita, larga, con l'esperienza sotto */
  if(D.F){const g=x.createLinearGradient(0,0,0,D.tp+14);g.addColorStop(0,'rgba(8,5,20,.82)');g.addColorStop(.6,'rgba(8,5,20,.5)');g.addColorStop(1,'rgba(8,5,20,0)');x.fillStyle=g;x.fillRect(0,0,VW,D.tp+14)}
  {const X=D.F?D.hx:14,w=VW-X*2,y=D.F?D.hy:V-WB+8,yx=D.F?y+20:V-8;x.fillStyle='rgba(0,0,0,.55)';dunRR(x,X,y,w,17,8.5);x.fill();x.fillStyle='rgba(255,255,255,.85)';dunRR(x,X,y,w*Math.max(0,Math.min(1,P.hpv/P.max)),17,8.5);x.fill();const lo=P.hp<P.max*.3,g=x.createLinearGradient(0,y,0,y+17);g.addColorStop(0,lo?'#ff8a5a':'#ff6a88');g.addColorStop(1,lo?'#e0361f':'#e02a55');x.fillStyle=g;dunRR(x,X,y,w*Math.max(0,P.hp/P.max),17,8.5);x.fill();x.textAlign='center';x.textBaseline='middle';x.font='700 12.5px Fredoka,system-ui';x.fillStyle='#fff';x.fillText(Math.ceil(P.hp)+' / '+Math.round(P.max)+(P.sh>0?'   +'+P.sh+' 🛡️':''),VW/2,y+9.5);
   x.fillStyle='rgba(255,255,255,.12)';dunRR(x,X,yx,w,3.4,1.7);x.fill();x.fillStyle='#a48bff';dunRR(x,X,yx,w*Math.min(1,P.xp/dunNeed(P.lv)),3.4,1.7);x.fill()}
  x.save();x.translate(0,D.F?D.tp-WT+4:0);
  if(D.cmb>=5){const cy9=D.F?D.F-D.bi-D.tp+WT-18:V-WB-14,sc=1+D.cp*.8;x.font=`700 ${Math.round(15*sc)}px Fredoka,system-ui`;x.lineWidth=3;x.strokeStyle='rgba(12,6,24,.8)';x.strokeText('Combo '+D.cmb,VW/2,cy9);x.fillStyle=D.cmb>=15?'#ff7a45':'#ffc933';x.fillText('Combo '+D.cmb,VW/2,cy9)}
  const bs=!D.foc&&D.en.find(e=>e.k=='boss');if(bs){x.fillStyle='rgba(0,0,0,.6)';dunRR(x,40,WT+8,VW-80,16,8);x.fill();x.fillStyle='#ff7a45';dunRR(x,40,WT+8,(VW-80)*Math.max(0,bs.hp/bs.max),16,8);x.fill();x.fillStyle='#fff';x.font='700 11px system-ui';x.fillText(bs.nm+(bs.p2?' · furioso':''),VW/2,WT+16.5);x.fillStyle='rgba(255,255,255,.7)';x.fillRect(VW/2-.7,WT+8,1.4,4)}
  if(D.ban){const a=Math.min(1,D.ban.t*3);x.font='700 17px Fredoka,system-ui';const w=Math.min(VW-20,x.measureText(D.ban.txt).width+36),y=WT+(D.boss?46:30);x.fillStyle=`rgba(12,7,26,${.8*a})`;dunRR(x,VW/2-w/2,y-17,w,34,17);x.fill();x.globalAlpha=a;x.fillStyle='#fff';x.fillText(D.ban.txt,VW/2,y+1);x.globalAlpha=1}
  dunAzHud(x,D);dunTipDraw(x,D,V);if(!D.sd)dunMini(x,D,D.cx0,D.cy);x.restore();dunIntro(x,D,V);
  if(D.dead){const k=Math.min(1,(D.dq||0)/1.2);x.fillStyle=`rgba(10,2,8,${.62*k})`;x.fillRect(0,0,VW,V);x.globalAlpha=k;x.fillStyle='#ff5a6a';x.font='700 40px Fredoka,system-ui';x.fillText('Sei caduto',VW/2,V*.34);x.globalAlpha=1}
  
  dunScareDraw(x,D,V);
  if(D.fade>0){x.fillStyle=`rgba(5,3,10,${D.fade})`;x.fillRect(0,0,VW,V)}
}
function dunDraw(D){
  const x=D.cx;if(!x)return;if(D.sd)return dSdDraw(D);if(D.bgN!==D.n||!D.bg){dunBg(D);D.bgN=D.n}
  const P=D.p,H=D.H,B=dBio(D),T=D.t;
  /* macchie e bruciature restano sul pavimento della stanza */
  if(D.bgx&&D.dc.length){const b=D.bgx;b.save();b.beginPath();b.rect(WM,WT,DW-2*WM,H-WB-WT);for(const q of D.pit)b.rect(q[0],q[1],q[2],q[3]);b.clip('evenodd');for(const d of D.dc.splice(0)){if(d.c=='crepa'){b.strokeStyle='rgba(0,0,0,.5)';b.lineWidth=1.6;for(let i=0;i<7;i++){let a=i*.9+dR(0,.4),u=d.x,v=d.y;b.beginPath();b.moveTo(u,v);for(let k=0;k<3;k++){a+=dR(-.5,.5);u+=Math.cos(a)*d.r/3;v+=Math.sin(a)*d.r/3;b.lineTo(u,v)}b.stroke()}continue}
    const dk=d.c=='#05030a';b.fillStyle=dk?d.c:dCol(d.c[0]=='#'&&d.c.length==7?d.c:'#777777',-.45);b.globalAlpha=dk?.3:.34;dEl(b,d.x,d.y,d.r,d.r*.55);for(let i=0;i<6;i++){const a=dR(0,6.3),r=d.r*dR(.8,1.5);dEl(b,d.x+Math.cos(a)*r,d.y+Math.sin(a)*r*.6,dR(1.5,d.r*.26+1.6),dR(1,d.r*.16+1.2))}b.globalAlpha=1}b.restore()}
  const V=dFh(D),tp=dTp(D),fb=V-dBi(D),cdt=Math.max(.001,Math.min(.05,T-(D._ct==null?T:D._ct)));D._ct=T;
  /* zoom sull'eroe: la vista segue in modo costante a qualunque velocità dello schermo e si sporge verso i nemici vicini */
  const tz=dunZoom(D);D.Z=D.Z==null||D.n!==D._zn?tz:D.Z+(tz-D.Z)*Math.min(1,cdt*3);D._zn=D.n;const Z=D.Z,vw=D.vw=VW/Z,vh=D.vh=(D.F?V:V-WB)/Z;let ax=0,ay=0,an=0;if(!D.clear&&!D.foc)for(const e of D.en){if(e.sp>0||!e.aw)continue;const d=Math.hypot(e.x-P.x,e.y-P.y);if(d<260){const w=1-d/300;ax+=(e.x-P.x)*w;ay+=(e.y-P.y)*w;an+=w}}
  const ks=1-Math.exp(-cdt*2.6);D.bx=(D.bx||0)+((an?Math.max(-46,Math.min(46,ax/an*.3)):0)+(P.svx||0)*.16-(D.bx||0))*ks;D.by=(D.by||0)+((an?Math.max(-56,Math.min(56,ay/an*.3)):0)+(P.svy||0)*.16-(D.by||0))*ks;
  const kc=1-Math.exp(-cdt*(D.foc?6:11)),tcy=Math.max(-tp/Z,Math.min(Math.max(-tp/Z,H-WB-fb/Z),(D.foc?D.foc.y:P.y+D.by)-(tp+(fb-tp)*.52)/Z)),tcx=Math.max(0,Math.min(Math.max(0,DW-vw),(D.foc?D.foc.x:P.x+D.bx)-vw/2));D.cy=D.cy==null?tcy:D.cy+(tcy-D.cy)*kc;D.cx0=D.cx0==null?tcx:D.cx0+(tcx-D.cx0)*kc;const cy=D.cy,cx0=D.cx0;
  x.setTransform(D.s,0,0,D.s,0,0);x.save();x.scale(Z,Z);x.translate(-cx0-(D.kx0||0),-cy-(D.ky0||0));
  /* telecamera: si stringe sul boss, sulla schivata perfetta e sull'ultimo colpo */
  const zt=D.foc?D.foc.z:D.slo>0?1.05:1;D.zm=(D.zm||1)+(zt-(D.zm||1))*.12;if(D.foc){D.zx=D.foc.x;D.zy=D.foc.y}else if(zt>1){D.zx=P.x;D.zy=P.y}if(D.zm>1.004){const cx=D.zx==null?P.x:D.zx,cy=D.zy==null?P.y:D.zy;x.translate(cx,cy);x.scale(D.zm,D.zm);x.translate(-cx,-cy)}
  if(D.shake>0&&!dunOp('noshk'))x.translate(Math.sin(D.t*47)*D.shake*3,Math.cos(D.t*53)*D.shake*3);
  x.fillStyle='#07050f';x.fillRect(cx0-14,cy-14,vw+28,V/Z+28);if(D.bg)dCrop(x,D.bg,D,cx0,cy,vw,V/Z);x.textAlign='center';x.textBaseline='middle';x.lineCap='round';x.lineJoin='round';
  /* porta, luce e torce */
  const o=D.door;
  for(const d of D.doors){const dx=d.x-DG;
    if(o>0){x.fillStyle=`rgba(255,214,120,${.5*o})`;dunRR(x,dx,6,DG*2,WT-5,5);x.fill();const g=x.createLinearGradient(0,WT,0,WT+100);g.addColorStop(0,`rgba(255,214,120,${.28*o})`);g.addColorStop(1,'rgba(255,214,120,0)');x.fillStyle=g;x.beginPath();x.moveTo(dx,WT);x.lineTo(dx+DG*2,WT);x.lineTo(dx+DG*2+26,WT+100);x.lineTo(dx-26,WT+100);x.fill()}
    x.globalAlpha=.45+.55*o;x.font='19px serif';x.fillText(DDOOR[d.k][0],d.x,WT/2+3);x.globalAlpha=1;
    if(o<1){x.strokeStyle='#8a8fa3';x.lineWidth=3;x.beginPath();for(let i=0;i<5;i++){const bx=dx+8+i*(DG*2-16)/4;x.moveTo(bx,7);x.lineTo(bx,7+(WT-8)*(1-o))}x.stroke()}
  }
  for(const tx of dTorch(D)){const f=1+.18*Math.sin(T*17+tx);x.fillStyle='rgba(255,160,40,.16)';dCi(x,tx,WT-19,16*f);x.fillStyle='#ff9f1c';dEl(x,tx,WT-20,4*f,7.5*f);x.fillStyle='#ffe08a';dEl(x,tx,WT-18.5,2,4)}
  dunLand(x,D);dunGround(x,D);dunTrapGround(x,D);dunAzGround(x,D);dunDread(x,D);dunScGround(x,D);
  /* luce morbida sotto eroe e nemici: si staccano dal pavimento */
  const hl=(u,v,r,c)=>{const g=x.createRadialGradient(u,v,2,u,v,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;dEl(x,u,v,r,r*.72)};if(!DLOW)for(const e of D.en)if(!(e.sp>0)&&e.x>cx0-60&&e.x<cx0+vw+60&&e.y>cy-60&&e.y<cy+vh+60)hl(e.x,e.y+4,e.r*2.3,e.el?'rgba(255,214,110,.26)':'rgba(255,150,150,.2)');hl(P.x,P.y+5,46,'rgba(210,225,255,.3)');
  /* piattaforme sospese */
  for(const q of D.pl){x.save();if(dunPlatDraw(x,q,T)){x.restore();continue}const a=q.x-q.w/2,b=q.y-q.h/2+Math.sin(T*2+q.ph)*1.2,on=P.spl===q;x.fillStyle=dCol(B[2],-.62);x.beginPath();x.moveTo(a+3,b+q.h-3);x.lineTo(a+q.w-3,b+q.h-3);x.lineTo(a+q.w-20,b+q.h+15);x.lineTo(a+q.w/2,b+q.h+22);x.lineTo(a+18,b+q.h+13);x.fill();x.fillStyle=dCol(B[2],-.35);dunRR(x,a,b+4,q.w,q.h,7);x.fill();dunRR(x,a,b,q.w,q.h-1,7);x.fillStyle=dCol(B[2],on?.22:.06);x.fill();x.strokeStyle=on?'#ffc933':dCol(B[2],.4);x.lineWidth=1.8;x.stroke();x.strokeStyle='rgba(0,0,0,.25)';x.lineWidth=1.2;x.beginPath();x.moveTo(a+q.w*.35,b+3);x.lineTo(a+q.w*.3,b+q.h-5);x.moveTo(a+q.w*.7,b+3);x.lineTo(a+q.w*.74,b+q.h-5);x.stroke();x.restore()}dunPlatTop(x,D);
  /* spuntoni */
  for(const q of D.spk){const [a,b,w,h]=q.b,k=q.up?1:q.wr?.28:0;x.fillStyle='rgba(0,0,0,.45)';dunRR(x,a,b,w,h,4);x.fill();x.strokeStyle=q.wr?`rgba(255,90,90,${.6+.4*Math.sin(T*24)})`:q.up?'#ff5a5a':'rgba(200,200,220,.28)';x.lineWidth=1.8;x.stroke();const nx=Math.round(w/17),ny=Math.round(h/17);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const cx=a+(i+.5)*w/nx,cy=b+(j+.5)*h/ny+4;x.fillStyle='#0a0714';dEl(x,cx,cy,4.4,2.4);if(k){x.fillStyle='#dfe6f5';x.beginPath();x.moveTo(cx-3.6,cy);x.lineTo(cx,cy-15*k);x.lineTo(cx+3.6,cy);x.fill();x.fillStyle='#8a94ad';x.beginPath();x.moveTo(cx,cy);x.lineTo(cx,cy-15*k);x.lineTo(cx+3.6,cy);x.fill()}}}
  /* meteore in arrivo e onde d'urto del boss */
  for(const m of D.mt){const pr=1-m.t/m.T;x.fillStyle=`rgba(255,60,50,${.12+.2*pr})`;dEl(x,m.x,m.y,m.r,m.r*.85);x.fillStyle=`rgba(255,90,60,${.35})`;dEl(x,m.x,m.y,m.r*pr,m.r*.85*pr);x.strokeStyle='rgba(255,110,80,.9)';x.lineWidth=2;x.beginPath();x.ellipse(m.x,m.y,m.r,m.r*.85,0,0,7);x.stroke()}
  for(const w of D.wv){const a=Math.max(0,1-w.r/520);x.strokeStyle=`rgba(255,120,60,${.35*a})`;x.lineWidth=20;x.beginPath();x.arc(w.x,w.y,w.r,0,7);x.stroke();x.strokeStyle=`rgba(255,226,150,${a})`;x.lineWidth=4;x.stroke()}
  /* segnali e ombre sul pavimento */
  for(const e of D.en){
    if(e.sp>0){const k=1-e.sp/.7;x.strokeStyle=`rgba(200,160,255,${.9-k*.5})`;x.lineWidth=2.5;x.beginPath();x.ellipse(e.x,e.y+e.r*.8,e.r*(1.7-k*.6),e.r*(.7-k*.25),0,0,7);x.stroke();continue}
    if(e.el){x.fillStyle=`rgba(255,201,51,${.22+.1*Math.sin(T*6)})`;dEl(x,e.x,e.y+e.r*.8,e.r*1.5,e.r*.6)}
    x.fillStyle='rgba(0,0,0,.36)';dEl(x,e.x,e.y+e.r*.85,e.r*(e.fly?.6:.85),e.r*(e.fly?.22:.32));
    if(e.tel==3){x.fillStyle=`rgba(255,70,50,${.2+.2*Math.abs(Math.sin(T*16))})`;dCi(x,e.x,e.y,62);x.strokeStyle='rgba(255,90,60,.9)';x.lineWidth=2;x.beginPath();x.arc(e.x,e.y,62,0,7);x.stroke()}
    else if(e.tel==2){const lk=e.t<=.32;x.strokeStyle=lk?'rgba(255,60,90,.95)':'rgba(255,60,90,.4)';x.lineWidth=lk?4:1.5;x.beginPath();x.moveTo(e.x,e.y);x.lineTo(e.x+e.cx*700,e.y+e.cy*700);x.stroke()}
    else if(e.tel&&(e.ai=='charge'||e.at=='charge')){x.strokeStyle='rgba(255,70,90,.3)';x.lineWidth=e.r*2;x.beginPath();x.moveTo(e.x,e.y);x.lineTo(e.x+e.cx*215,e.y+e.cy*215);x.stroke()}
    else if(e.tel&&(e.ai=='leap'||e.ai=='guard')){const q=e.ai=='leap'?.38:.5,l=95*(1-Math.max(0,e.t)/q);x.strokeStyle='rgba(255,70,90,.28)';x.lineWidth=e.r*1.7;x.beginPath();x.moveTo(e.x,e.y+4);x.lineTo(e.x+e.cx*l,e.y+4+e.cy*l);x.stroke()}
    else if(e.tel==4){x.strokeStyle=`rgba(79,240,168,${.6+.3*Math.sin(T*14)})`;x.lineWidth=2;x.beginPath();x.arc(e.x,e.y,e.r+9*(1-e.t/.7)+4,0,7);x.stroke()}
    else if(e.tel){x.strokeStyle='rgba(255,80,110,.85)';x.lineWidth=2;x.beginPath();x.arc(e.x,e.y,e.r+6+3*Math.sin(T*30),0,7);x.stroke()}
  }
  for(const z of D.zn){const a=Math.min(1,z.t*2)*Math.min(1,(z.T-z.t)*5+.3),c=z.k=='veleno'?['120,220,70','140,240,90']:z.k=='greco'?['200,190,50','255,140,40']:['255,120,40','255,200,80'],g=x.createRadialGradient(z.x,z.y,2,z.x,z.y,z.r);
    g.addColorStop(0,`rgba(${c[0]},${.42*a})`);g.addColorStop(.75,`rgba(${c[0]},${.26*a})`);g.addColorStop(1,`rgba(${c[0]},0)`);x.fillStyle=g;dEl(x,z.x,z.y,z.r,z.r*.82);x.strokeStyle=`rgba(${c[1]},${.5*a})`;x.lineWidth=1.5;x.beginPath();x.ellipse(z.x,z.y,z.r*.92,z.r*.75,0,0,7);x.stroke();
    for(let i=0;i<7;i++){const an=i*.9+z.x,d=(.25+.6*((i*37)%10)/10)*z.r,px=z.x+Math.cos(an)*d,py=z.y+Math.sin(an)*d*.8,k=(T*1.4+i*.37)%1;x.fillStyle=`rgba(${c[1]},${a*(1-k)})`;if(z.k=='veleno')dCi(x,px,py-k*14,2+k*3);else dEl(x,px,py-k*12,3*(1-k)+1,7*(1-k)+2)}}
  for(const l of D.lob){const pr=1-l.t/l.T;x.strokeStyle=`rgba(255,120,60,${.4+.5*pr})`;x.lineWidth=2;x.beginPath();x.ellipse(l.tx,l.ty,l.r*(.4+.6*pr),l.r*.8*(.4+.6*pr),0,0,7);x.stroke();x.fillStyle=`rgba(255,120,60,${.12*pr})`;dEl(x,l.tx,l.ty,l.r,l.r*.8)}
  for(const f of D.fx)if(f.k=='bo'){x.fillStyle=`rgba(0,0,0,${.35*f.t/.38})`;dEl(x,f.x,f.y+4,f.r*.8,f.r*.4)}
  x.fillStyle='rgba(0,0,0,.4)';if(D.fall<=0)dEl(x,P.x,P.y+12,12*(P.dash>0?.7:1),4.6*(P.dash>0?.7:1));for(const s of D.sh)dEl(x,s.x,s.y+9,s.r*.8,s.r*.3);for(const b of D.eb)dEl(x,b.x,b.y+9,5,2);for(const b of D.br)if(!(b.fl>0))dEl(x,b.x+2,b.y+9,b.r,5);
  if(D.lk&&!D.lk.dead){const e=D.lk,r=e.r+9+Math.sin(T*7)*1.5;x.strokeStyle='#ff4a6a';x.lineWidth=2.8;x.beginPath();for(let i=0;i<4;i++){const a=i*1.571+.785;x.moveTo(e.x+Math.cos(a-.32)*r,e.y+Math.sin(a-.32)*r);x.arc(e.x,e.y,r,a-.32,a+.32)}x.stroke()}
  if(D.tg&&!D.tg.dead&&!DWP[P.w].melee){const e=D.tg;x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=1.5;x.beginPath();for(let i=0;i<4;i++){const a=T*2+i*1.571;x.moveTo(e.x+Math.cos(a)*(e.r+5),e.y+Math.sin(a)*(e.r+5));x.arc(e.x,e.y,e.r+5,a,a+.6)}x.stroke()}
  /* tutto ciò che ha un'altezza, dal fondo verso chi guarda */
  const L=[];if(D.omb)L.push([D.omb.y+10,()=>dunDecoy(x,D.omb,T)]);if(D.cmp)L.push([D.cmp.y+10,()=>dunCmpDraw(x,D,T)]);dunTrail(x,D);
  for(const b of D.obs)if(b[4])if(b[5])L.push([b[1]+b[3]+.1,()=>dunCrackDraw(x,b)]);
  for(const b of D.obs)if(b[4])L.push([b[1]+b[3],()=>{const [a,c,w,h]=b,f=Math.min(26,h*.4),bot=c+h>=H-WB-4,yy=c-(c<=WT+2?0:14),top=h-(bot?0:f)+(c<=WT+2?0:14);x.fillStyle='rgba(0,0,0,.35)';if(!bot)x.fillRect(a+3,c+h,w-2,9);
    x.fillStyle=dCol(B[1],-.4);x.fillRect(a,yy,w,top);x.fillStyle='rgba(0,0,0,.2)';for(let j=0;j<top-8;j+=22)for(let i=(j/22%2)*13;i<w-10;i+=38)x.fillRect(a+6+i,yy+7+j,22,2);
    if(!bot){const y=c+h-f,g=x.createLinearGradient(0,y,0,y+f);g.addColorStop(0,dCol(B[1],.1));g.addColorStop(1,dCol(B[1],-.35));x.fillStyle=g;x.fillRect(a,y,w,f);x.fillStyle='rgba(0,0,0,.24)';for(let r=0;r<3;r++){x.fillRect(a,y+f*r/3,w,1.2);for(let k=(r%2)*13+7;k<w;k+=26)x.fillRect(a+k,y+f*r/3,1.2,f/3)}x.fillStyle=dCol(B[1],.45);x.fillRect(a,y-2.5,w,3)}
    x.strokeStyle=dCol(B[1],.32);x.lineWidth=2.4;x.strokeRect(a+1,yy+1,w-2,top-1)}]);
  else L.push([b[1]+b[3],()=>{const hh=16;x.fillStyle='rgba(0,0,0,.3)';dunRR(x,b[0]+5,b[1]+b[3]-4,b[2],9,4);x.fill();x.fillStyle=dCol(B[2],-.45);dunRR(x,b[0],b[1]+b[3]-hh-4,b[2],hh+4,5);x.fill();
    x.fillStyle='rgba(0,0,0,.2)';for(let k=b[0]+10;k<b[0]+b[2]-4;k+=14)x.fillRect(k,b[1]+b[3]-hh+2,1.2,hh-4);x.fillStyle=B[2];dunRR(x,b[0],b[1]-hh,b[2],b[3],6);x.fill();x.fillStyle=dCol(B[2],.28);dunRR(x,b[0]+3,b[1]-hh+3,b[2]-6,5,3);x.fill();x.strokeStyle=dCol(B[2],-.3);x.lineWidth=1;dunRR(x,b[0]+.5,b[1]-hh+.5,b[2]-1,b[3]-1,6);x.stroke();dunSkin(x,b,B,dZi(D),T,D)}]);
  for(const b of D.br)L.push([b.y+9,()=>dunObj(x,b,T,()=>{if(b.k=='cassa'){dunRR(x,b.x-12,b.y-11,24,22,2);dFS(x,'#8a5c2e',1.6);x.fillStyle='#b07c44';x.fillRect(b.x-12,b.y-13,24,6);x.strokeStyle='#5a3a1a';x.lineWidth=2.4;x.beginPath();x.moveTo(b.x-10,b.y-5);x.lineTo(b.x+10,b.y+9);x.moveTo(b.x+10,b.y-5);x.lineTo(b.x-10,b.y+9);x.stroke();return}
    const c=b.k=='gelo'?['#3f7fa8','#bfeaff']:b.k=='veleno'?['#3f6a2a','#a6f05a']:['#8a3a1f','#ffb02e'],hot=.5+.5*Math.sin(T*4+b.x);dLit(x,c[1],b.x,b.y-4,25,.25+.15*hot);dunRR(x,b.x-10,b.y-15,20,25,5);dFS(x,c[0],1.6);x.fillStyle='rgba(0,0,0,.4)';x.fillRect(b.x-10,b.y-9,20,2.5);x.fillRect(b.x-10,b.y+3,20,2.5);x.fillStyle=dCol(c[0],.35);dEl(x,b.x,b.y-15,10,4);x.fillStyle=c[1];if(b.k=='gelo'){x.save();x.translate(b.x,b.y-2);dStar(x,6,5.5,2,0);x.fill();x.restore()}else if(b.k=='veleno'){dCi(x,b.x-2,b.y-2,3);dCi(x,b.x+3,b.y-4,2);dCi(x,b.x+2,b.y+1,1.6)}else{x.beginPath();x.moveTo(b.x,b.y-8);x.quadraticCurveTo(b.x+6,b.y-1,b.x,b.y+2);x.quadraticCurveTo(b.x-6,b.y-1,b.x,b.y-8);x.fill()}if(b.fuse>=0&&Math.sin(T*(b.fuse<.35?34:18))>0){x.fillStyle='rgba(255,255,255,.7)';dunRR(x,b.x-10,b.y-19,20,29,4);x.fill()}})]);
  if(D.inc)for(const c of D.inc.L)L.push([c.y+8,()=>dunCandle(x,c,T)]);
  for(const it of D.it)if(!it.gone)L.push([it.y+10,()=>{if(it.k=='gab'||it.k=='fer')return dunBoIt(x,it,T,D);if(it.k=='san')return dunSanDraw(x,it,T);if(it.k=='pag')return dunSheetDraw(x,it,T);if(it.k=='patto')return dunPactDraw(x,it,T);const u=it.used;x.fillStyle='rgba(0,0,0,.35)';dEl(x,it.x,it.y+12,22,7);
    if(it.k=='chest'){x.fillStyle='#7a4f24';dunRR(x,it.x-17,it.y-8,34,20,3);x.fill();x.fillStyle='#ffc933';x.fillRect(it.x-17,it.y-1,34,3);x.fillRect(it.x-3,it.y-4,6,9);
      x.save();x.translate(it.x,it.y-8);if(u){x.rotate(-.5);x.translate(-6,-4)}x.fillStyle='#9a6a35';dunRR(x,-18,-11,36,12,5);x.fill();x.fillStyle='#ffc933';x.fillRect(-18,-3,36,2.5);x.restore();if(it.tee>0){x.fillStyle='#fff8e6';for(let i=0;i<6;i++){const q=it.x-14+i*5;x.beginPath();x.moveTo(q,it.y-7);x.lineTo(q+2.4,it.y-7+6*it.tee);x.lineTo(q+4.8,it.y-7);x.fill()}}if(!u){x.fillStyle=`rgba(255,201,51,${.25+.15*Math.sin(T*5)})`;dCi(x,it.x,it.y-6,28)}}
    else if(it.k=='orb')dunOrb(x,it,T);
    else if(it.k=='font'){x.fillStyle='#6f7388';dEl(x,it.x,it.y+2,24,11);x.fillStyle='#4a4e63';dEl(x,it.x,it.y+5,24,9);x.fillStyle=u?'#3a4a5a':'#4fc3f7';dEl(x,it.x,it.y,19,7.5);
      if(!u){x.fillStyle='rgba(255,255,255,.8)';for(let i=0;i<3;i++){const a=T*2+i*2.1;dCi(x,it.x+Math.cos(a)*10,it.y+Math.sin(a)*3,1.6)}x.fillStyle='#8fe0ff';dEl(x,it.x,it.y-10-Math.abs(Math.sin(T*4))*4,3,6);x.fillStyle=`rgba(79,240,168,${.18+.1*Math.sin(T*4)})`;dCi(x,it.x,it.y-4,30)}}
    else{x.fillStyle='#55597a';dunRR(x,it.x-15,it.y-4,30,16,3);x.fill();x.fillStyle='#7a7fa3';dunRR(x,it.x-17,it.y-9,34,8,3);x.fill();
      if(!u){x.font='22px serif';x.fillText(it.e,it.x,it.y-24+Math.sin(T*3+it.x)*3);x.font='700 11px system-ui';x.fillStyle='#fff';x.fillText(it.t,it.x,it.y+22);x.fillStyle=D.coins>=it.c?'#ffc933':'#ff8fa6';x.fillText('🪙 '+it.c,it.x,it.y+36)}}}]);
  for(const h of D.pk)L.push([h.y+4,()=>{const zz=4+Math.sin(T*5+h.x)*3;x.fillStyle='rgba(0,0,0,.3)';dEl(x,h.x,h.y+8,7,2.5);x.fillStyle='rgba(255,90,120,.25)';dCi(x,h.x,h.y-zz,12);x.font='17px serif';x.fillText('❤️',h.x,h.y-zz)}]);
  for(const e of D.en){const g=e.k=='boss'?130:60;if(e.x>cx0-g&&e.x<cx0+vw+g&&e.y>cy-g&&e.y<cy+vh+g*1.6)L.push([e.y+e.r,()=>dunFoe(x,D,e)])}L.push([P.y+P.r,()=>dunHero(x,D)]);
  for(const f of D.fx)if(f.k=='dd')L.push([f.y+f.e.r,()=>dunDeath(x,D,f)]);
  if(D.prN!==D.bg){D.prN=D.bg;D.prp=dunProps(D)}for(const p of D.prp)if(p.x>cx0-60&&p.x<cx0+vw+60&&p.y>cy-70&&p.y<cy+vh+90)L.push([p.y+8,()=>{x.globalAlpha=p.hang?.8:.7;dunProp(x,p,D,dZi(D),T);x.globalAlpha=1}]);
  for(const m of D.mt)if(m.t<.45||m.ice)L.push([m.y+20,()=>{if(m.ice){const pr=1-m.t/m.T,u=m.sx+(m.x-m.sx)*pr,v=m.sy+(m.y-m.sy)*pr-Math.sin(pr*Math.PI)*70;x.fillStyle='#fff';dCi(x,u,v-8,10);x.fillStyle='#cfe8fa';dCi(x,u-3,v-5,3.6);return}const h=m.t*620;x.strokeStyle='rgba(255,140,50,.5)';x.lineWidth=11;x.beginPath();x.moveTo(m.x,m.y-h-44);x.lineTo(m.x,m.y-h);x.stroke();dLit(x,'#ffb02e',m.x,m.y-h,24,1);x.fillStyle='#5a2a1a';dCi(x,m.x,m.y-h,9)}]);
  for(const s of D.sh)L.push([s.y+12,()=>dunShDraw(x,s,T)]);
  for(const l of D.lob){const pr=1-l.t/l.T,lx=l.x+(l.tx-l.x)*pr,ly=l.y+(l.ty-l.y)*pr-(l.k=='met'?0:Math.sin(pr*Math.PI)*48);L.push([l.ty+14,()=>{
    if(l.k=='met'){x.strokeStyle='rgba(255,150,60,.5)';x.lineWidth=12;x.beginPath();x.moveTo(lx,ly-46);x.lineTo(lx,ly);x.stroke();const g=x.createRadialGradient(lx,ly,2,lx,ly,20);g.addColorStop(0,'#fff');g.addColorStop(.4,'#ffb02e');g.addColorStop(1,'rgba(255,90,30,0)');x.fillStyle=g;dCi(x,lx,ly,20);x.fillStyle='#5a2a1a';dCi(x,lx,ly,8)}
    else{x.save();x.translate(lx,ly-6);x.rotate(pr*9);dunShape.bomba(x,T);x.restore()}}])}
  for(let i=0;i<P.orb;i++){const a=T*3.2+i*6.283/P.orb,ox=P.x+Math.cos(a)*42,oy=P.y+Math.sin(a)*42;L.push([oy+8,()=>{x.fillStyle='rgba(0,0,0,.3)';dEl(x,ox,oy+9,6,2.2);if(P.sun){dLit(x,'#ff8a2a',ox,oy-6,34,.8);x.save();x.translate(ox,oy-6);x.fillStyle='#ff9a2a';dStar(x,9,15,9,T*3);x.fill();x.restore();x.fillStyle='#ffe08a';dCi(x,ox,oy-6,8.5)}else{x.fillStyle='rgba(79,195,247,.35)';dCi(x,ox,oy-6,11);x.fillStyle='#8fe0ff';dCi(x,ox,oy-6,7)}x.fillStyle='#fff';dCi(x,ox-2,oy-8,2)}])}
  dunTall(x,D,L);dunTrapTall(x,D,L);if(P.ar)L.push([P.y+P.r+.5,()=>dunRelic(x,D)]);
  L.sort((a,b)=>a[0]-b[0]).forEach(o=>{if(o[0]>0&&o[0]<9000&&!o[2]&&(o[0]<cy-30||o[0]>cy+V+150))return;o[1]()});
  dunLight(x,D);if(D.F)dunOut(x,D,cx0,cy,vw,vh,B);dunDarkFx(x,D);dunBossDraw(x,D);dunAffDraw(x,D);dunAzDraw(x,D);dunCapDraw(x,D);dunCorDraw(x,D);
  if(o>=1)for(const d of D.doors){const yy=WT+14+Math.sin(T*6)*2;x.font='19px serif';x.fillStyle='#fff';x.fillText(DDOOR[d.k][0],d.x,WT/2+3);x.font='700 13px system-ui';x.lineWidth=3;x.strokeStyle='rgba(0,0,0,.75)';x.strokeText('▲ '+DDOOR[d.k][1].split(':')[0],d.x,yy);x.fillStyle='#ffd24a';x.fillText('▲ '+DDOOR[d.k][1].split(':')[0],d.x,yy)}
  /* effetti sopra a tutto */
  dunFxAll(x,D);
  for(const b of D.eb){x.fillStyle='#2a0414';dCi(x,b.x,b.y-7,b.r+3.4);x.fillStyle='#ff3358';dCi(x,b.x,b.y-7,b.r+1.6);x.fillStyle='#fff';dCi(x,b.x,b.y-7,b.r*.55)}
  dunNumAll(x,D);
  x.restore();
  dunView(x,D,cy,cx0);
  dunHudAll(x,D,V);
}
