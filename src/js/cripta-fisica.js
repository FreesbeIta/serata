/* =====================================================================
   🗡️ SOTTERRANEI — fisica di oggetti e mappe
   Tutto ciò che sta in D.br ha posizione, velocità, peso e attrito.
   cassa/fuoco/gelo/veleno: si spingono, si lanciano, si rompono all'urto
   palla:   masso tondo che rotola, rimbalza e investe
   colonna: tre colpi e crolla nella direzione in cui l'hai colpita
   molla:   respingente, rilancia chiunque e qualunque cosa
   D.obs con [5]: muro crepato, cede a massi, scoppi e lanci
   ===================================================================== */
const DPH={cassa:{m:1,f:2.6,e:.35},fuoco:{m:1.2,f:2,e:.4},gelo:{m:1.2,f:2,e:.4},veleno:{m:1.2,f:2,e:.4},palla:{m:3,f:.75,e:.78,r:16},colonna:{m:1e9,fix:1,r:14},molla:{m:1e9,fix:1,r:15}};
const dBar=k=>k=='fuoco'||k=='gelo'||k=='veleno';
function dunPlace(D,n,big){const H=D.H,put=(k,m,r)=>{for(let i=0;i<m;i++)for(let j=0;j<24;j++){const x=dR(WM+r+14,DW-WM-r-14),y=dR(WT+66,H-WB-96);if(dunIn(x,y,D.obs,r+16)||dunIn(x,y,D.pit,r+12)||dunIn(x,y,D.spk.map(s=>s.b),r)||dunOn(D,x,y)||Math.hypot(x-D.p.x,y-D.p.y)<80||D.br.some(b=>Math.hypot(b.x-x,b.y-y)<b.r+r+24)||(D.trp||[]).some(t=>Math.hypot(t.x-x,t.y-y)<60))continue;D.br.push({x,y,r,fuse:-1,k,vx:0,vy:0,hp:3});break}};
  const w=Math.min(3,Math.max(1,Math.round(big*.6)));put('palla',D.boss?1:w,16);if(n>=3)put('colonna',D.boss?2:w,14);if(n>=4)put('molla',D.boss?1:Math.min(2,w),15);
  if(!D.boss)for(const o of D.obs)if(o[4]&&o[2]*o[3]<9000&&o[1]>WT+30&&o[0]>WM+4&&o[0]+o[2]<DW-WM-4&&o[1]+o[3]<H-WB-10&&Math.random()<.45)o[5]=2}
/* dà una spinta: a = direzione, v = velocità */
function dunKick(D,b,a,v,lit){if(b.dead||b.fl>0)return;if(b.k=='molla'){b.sq=1;return}if(b.k=='colonna'){dunTopple(D,b,a);return}
  const k=b.k=='palla'?.8:1;b.vx=Math.cos(a)*v*k;b.vy=Math.sin(a)*v*k;b.own=1;b.hs=[];if(lit&&dBar(b.k)&&b.fuse<0)b.fuse=1;dunSfx('hit')}
function dunTopple(D,b,a){if(b.top||b.sk>0)return;b.sk=.18;b.sh=.3;b.hp--;dunPart(D,b.x,b.y-14,'#b9b0cf',6,110);dunSfx('hit');if(b.hp>0)return;b.top=.42;b.a=a;D.shake=Math.max(D.shake,.2)}
/* pezzi che saltano, rimbalzano a terra e si fermano */
function dunBits(D,x,y,c,n,v){for(let i=0;i<n&&D.fx.filter(f=>f.k=='pz').length<36;i++){const a=Math.random()*6.283,s=dR(.3,1)*(v||120);D.fx.push({k:'pz',x,y,z:dR(4,14),vx:Math.cos(a)*s,vy:Math.sin(a)*s*.7,vz:dR(70,190),r:Math.random()*6,vr:dR(-12,12),t:dR(.8,1.3),c,w:dR(3,8),h:dR(2,4)})}}
function dunCrate(D,b){if(b.dead)return;const P=D.p,c=1+Math.floor(Math.random()*3);b.dead=1;D.coins+=c*P.coin;for(let i=0;i<c;i++)D.fx.push({k:'c',x:b.x,y:b.y,vx:dR(-120,120),vy:dR(-160,-40),t:1});dunBits(D,b.x,b.y,'#a9743a',7);if(Math.random()<.12)D.pk.push({x:b.x,y:b.y});dunSfx('hit')}
/* muro crepato colpito */
function dunCrack(D,o,m){if(!o||!o[5]||o._t>D.t)return false;o._t=D.t+.2;o[5]-=m||1;dunBits(D,o[0]+o[2]/2,o[1]+o[3]/2,'#8d84a8',4);if(o[5]>0)return false;
  D.obs.splice(D.obs.indexOf(o),1);D.gk=null;D.fw=null;D.mmN=null;D.shake=Math.max(D.shake,.4);dunSfx('boom');for(let i=0;i<4;i++)dunBits(D,o[0]+dR(0,o[2]),o[1]+dR(0,o[3]),['#8d84a8','#6a6288'][i%2],4,160);if(Math.random()<.35)D.pk.push({x:o[0]+o[2]/2,y:o[1]+o[3]/2});return true}
/* urto forte: chi si rompe si rompe */
function dunCrash(D,b,v){if(b.k=='cassa')dunCrate(D,b);else if(dBar(b.k))b.fuse=.001;else{D.shake=Math.max(D.shake,Math.min(.3,v/1600));dunSfx('fin')}}
/* colpo d'arma o proiettile sugli oggetti: li lancia, non li cancella */
function dunHitObj(D,x,y,r,a){let n=false;for(const b of D.br){if(b.dead||b.fl>0||b.k=='molla'||Math.hypot(b.x-x,b.y-y)>=r+b.r)continue;if(b.hk>D.t)continue;b.hk=D.t+.25;if(b.k!='palla'&&b.k!='colonna')n=true;
    if(b.k=='cassa'&&--b.hp<=1&&Math.hypot(b.vx,b.vy)<60){dunCrate(D,b);continue}dunKick(D,b,a,430,1)}
  for(const o of D.obs.slice())if(o[5]&&r>12&&x>o[0]-r*.5&&x<o[0]+o[2]+r*.5&&y>o[1]-r*.5&&y<o[1]+o[3]+r*.5)dunCrack(D,o,.5);return n}
/* onda d'urto: spinge via tutto */
function dunBlast(D,x,y,r){for(const b of D.br){if(b.dead)continue;const d=Math.hypot(b.x-x,b.y-y);if(d>r*1.7+b.r)continue;const a=Math.atan2(b.y-y,b.x-x);if(b.k=='palla'||d>=r+b.r)dunKick(D,b,a,360*(1.2-d/(r*1.9+b.r)));else if(b.k=='colonna'){b.hp=Math.min(b.hp,2);b.sk=0;dunTopple(D,b,a);b.sk=0;dunTopple(D,b,a)}}
  for(const o of D.obs.slice())if(o[5]&&Math.hypot(Math.max(o[0],Math.min(x,o[0]+o[2]))-x,Math.max(o[1],Math.min(y,o[1]+o[3]))-y)<r)dunCrack(D,o,2);
  for(const f of D.fx)if(f.k=='pz'){const d=Math.hypot(f.x-x,f.y-y)||1;if(d<r*1.4){f.vx+=(f.x-x)/d*160;f.vy+=(f.y-y)/d*110;f.vz+=90}}}
function dunPhys(D,dt){const P=D.p,H=D.H;
  for(const b of D.br){if(b.dead)continue;const K=DPH[b.k];if(b.vx==null){b.vx=b.vy=0;b.hp=b.hp||3}b.sk=Math.max(0,(b.sk||0)-dt);b.sh=Math.max(0,(b.sh||0)-dt);b.sq=Math.max(0,(b.sq||0)-dt*4);
    if(b.fl>0){b.fl-=dt;if(b.fl<=0)b.dead=1;continue} // sta cadendo nel vuoto
    if(b.top>0){if((b.top-=dt)<=0){const L=118,cx=Math.cos(b.a),cy=Math.sin(b.a);b.dead=1;D.shake=Math.max(D.shake,.5);dunSfx('boom');for(let i=1;i<6;i++)dunBits(D,b.x+cx*L*i/5,b.y+cy*L*i/5,i%2?'#a79fc0':'#7d7598',3,90);
        if(D.dc.length<30)D.dc.push({x:b.x+cx*70,y:b.y+cy*70,r:26,c:'crepa'});const on=(o,g)=>{const dx=o.x-b.x,dy=o.y-b.y,l=dx*cx+dy*cy;return l>0&&l<L+10&&Math.abs(dx*cy-dy*cx)<g};
        for(const e of D.en)if(!e.dead&&e.sp<=0&&on(e,e.r+17)){dunHit(D,e,Math.max(dunAD(P,4),30*dunHpS(D.n)),b.a,0,220);if(!e.dead)e.stn=Math.max(e.stn,e.k=='boss'?.5:1.1)}
        for(const q of D.br)if(q!==b&&!q.dead&&on(q,q.r+15)){if(q.k=='cassa')dunCrate(D,q);else if(dBar(q.k))q.fuse=.01;else dunKick(D,q,b.a,300)}for(const o of D.obs.slice())if(o[5]&&[.4,.7,1].some(t=>dunIn(b.x+cx*L*t,b.y+cy*L*t,[o],10)))dunCrack(D,o,2)}continue}
    if(K.fix)continue;
    let v=Math.hypot(b.vx,b.vy);if(v>3){const n=Math.max(1,Math.ceil(v*dt/9));for(let i=0;i<n&&!b.dead;i++){b.x+=b.vx*dt/n;b.y+=b.vy*dt/n;let nx=0,ny=0,ob=null;
        if(b.x<WM+b.r){b.x=WM+b.r;nx=1}else if(b.x>DW-WM-b.r){b.x=DW-WM-b.r;nx=-1}if(b.y<WT+b.r-2){b.y=WT+b.r-2;ny=1}else if(b.y>H-WB-b.r){b.y=H-WB-b.r;ny=-1}
        for(const o of D.obs){const cx=Math.max(o[0],Math.min(b.x,o[0]+o[2])),cy=Math.max(o[1],Math.min(b.y,o[1]+o[3])),dx=b.x-cx,dy=b.y-cy,d=Math.hypot(dx,dy);if(d<b.r){if(d>.01){nx=dx/d;ny=dy/d;b.x=cx+nx*b.r;b.y=cy+ny*b.r}else{b.x-=b.vx*dt;b.y-=b.vy*dt;nx=-b.vx/v;ny=-b.vy/v}ob=o}}
        const m=Math.hypot(nx,ny);if(m){nx/=m;ny/=m;const vn=b.vx*nx+b.vy*ny;if(vn<0){b.vx-=(1+K.e)*vn*nx;b.vy-=(1+K.e)*vn*ny;if(-vn>170){if(ob)dunCrack(D,ob,b.k=='palla'?2:1);dunCrash(D,b,-vn)}}}}
      const tr=(dunOn(D,b.x,b.y)||{}).k,f=Math.exp(-(tr=='ghiaccio'?.25:tr=='acqua'||tr=='rovi'?5:K.f)*dt);b.vx*=f;b.vy*=f;b.rot=(b.rot||0)+Math.hypot(b.vx,b.vy)*dt/b.r;if(tr=='lava'&&b.k=='fuoco'&&b.fuse<0)b.fuse=.3;v=Math.hypot(b.vx,b.vy);if(v<8)b.vx=b.vy=0;
      if(!b.dead&&D.pit.length&&dunIn(b.x,b.y,D.pit,-4)){b.fl=.45;continue}}
    if(b.dead)continue;
    for(const e of D.en){if(e.dead||e.sp>0||e.fly&&v<110)continue;const dx=e.x-b.x,dy=e.y-b.y,d=Math.hypot(dx,dy)||1,o=e.r+b.r-d;if(o<=0)continue;
      if(v>110&&b.own){if((b.hs=b.hs||[]).includes(e))continue;b.hs.push(e);const a=Math.atan2(b.vy,b.vx);dunHit(D,e,Math.max(dunAD(P,(.9+v/260)*(b.k=='palla'?1.7:1)),10*dunHpS(D.n)),a,0,v*.8);if(!e.dead&&e.k!='boss')e.stn=Math.max(e.stn,.45);D.phk=(D.phk||0)+1;
        if(b.k=='palla'){b.vx*=.82;b.vy*=.82}else dunCrash(D,b,v);if(b.dead||b.fuse>=0&&b.fuse<.01)break}
      else if(!e.fly){b.x-=dx/d*o*(b.k=='palla'?.35:.7);b.y-=dy/d*o*(b.k=='palla'?.35:.7)}}
    if(v<30)b.hs=null}
  /* oggetti fra loro: si passano la spinta */
  const L=D.br.filter(b=>!b.dead&&!(b.fl>0)&&!(b.top>0));for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,o=a.r+b.r-d;if(o<=0)continue;const A=DPH[a.k],B=DPH[b.k];if(A.fix&&B.fix)continue;const nx=dx/d,ny=dy/d,ia=A.fix?0:1/A.m,ib=B.fix?0:1/B.m,s=ia+ib;a.x-=nx*o*ia/s;a.y-=ny*o*ia/s;b.x+=nx*o*ib/s;b.y+=ny*o*ib/s;
    const rv=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;if(rv<=0)continue;const sp=a.k=='molla'||b.k=='molla',J=(1+(sp?1.15:.6))*rv/s;a.vx-=J*ia*nx;a.vy-=J*ia*ny;b.vx+=J*ib*nx;b.vy+=J*ib*ny;if(a.own||b.own)a.own=b.own=1;if(sp){(a.k=='molla'?a:b).sq=1;dunSfx('da');continue}
    if(rv>190)for(const [q,z] of [[a,-1],[b,1]]){if(q.k=='colonna')dunTopple(D,q,Math.atan2(ny*z,nx*z));else if(q.k!='palla')dunCrash(D,q,rv)}}
  /* l'eroe: cammina e sposta, scatta e calcia */
  if(D.fall<=0)for(const b of D.br){if(b.dead||b.fl>0||b.top>0)continue;const K=DPH[b.k],dx=b.x-P.x,dy=b.y-P.y,d=Math.hypot(dx,dy)||1,o=b.r+P.r-2-d;if(o<=0)continue;const nx=dx/d,ny=dy/d;
    if(b.k=='molla'){b.sq=1;P.x-=nx*o;P.y-=ny*o;P.dash=0;P.jq=null;P.vx=-nx*620;P.vy=-ny*620;P.boing=.28;dunSfx('da');continue}
    if(P.dash>0&&b.kd!==P.did){b.kd=P.did;dunKick(D,b,Math.atan2(P.fy+ny*.35,P.fx+nx*.35),P.sc=='toro'?980:540,1);D.shake=Math.max(D.shake,.12);if(typeof vib=='function'&&!DMUTE&&!dunOp('novib'))vib(12);continue}
    if(P.dash>0)continue;const h=K.fix?0:b.k=='palla'?.45:.75;b.x+=nx*o*h;b.y+=ny*o*h;P.x-=nx*o*(1-h);P.y-=ny*o*(1-h);if(!K.fix){const w=P.vx*nx+P.vy*ny;if(w>0){const u=b.vx*nx+b.vy*ny,t=w*(b.k=='palla'?.9:.6);if(u<t){b.vx+=nx*(t-u);b.vy+=ny*(t-u)}}dunPush(b,D.obs);b.x=Math.max(WM+b.r,Math.min(DW-WM-b.r,b.x));b.y=Math.max(WT+b.r-2,Math.min(H-WB-b.r,b.y))}}
  dunPush(P,D.obs);P.x=Math.max(WM+P.r,Math.min(DW-WM-P.r,P.x));
  /* nemici: colonne e molle li fermano, e chi vola via travolge gli altri */
  for(const e of D.en){if(e.dead||e.sp>0||e.fly)continue;for(const b of D.br)if(DPH[b.k].fix&&!b.dead&&!(b.top>0)){const dx=e.x-b.x,dy=e.y-b.y,d=Math.hypot(dx,dy)||1,o=e.r+b.r-d;if(o<=0)continue;e.x+=dx/d*o;e.y+=dy/d*o;
        const v=Math.hypot(e.kx||0,e.ky||0);if(b.k=='molla'){b.sq=1;if(e.k!='boss'){e.kx=dx/d*Math.max(330,v*1.15);e.ky=dy/d*Math.max(330,v*1.15);e.kt=.4;e.stn=Math.max(e.stn,.3)}}else if(v>200&&e.kt>0){dunTopple(D,b,Math.atan2(e.ky,e.kx));dunHit(D,e,dunAD(P,.8),0);e.kx*=-.3;e.ky*=-.3}else if(e.k=='boss'||e.at=='charge'&&e.st==2)dunTopple(D,b,Math.atan2(-dy,-dx))}
    if(e.kt>0&&!e.dead){const v=Math.hypot(e.kx,e.ky);if(v>190)for(const q of D.en)if(q!==e&&!q.dead&&q.sp<=0&&q.k!='boss'&&!(q.bk0>D.t)&&Math.hypot(q.x-e.x,q.y-e.y)<q.r+e.r){q.bk0=e.bk0=D.t+.5;const a=Math.atan2(e.ky,e.kx);q.kx=Math.cos(a)*v*.8;q.ky=Math.sin(a)*v*.8;q.kt=.4;e.kx*=.35;e.ky*=.35;dunHit(D,q,dunAD(P,.6),a);break}}}
  /* i colpi nemici si fermano sugli oggetti: sono un riparo */
  for(const s of D.eb)if(!s.dead)for(const b of D.br)if(!b.dead&&!(b.fl>0)&&b.k!='molla'&&Math.hypot(b.x-s.x,b.y-s.y)<b.r+s.r-2){s.dead=1;if(dBar(b.k)&&b.fuse<0)b.fuse=.35;else if(b.k!='palla')b.sh=.2;dunPart(D,s.x,s.y,'#ff8fa6',4,80);break}
  for(const f of D.fx)if(f.k=='pz'){f.vz-=560*dt;f.z+=f.vz*dt;if(f.z<0){f.z=0;f.vz=Math.abs(f.vz)>40?-f.vz*.45:0;f.vx*=.6;f.vy*=.6;f.vr*=.5}f.x+=f.vx*dt;f.y+=f.vy*dt;f.r+=f.vr*dt;if(f.x<WM||f.x>DW-WM){f.vx*=-.6;f.x=Math.max(WM,Math.min(DW-WM,f.x))}}}
/* ---------- Disegno ---------- */
function dunObj(x,b,T,old){const v=Math.hypot(b.vx||0,b.vy||0),sh=b.sh>0?Math.sin(T*70)*2*b.sh*5:0;x.save();x.translate(b.x+sh,b.y);
  if(b.fl>0){const k=b.fl/.45;x.globalAlpha=k;x.translate(0,(1-k)*16);x.scale(k,k);x.rotate((1-k)*3)}
  if(b.k=='palla'){const r=b.r,g=x.createRadialGradient(-5,-10,2,0,-4,r+2);g.addColorStop(0,'#d8d0e8');g.addColorStop(.55,'#8f86a8');g.addColorStop(1,'#4c4464');x.beginPath();x.arc(0,-4,r,0,7);x.fillStyle=g;x.fill();x.strokeStyle=DINK;x.lineWidth=1.8;x.stroke();x.save();x.beginPath();x.arc(0,-4,r-1,0,7);x.clip();x.translate(0,-4);const a=v>8?Math.atan2(b.vy,b.vx):b.ra||0;b.ra=a;x.rotate(a);const q=((b.rot||0)%6.283);x.strokeStyle='rgba(30,22,50,.55)';x.lineWidth=2;for(let i=0;i<4;i++){const u=Math.cos(q+i*1.571),vis=Math.sin(q+i*1.571);if(vis<-.1)continue;x.beginPath();x.ellipse(u*r*.8,((i%2)*2-1)*4,3.4*Math.max(.25,vis),4.6,0,0,7);x.stroke()}x.restore()}
  else if(b.k=='colonna'){if(b.top>0){const k=1-b.top/.42,L=118*k*k;x.rotate(b.a);dunRR(x,-10,-10-(1-k)*8,20+L*.9,20,4);dFS(x,'#a79fc0',1.8);x.fillStyle='rgba(30,20,50,.35)';for(let i=1;i<4;i++)x.fillRect(i*(20+L*.9)/4-10,-10-(1-k)*8,2,20)}
    else{const h=46;dunRR(x,-14,-4,28,12,3);dFS(x,'#7d7598',1.6);const g=x.createLinearGradient(-10,0,10,0);g.addColorStop(0,'#c9c1de');g.addColorStop(.5,'#a49bbf');g.addColorStop(1,'#665e82');x.beginPath();x.rect(-9.5,-h,19,h-2);dFS(x,g,1.6);x.strokeStyle='rgba(30,20,50,.3)';x.lineWidth=1.4;x.beginPath();for(const u of [-4,0,4]){x.moveTo(u,-h+3);x.lineTo(u,-6)}x.stroke();dunRR(x,-13,-h-8,26,10,3);dFS(x,'#b9b0cf',1.6);if(b.hp<3){x.strokeStyle='#1a1228';x.lineWidth=1.8;x.beginPath();x.moveTo(-9,-h+12);x.lineTo(-2,-h+18);x.lineTo(-5,-h+25);x.lineTo(3,-h+30);if(b.hp<2){x.moveTo(9,-h+7);x.lineTo(2,-h+13);x.lineTo(6,-h+22);x.moveTo(-9,-14);x.lineTo(0,-18);x.lineTo(9,-12)}x.stroke()}}}
  else if(b.k=='molla'){const s=b.sq||0,w=Math.sin(s*12)*s*.22;dunRR(x,-7,-4,14,12,4);dFS(x,'#e9dcc8',1.5);x.translate(0,-6);x.scale(1+w+s*.12,1-w-s*.12);x.beginPath();x.moveTo(-17,0);x.quadraticCurveTo(-16,-17,0,-17);x.quadraticCurveTo(16,-17,17,0);x.quadraticCurveTo(0,6,-17,0);x.closePath();dFS(x,'#2fc9a4',1.8);x.fillStyle='#c8fff0';dEl(x,-6,-9,3.4,2.4);dEl(x,4,-12,2.6,1.8);dEl(x,9,-5,2.8,2);x.strokeStyle='rgba(200,255,240,.8)';x.lineWidth=1.6;x.beginPath();x.moveTo(-14,-.5);x.quadraticCurveTo(0,4.6,14,-.5);x.stroke()}
  else{if(v>30)x.rotate((b.rot||0)*(b.vx<0?-1:1)*.7);x.translate(-b.x,-b.y);old()}x.restore()}
function dunCrackDraw(x,b){if(!b[5])return;const [a,c,w,h]=b,yy=c-14;x.save();x.beginPath();x.rect(a,yy,w,h+14);x.clip();x.strokeStyle='rgba(12,6,22,.75)';x.lineWidth=2;const mx=a+w/2,my=yy+h/2;x.beginPath();x.moveTo(mx-w*.34,my-h*.3);x.lineTo(mx-w*.12,my-2);x.lineTo(mx+w*.05,my+h*.1);x.lineTo(mx+w*.3,my+h*.44);x.moveTo(mx-w*.12,my-2);x.lineTo(mx-w*.2,my+h*.4);x.moveTo(mx+w*.05,my+h*.1);x.lineTo(mx+w*.24,my-h*.34);x.stroke();x.strokeStyle='rgba(255,255,255,.16)';x.lineWidth=1;x.translate(1.4,1.4);x.stroke();x.restore()}
const dunBit=(x,f)=>{x.save();x.globalAlpha=Math.min(1,f.t/.35);x.fillStyle='rgba(0,0,0,.3)';dEl(x,f.x,f.y+2,f.w*.5,1.6);x.translate(f.x,f.y-f.z);x.rotate(f.r);x.fillStyle=f.c;x.fillRect(-f.w/2,-f.h/2,f.w,f.h);x.restore()};
