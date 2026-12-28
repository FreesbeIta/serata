/* =====================================================================
   🗡️ SOTTERRANEI — mosse uniche dei guardiani, élite con carattere,
   traversate varie, sfida del giorno, prossimi obiettivi
   ===================================================================== */
/* ---------- Guardiani: una mossa tutta loro, poi restano scoperti ---------- */
['mazza','gorgo','soffio','ombre','raggi'].forEach((k,i)=>{DBS[i][2]=[DBS[i][2][0],k,...DBS[i][2].slice(1),k]});
const DBA={mazza:.95,gorgo:2.3,soffio:2,ombre:2.7,raggi:3.4};
function dunBossGo(D,e,ux,uy){const P=D.p;if(!(e.at in DBA))return false;e.t=DBA[e.at];e.bk0=0;e.ba=Math.atan2(uy,ux);e.bt=0;
  if(e.at=='mazza'){const x=Math.max(50,Math.min(DW-50,P.x+(P.svx||0)*.25)),y=Math.max(WT+50,Math.min(D.H-WB-50,P.y+(P.svy||0)*.25));e.lp=[e.x,e.y,x,y];D.mt.push({x,y,t:e.t,T:e.t,r:64,dmg:e.dmg*1.3})}
  if(e.at=='soffio'){e.bs=Math.random()<.5?1:-1;e.ba-=e.bs*1}
  return true}
function dunBossDo(D,e,ux,uy,d,dt){const P=D.p,hit=(m)=>{if(D.fall>0)return;if(P.inv<=0)dunHurt(D,e.dmg*m,e);else if(P.dw>0)dunPerf(D)};e.bt+=dt;
  if(e.at=='mazza'){const k=Math.min(1,e.bt/DBA.mazza),L=e.lp;e.x=L[0]+(L[2]-L[0])*k;e.y=L[1]+(L[3]-L[1])*k;e.lz=Math.sin(k*Math.PI)*90}
  else if(e.at=='gorgo'){if(D.fall<=0&&P.dash<=0){const f=Math.min(1,e.bt*2)*(e.p2?100:82);P.x+=(e.x-P.x)/d*f*dt;P.y+=(e.y-P.y)/d*f*dt}if((e.bk0-=dt)<=0){e.bk0=.55;for(let i=0;i<5;i++)dunEb(D,e,e.bt*1.4+i*1.257,105)}}
  else if(e.at=='soffio'){if(e.bt>.45){e.ba+=e.bs*1.25*dt*(e.p2?1.25:1);let q=Math.atan2(P.y-e.y,P.x-e.x)-e.ba;q=Math.atan2(Math.sin(q),Math.cos(q));if(d<215&&Math.abs(q)<.3)hit(.9)}}
  else if(e.at=='ombre'){const w=.9,i=Math.floor(e.bt/w);if(e.bk0!==i+1&&i<3){e.bk0=i+1;const a=Math.random()*6.28;e.nx=Math.max(50,Math.min(DW-50,P.x+Math.cos(a)*78));e.ny=Math.max(WT+45,Math.min(D.H-WB-45,P.y+Math.sin(a)*78));e.jp=0}if(!e.jp&&e.bt-i*w>.5&&i<3){e.jp=1;D.fx.push({k:'pf',x:e.x,y:e.y,t:.3},{k:'rg',x:e.nx,y:e.ny,r:60,t:.3,c:'#ff4a6e'});e.x=e.nx;e.y=e.ny;dunSfx('da');for(let j=0;j<(e.p2?10:7);j++)dunEb(D,e,j*6.283/(e.p2?10:7)+i,130)}}
  else if(e.at=='raggi'){if(e.bt>.8){e.ba+=dt*(e.p2?.72:.55);for(let i=0;i<4;i++){const a=e.ba+i*1.571,l=(P.x-e.x)*Math.cos(a)+(P.y-e.y)*Math.sin(a),q=Math.abs((P.x-e.x)*Math.sin(a)-(P.y-e.y)*Math.cos(a));if(l>e.r&&q<P.r+4){hit(.9);break}}}}
  if(e.t<=0){e.lz=0;if(e.at=='mazza'){D.wv.push({x:e.x,y:e.y,r:20,dmg:e.dmg*.8,m:230});D.shake=.6;dunSfx('boom')}
    e.st=0;e.t=1;e.vul=1.7;e.stn=1.5;dunSay(D,e.x,e.y-e.r-16,'Scoperto!','#ffd24a');return}}
function dunBossDraw(x,D){const T=D.t;for(const e of D.en){if(e.k!='boss'||e.dead)continue;if(e.st!=2)continue;
  if(e.at=='gorgo'){x.lineWidth=3;for(let i=0;i<5;i++){const r=230-((T*110+i*46)%230);x.strokeStyle=`rgba(110,200,255,${.5*(1-r/230)+.08})`;x.beginPath();x.arc(e.x,e.y,r+20,T*2+i,T*2+i+4.2);x.stroke()}}
  else if(e.at=='soffio'){const on=e.bt>.45,L=215;x.save();x.translate(e.x,e.y-6);x.rotate(e.ba);const g=x.createRadialGradient(0,0,20,0,0,L);g.addColorStop(0,on?'rgba(255,240,170,.95)':'rgba(255,80,50,.3)');g.addColorStop(.5,on?'rgba(255,140,40,.75)':'rgba(255,80,50,.22)');g.addColorStop(1,'rgba(255,60,20,.05)');x.fillStyle=g;x.beginPath();x.moveTo(0,0);x.arc(0,0,L,-.3,.3);x.closePath();x.fill();if(on)for(let i=0;i<9;i++){const q=(T*2.4+i*.11)%1;x.fillStyle=`rgba(255,220,120,${1-q})`;dCi(x,q*L,Math.sin(i*5+T*6)*q*50,7*(1-q)+2)}x.restore()}
  else if(e.at=='ombre'&&!e.jp&&e.nx){const p=(e.bt%.9)/.5;x.fillStyle=`rgba(255,50,90,${.16+.2*p})`;dEl(x,e.nx,e.ny,34*p+10,26*p+8);x.strokeStyle='#ff4a6e';x.lineWidth=2;x.beginPath();x.ellipse(e.nx,e.ny,44,33,0,0,7);x.stroke()}
  else if(e.at=='raggi'){const on=e.bt>.8;for(let i=0;i<4;i++){const a=e.ba+i*1.571,cx=Math.cos(a),cy=Math.sin(a);x.lineCap='round';x.beginPath();x.moveTo(e.x+cx*e.r,e.y+cy*e.r);x.lineTo(e.x+cx*900,e.y+cy*900);x.strokeStyle=on?'rgba(190,90,255,.4)':'rgba(255,60,90,.35)';x.lineWidth=on?17:3;x.stroke();if(on){x.strokeStyle='#fbeaff';x.lineWidth=5;x.stroke()}}}}}
/* ---------- Élite: ognuna ha un carattere, scritto sopra la testa ---------- */
const DAF={corazza:['Corazzato','#9fb8ff'],fulmine:['Fulmineo','#ffe45a'],bomba:['Esplosivo','#ff8a3a'],gemello:['Gemello','#8be04e'],vampiro:['Vampiro','#ff5a7d'],signore:['Signore','#c77dff']};
function dunAff(D,e){if(!e.el||e.k=='totem'||D.n<4)return e;e.af=pick(Object.keys(DAF));if(e.af=='corazza')e.ap=5;if(e.af=='fulmine')e.spd*=1.45;if(e.af=='signore')e.r*=1.1;return e}
function dunAffDmg(D,e,dmg,src){if(e.vul>0)dmg*=1.35;if(e.ap>0&&src){e.ap--;dmg*=.25;if(!e.ap){dunSay(D,e.x,e.y-e.r-12,'Corazza rotta!','#9fb8ff');dunPart(D,e.x,e.y,'#cfd8ff',14,190);dunSfx('fin');e.stn=Math.max(e.stn,.7)}}
  if(e.af=='vampiro')e.vt=2.2;if(e.af!='signore'&&D.en.some(o=>o.af=='signore'&&!o.dead&&o.sp<=0&&Math.hypot(o.x-e.x,o.y-e.y)<135))dmg*=.55;return dmg}
function dunAffDie(D,e){if(e.af=='bomba')D.mt.push({x:e.x,y:e.y,t:1,T:1,r:76,dmg:e.dmg*1.3});if(e.af=='gemello')for(const s of [-1,1]){const m=dunMk(D,e.k,Math.max(30,Math.min(DW-30,e.x+s*22)),e.y);m.sp=.35;m.aw=1;m.hp=m.max=Math.round(m.max*.6);D.en.push(m)}}
function dunAffDraw(x,D){x.textAlign='center';x.textBaseline='middle';for(const e of D.en){if(!e.af||e.dead||e.sp>0||!e.aw)continue;const c=DAF[e.af][1];if(e.af=='signore'){x.strokeStyle=`rgba(199,125,255,${.28+.1*Math.sin(D.t*3)})`;x.lineWidth=2.5;x.beginPath();x.ellipse(e.x,e.y+4,135,97,0,0,7);x.stroke()}if(e.ap>0){x.strokeStyle=c;x.lineWidth=2.6;for(let i=0;i<e.ap;i++){const a=-1.571+i*1.257;x.beginPath();x.arc(e.x,e.y-2,e.r+8,a+.12,a+1.13);x.stroke()}}
  x.font='700 10.5px Fredoka,system-ui';x.lineWidth=3;x.strokeStyle='rgba(10,5,20,.9)';const y=e.y-e.r-25;x.strokeText(DAF[e.af][0],e.x,y);x.fillStyle=c;x.fillText(DAF[e.af][0],e.x,y)}}
/* ---------- Traversate: quattro percorsi ---------- */
const DTV={mobili:'🌉 Salta con lo scatto 💨',crolla:'🌉 Non fermarti: crollano!',ruote:'🌉 Le pietre girano: scegli il momento',seghe:'🌉 Occhio alle seghe'};
function dunCross(D,L,y1,m,n){const k=D.tv=pick(Object.keys(DTV));D.pl=Array.from({length:m},(_,i)=>{const s=i%2?1:-1,q={y:y1+(i+.5)*L/m,w:80,h:36,x:DW/2,ax:78,sp:(.95+Math.min(.5,n*.015))*s*dR(.85,1.15),ph:i*1.3,vx:0,vy:0,co:1,tv:k};q.y0=q.y;if(k=='crolla'){q.ax=0;q.x0=q.x=DW/2+s*dR(20,38);q.w=74}if(k=='ruote'){q.w=74;q.h=34}if(k=='seghe'){q.ax=0;q.x0=q.x=DW/2+s*34;q.w=128;q.sg=i%2==1?dR(1.6,2.2):0}return q});D.ban={t:3.2,txt:DTV[k]};D.crT=m;D.crN=0}
function dunPlat(D,q,dt){const P=D.p,T=D.t;let nx=q.x,ny=q.y;if(!q.tv||q.tv=='mobili')nx=DW/2+Math.sin(T*q.sp+q.ph)*q.ax;else if(q.tv=='ruote'){const a=T*q.sp*1.25+q.ph;nx=DW/2+Math.cos(a)*66;ny=q.y0+Math.sin(a)*15}
  q.vx=(nx-q.x)/dt;q.vy=(ny-q.y)/dt;q.x=nx;q.y=ny;const on=P.spl===q&&P.dash<=0;
  if(q.tv=='crolla'){if(D.fall>0&&on){q.off=0;q.cr=0}else if(q.off>0){if((q.off-=dt)<=0)q.cr=0}else if(on&&(q.cr=(q.cr||0)+dt)>1){q.off=2.4;dunBits(D,q.x,q.y,'#8d84a8',6,90);dunSfx('hit')}else if(!on)q.cr=Math.max(0,(q.cr||0)-dt*.5)}
  if(q.sg){q.sx=q.x+Math.sin(T*q.sg+q.ph)*(q.w/2-10);if(D.fall<=0&&Math.hypot(P.x-q.sx,P.y-q.y)<P.r+11){if(P.inv<=0)dunHurt(D,8*dunDmS(D.n));else if(P.dw>0)dunPerf(D)}}
  if(q.co&&on&&D.fall<=0){q.co=0;D.crN++;const c=Math.round((2+D.n*.3)*P.coin);D.coins+=c;D.fx.push({k:'c',x:q.x,y:q.y-12,vx:0,vy:-120,t:1});if(D.crN==D.crT){const b=Math.round((14+D.n*2)*P.coin);D.coins+=b;dunSay(D,P.x,P.y-32,'Tutte! +'+b+' 🪙','#ffd24a')}}}
function dunPlatDraw(x,q,T){if(q.off>0)return true;if(q.cr>.25){x.translate(Math.sin(T*60)*1.6*q.cr,0)}return false}
function dunPlatTop(x,D){const T=D.t;for(const q of D.pl){if(q.off>0)continue;if(q.cr>0){x.strokeStyle='rgba(20,10,30,.75)';x.lineWidth=2;x.beginPath();x.moveTo(q.x-20,q.y-10);x.lineTo(q.x-6,q.y);x.lineTo(q.x-12,q.y+12);if(q.cr>.45){x.moveTo(q.x+22,q.y-12);x.lineTo(q.x+6,q.y-2);x.lineTo(q.x+16,q.y+12)}x.stroke()}
  if(q.co){const s=Math.abs(Math.cos(T*3+q.ph));x.fillStyle='#8a5a10';dEl(x,q.x,q.y-12,6.5*s+1.2,7.5);x.fillStyle='#ffd24a';dEl(x,q.x,q.y-12,5*s+.8,6)}
  if(q.sg){x.save();x.translate(q.sx||q.x,q.y-2);x.rotate(T*9);x.beginPath();for(let i=0;i<20;i++){const r=i%2?15:10.500,a=i*.31416;x[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}x.closePath();dFS(x,'#c4cbe0',1.500);x.fillStyle='#4a4260';dCi(x,0,0,3.500);x.restore()}}}
/* ---------- Sfida del giorno: uguale per tutti, cambia a mezzanotte ---------- */
const dDay=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
function dunDaily(day){let h=7;for(const c of day)h=(h*31+c.charCodeAt(0))>>>0;const r=n=>{h=(h*1103515245+12345)>>>0;return Math.floor((h>>>8)%n)},A=a=>a[r(a.length)],w=A(Object.keys(DWP)),g=Object.keys(DGI).filter(k=>k!='arsura'),g1=A(g),g2=A(g.filter(k=>k!=g1));return {day,w,gi:[g1,g2],pk:DWE[w][3].slice(0,1).concat(['pt_'+A(['sangue','sete','fretta'])])}}
const DDP=[[5,80],[10,160],[15,300],[20,500]];
const dunDayM=M=>{const t=dDay();if(!M.day||M.day.d!=t)M.day={d:t,b:0,r:0};return M.day};
function dunDayGo(){const M=dunMeta(),q=dunDaily(dDay());dunDayM(M);M.run={day:q.day,gi:q.gi,n:1,hp:null,w:q.w,lv:1,xp:0,pk:q.pk.slice()};closeSheets();dunPlay(1)}
function dunDayUI(){const M=dunMeta(),q=dunDaily(dDay()),d=dunDayM(M);sheet(`<h2>🗓️ Sfida del giorno</h2><div class="dyl"><p><b>${DWP[q.w].e}</b><span><strong>${DWP[q.w].t}</strong><small>Arma prestata, anche se non ce l'hai</small></span></p>${q.pk.map(k=>`<p><b>${DPK[k][0]}</b><span><strong>${DPK[k][1]}</strong><small>${DPK[k][2]}</small></span></p>`).join('')}${q.gi.map(k=>`<p><b>${DGI[k][0]}</b><span><strong>${DGI[k][1]}</strong><small>${DGI[k][2]}</small></span></p>`).join('')}</div><div class="dyr">${DDP.map((p,i)=>`<div class="${d.r>i?'ok':''}"><small>Stanza ${p[0]}</small><b>${d.r>i?'✓':p[1]+' 🪙'}</b></div>`).join('')}</div><p class="muted center">${d.b?`Oggi sei arrivato alla stanza ${d.b}.`:'Puoi riprovarla quante volte vuoi.'}</p><button class="btn" onclick="dunDayGo()">Affronta la sfida</button><button class="btn sec" onclick="dunCodUI()">🔑 Sfida con codice</button><button class="btn sec" onclick="closeSheets()">Chiudi</button>`)}
/* chiamata a ogni stanza superata: n = stanza appena finita */
function dunDayHit(D,n){if(!D.day)return 0;const M=dunMeta(),d=dunDayM(M);if(d.d!=D.day)return 0;d.b=Math.max(d.b,n);let c=0;while(d.r<DDP.length&&n>=DDP[d.r][0]){c+=DDP[d.r][1];d.r++}if(c){M.coins+=c;if(typeof toast=='function')toast('🗓️ Sfida del giorno: +'+c+' 🪙')}return c}
/* ---------- Dopo la caduta: cosa avevi e cosa ti manca ---------- */
function dunNextUp(M,D){const L=[],r=5-D.n%5,pts=dunPts(M),P=D.p;if(D.boss){const b=D.en.find(e=>e.k=='boss');if(b)L.push(['💀',`${b.nm} aveva ancora il ${Math.max(1,Math.round(b.hp/b.max*100))}% di vita`])}else if(r<=2)L.push(['💀',r==1?'Il guardiano era nella stanza dopo':'Mancavano 2 stanze al guardiano']);
  if(pts)L.push(['⭐',`Hai ${pts} punti da assegnare all'eroe`]);const w=Object.keys(DWP).filter(k=>!M.own[k]&&!DWP[k].unl&&DWP[k].price<=M.coins).sort((a,b)=>DWP[b].price-DWP[a].price)[0];if(w)L.push([DWP[w].e,`Puoi comprare: ${DWP[w].t}`]);
  const u=Object.keys(DWP).filter(k=>DWP[k].unl&&!M.own[k]).sort((a,b)=>DWP[a].unl-DWP[b].unl)[0];if(u&&DWP[u].unl-M.best<=5&&DWP[u].unl>M.best)L.push([DWP[u].e,`${DWP[u].t}: si sblocca alla stanza ${DWP[u].unl}`]);
  const q=DWE[P.w];if(!P.evo){const h=q[3].filter(k=>P.pk.includes(k)),m=q[3].find(k=>!P.pk.includes(k));if(h.length==1)L.push([q[0],`Ti mancava ${DPK[m][1]} per ${q[1]}`])}return L.slice(0,3)}
function dunSumH(M,D){const n={};D.p.pk.forEach(k=>n[k]=(n[k]||0)+1);const K=Object.keys(n),L=dunNextUp(M,D);return `${K.length?`<div class="tls sm">${K.map(k=>`<span style="--rc:${dTCol(k)}">${DPK[k][0]}${n[k]>1?`<i>${n[k]}</i>`:''}</span>`).join('')}</div>`:''}${L.length?`<section class="card nxt"><b>Prossima volta</b>${L.map(q=>`<p><i>${q[0]}</i>${q[1]}</p>`).join('')}</section>`:''}`}
