/* =====================================================================
   🗡️ SOTTERRANEI — mappe, terreni, magie nuove, fusioni e artefatti
   Si carica dopo cripta.js e ne amplia le tabelle. Solo logica: niente
   disegno, così il simulatore (tools/bilancia_cripta.js) può usarla.
   ===================================================================== */

/* ---------- Mappe: ogni stanza è composta da uno a tre pezzi impilati ---------- */
/* Ogni pezzo riceve l'altezza di partenza e la sua altezza: o = muri, p = voragini, s = spuntoni */
const DSEG={
 pilastri:(y,h)=>({o:[[62,y+h*.18,38,38],[DW-100,y+h*.18,38,38],[62,y+h*.62,38,38],[DW-100,y+h*.62,38,38]]}),
 esse:(y,h)=>({o:[[WM,y+h*.24,196,24],[DW-WM-196,y+h*.66,196,24]]}),
 ponte:(y,h)=>({p:[[WM,y+h*.16,122,h*.62],[DW-WM-122,y+h*.16,122,h*.62]]}),
 isola:(y,h)=>({o:[[DW/2-46,y+h*.36,92,46]],s:[[40,y+h*.4,68,34],[DW-108,y+h*.4,68,34]]}),
 fossa:(y,h)=>({p:[[WM,y+h*.42,DW-2*WM,40]]}),
 denti:(y,h)=>({o:[[WM,y+h*.14,104,22],[DW-WM-104,y+h*.42,104,22],[WM,y+h*.72,104,22]]}),
 cerchio:(y,h)=>({o:[0,1,2,3,4,5].map(i=>[DW/2+Math.cos(i*1.047)*98-13,y+h/2+Math.sin(i*1.047)*h*.34-13,26,26])}),
 trappole:(y,h)=>({o:[[WM,y+h*.3,58,60],[DW-WM-58,y+h*.3,58,60]],s:[[92,y+h*.2,176,30],[92,y+h*.62,176,30]]}),
 croce:(y,h)=>({p:[[WM,y+h*.08,96,h*.28],[DW-WM-96,y+h*.08,96,h*.28],[WM,y+h*.62,96,h*.28],[DW-WM-96,y+h*.62,96,h*.28]]}),
 strettoia:(y,h)=>({o:[[WM,y+h*.42,112,30],[DW-WM-112,y+h*.42,112,30]]}),
 blocco:(y,h)=>({o:[[DW/2-62,y+h*.24,124,24],[DW/2-12,y+h*.24,24,h*.46]]}),
 aperto:()=>({})
};
/* Terreni: ognuno reagisce agli elementi. Uno o due tipi per ambiente. */
const DTZ={acqua:{c:'#3f8fd0'},olio:{c:'#1a1420'},ghiaccio:{c:'#bfeaff'},lava:{c:'#ff6a1f'},rovi:{c:'#3f7a35'},portale:{c:'#b06cff'}};
const DTB=[['olio','acqua'],['ghiaccio','acqua'],['rovi','acqua'],['lava','olio'],['portale','olio']];
function dunMap(D,n){
  const H=D.H,W0=DW,cl=Math.max(1,Math.round(DW/400)),y0=WT+46,L=H-WB-74-y0,m=Math.max(1,Math.round(L/235)),h=L/m,K=Object.keys(DSEG).filter(k=>(n>=3||!/fossa|croce|ponte|trappole|isola/.test(k))&&(cl==1||k!='fossa'));let last='';
  D.obs=[];D.pit=[];D.spk=[];D.tz=[];const over=(a,b,g)=>a[0]-g<b[0]+b[2]&&a[0]+a[2]+g>b[0]&&a[1]-g<b[1]+b[3]&&a[1]+a[3]+g>b[1];
  /* stanze larghe: più colonne di pezzi affiancati */
  for(let c=0;c<cl;c++)for(let i=0;i<m;i++){let k;do k=cl*m>5&&Math.random()<.22?'aperto':pick(K);while(k==last&&k!='aperto'||k=='fossa'&&D.pit.length);last=k;DW=W0/cl;const g=DSEG[k](y0+i*h,h),w=DW,fl=Math.random()<.5?b=>[w-b[0]-b[2],b[1],b[2],b[3]]:b=>b,rd=b=>fl(b).map((v,q)=>Math.round(q?v:v+c*w));DW=W0;
    (g.o||[]).forEach(b=>D.obs.push(rd(b)));(g.p||[]).forEach(b=>D.pit.push(rd(b)));(g.s||[]).forEach((b,j)=>D.spk.push({b:rd(b),o:j*1.1}))}
  if(n>=2){const T=DTB[Math.floor((n-1)/5)%DTB.length],all=()=>D.obs.concat(D.pit,D.spk.map(s=>s.b)),put=(k,rx,ry)=>{for(let j=0;j<24;j++){const x=dR(WM+rx+4,DW-WM-rx-4),y=dR(WT+60,H-WB-100),b=[x-rx,y-ry,rx*2,ry*2];if(all().some(o=>over(b,o,4))||D.tz.some(t=>Math.hypot(t.x-x,t.y-y)<t.rx+rx+14))continue;const t={k,x,y,rx,ry,s:Math.random()*99,t:0};D.tz.push(t);return t}return null};
    for(let i=0,c=Math.min(9,m*cl+(Math.random()<.5?1:0));i<c;i++){const k=Math.random()<.7?T[0]:T[1];if(k=='portale'){if(D.tz.some(t=>t.k=='portale'))continue;const a=put(k,20,15),b=a&&put(k,20,15);if(a&&b){a.to=b;b.to=a}else if(a)D.tz.splice(D.tz.indexOf(a),1)}else put(k,dR(30,52),dR(22,34))}}
}
const dunOn=(D,x,y,k)=>D.tz.find(t=>(!k||t.k==k)&&((x-t.x)/t.rx)**2+((y-t.y)/t.ry)**2<1);
/* Un elemento tocca il terreno: olio che prende fuoco, acqua elettrificata o ghiacciata, rovi che bruciano, lava raffreddata */
function dunTerr(D,x,y,r,els){for(const t of D.tz){if(Math.hypot(t.x-x,t.y-y)>r+t.rx)continue;const has=k=>els.includes(k);
    if(has('fuoco')&&(t.k=='olio'||t.k=='rovi')){t.dead=1;dunZone(D,t.x,t.y,t.rx*1.35,t.k=='olio'?6:3.5,t.k=='olio'?1.5:.9,'fuoco');D.fx.push({k:'bo',x:t.x,y:t.y,r:t.rx,t:.38});dunSay(D,t.x,t.y-20,'In fiamme!','#ff9a4a');dunSfx('boom')}
    else if(has('gelo')&&(t.k=='acqua'||t.k=='lava')){t.old=t.k;t.k='ghiaccio';t.back=9;D.fx.push({k:'nv',x:t.x,y:t.y,r:t.rx*1.4,t:.4});dunSay(D,t.x,t.y-20,'Ghiacciato!','#c9efff')}
    else if(has('fuoco')&&t.k=='ghiaccio'&&!t.back){t.k='acqua'}
    else if(has('fulmine')&&t.k=='acqua'&&!(t.ele>0)){t.ele=2.6;t.tk=0;dunSay(D,t.x,t.y-20,'Elettrificata!','#ffe45a');dunSfx('zap')}}
  D.tz=D.tz.filter(t=>!t.dead)}

/* Strada verso un punto: griglia di celle da 20, distanza da ogni cella. I nemici a terra la seguono quando un muro li separa da te. */
function dunFlow(D,tx,ty){const C=Math.ceil(DW/20),R=Math.ceil(D.H/20),F=new Int16Array(C*R).fill(-1),bl=D.gk===D.n+'/'+D.H?D.gb:null;let B=bl;
  if(!B){B=new Uint8Array(C*R);for(let j=0;j<R;j++)for(let i=0;i<C;i++){const x=i*20+10,y=j*20+10;if(x<WM+8||x>DW-WM-8||y<WT+4||y>D.H-WB-6||dunIn(x,y,D.obs,10)||dunIn(x,y,D.pit,8))B[j*C+i]=1}D.gb=B;D.gk=D.n+'/'+D.H}
  const q=[Math.max(0,Math.min(R-1,Math.floor(ty/20)))*C+Math.max(0,Math.min(C-1,Math.floor(tx/20)))];F[q[0]]=0;for(let h=0;h<q.length;h++){const c=q[h],i=c%C,j=(c-i)/C;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+b,k=y*C+x;if(x<0||y<0||x>=C||y>=R||F[k]>=0||B[k])continue;F[k]=F[c]+1;q.push(k)}}
  return {F,C,R}}
function dunWay(f,x,y){const i=Math.floor(x/20),j=Math.floor(y/20),g=(a,b)=>a<0||b<0||a>=f.C||b>=f.R?-1:f.F[b*f.C+a];let c=g(i,j),b=null,bd=c<0?1e9:c;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){if(!u&&!v)continue;const q=g(i+u,j+v);if(q<0||u&&v&&(g(i+u,j)<0||g(i,j+v)<0))continue;const k=q+(u&&v?.4:0);if(k<bd){bd=k;b=[i+u,j+v]}}
  if(!b)return null;const dx=b[0]*20+10-x,dy=b[1]*20+10-y,d=Math.hypot(dx,dy)||1;return [dx/d,dy/d]}

/* ---------- Due elementi nuovi: 6 elementi, 21 magie ---------- */
Object.assign(DEL,{vento:{e:'🌪️',t:'Vento',c:'#9ff5d8',d:'i colpi spingono molto di più e corri più veloce',price:300},ombra:{e:'🌑',t:'Ombra',c:'#b06cff',d:'i colpi rubano un po\' di vita',price:400}});
const dunFar=(D,t)=>{const P=D.p;return t?Math.atan2(t.y-P.y,t.x-P.x):Math.atan2(P.fy,P.fx)};
Object.assign(DSP,{
 'vento+vento':['Tornado','Un tornado attraversa la stanza e risucchia chi incontra',7,(D,P,t,pw)=>{const a=dunFar(D,t);D.tor.push({x:P.x,y:P.y,vx:Math.cos(a)*85,vy:Math.sin(a)*85,t:4.2,r:52,tk:0,dmg:pw(.8)})}],
 'fuoco+vento':['Tornado di fuoco','Un tornado in fiamme che incendia tutto quello che tocca',8,(D,P,t,pw)=>{const a=dunFar(D,t);D.tor.push({x:P.x,y:P.y,vx:Math.cos(a)*75,vy:Math.sin(a)*75,t:4.6,r:58,tk:0,dmg:pw(1.05),fire:1})}],
 'gelo+vento':['Tormenta','Per cinque secondi una bufera ti gira intorno, ferisce e rallenta',9,(D,P,t,pw)=>{D.aur={t:5,T:5,r:100,tk:0,dmg:pw(.75)}}],
 'fulmine+vento':['Nube tempestosa','Una nube insegue i nemici e li fulmina uno alla volta',8,(D,P,t,pw)=>{D.cl.push({x:P.x,y:P.y-30,t:5.5,tk:.3,dmg:pw(1.9)})}],
 'veleno+vento':['Spore al vento','Dieci spore inseguono i nemici e li avvelenano',7,(D,P,t,pw)=>{for(let i=0;i<10;i++){const a=i*.628;D.sh.push({x:P.x,y:P.y,vx:Math.cos(a)*170,vy:Math.sin(a)*170,r:6,dmg:pw(.9),pierce:0,bnc:0,life:3.4,hit:[],boom:0,home:1,poi:2,a,w:'spora'})}}],
 'ombra+ombra':['Buco nero','Risucchia tutti in un punto e poi implode',9,(D,P,t,pw)=>{const x=t?t.x:P.x+P.fx*90,y=t?t.y:P.y+P.fy*90;D.bh.push({x,y,r:155,t:1.9,T:1.9,dmg:pw(6.5)})}],
 'fuoco+ombra':['Teschi ardenti','Tre teschi inseguono i nemici ed esplodono',7,(D,P,t,pw)=>{for(let i=0;i<3;i++){const a=dunFar(D,t)+(i-1)*.7;D.sh.push({x:P.x,y:P.y,vx:Math.cos(a)*190,vy:Math.sin(a)*190,r:9,dmg:pw(1.5),pierce:0,bnc:0,life:3,hit:[],boom:0,home:1,ex:pw(2.4),a,w:'teschio'})}}],
 'gelo+ombra':['Lame spettrali','Sei lame ti girano intorno, poi partono in tutte le direzioni',8,(D,P,t,pw)=>{D.bl={t:4,n:6,a:0,dmg:pw(1.25)}}],
 'fulmine+ombra':['Passo del tuono','Appari accanto a cinque nemici e li colpisci in un lampo, intoccabile',8,(D,P,t,pw)=>{P.inv=Math.max(P.inv,1);const L=shuf(dunNear(D,P.x,P.y,330)).slice(0,5);while(L.length&&L.length<5)L.push(L[L.length-1]);L.forEach((e,i)=>D.sq.push({t:.05+i*.13,f:()=>{if(e.dead)return;D.fx.push({k:'eco',x:e.x+(i%2?18:-18),y:e.y,t:.35,a:i%2?3.14:0},{k:'lt',x:e.x,y:e.y,t:.22});dunSfx('zap');dunHit(D,e,pw(2.5),i%2?3.14:0,0,150)}}))}],
 'ombra+veleno':['Evocazione','Tre spiriti combattono al tuo fianco per nove secondi',10,(D,P,t,pw)=>{for(let i=0;i<3;i++)D.al.push({x:P.x+(i-1)*26,y:P.y+14,t:9,tk:.3+i*.12,dmg:pw(.95),ph:i*2})}],
 'ombra+vento':['Mietitura','Un\'onda d\'ombra taglia tutti e ti cura per ogni nemico colpito',8,(D,P,t,pw)=>{D.fx.push({k:'mie',x:P.x,y:P.y,r:165,t:.5});let c=0;for(const e of dunNear(D,P.x,P.y,160)){c++;dunHit(D,e,pw(3.4),Math.atan2(e.y-P.y,e.x-P.x),0,120)}if(c){P.hp=Math.min(P.max,P.hp+Math.min(6,c)*2.5);dunSay(D,P.x,P.y-26,'+'+Math.round(Math.min(6,c)*2.5)+' ❤️','#d6a8ff')}}]
});
/* Grado della magia: cresce lanciandola. +8% danni per grado, al 3° ricarica −15%, al 5° si aggiunge un'onda dei due elementi */
const dunSL=(M,k)=>Math.min(5,Math.floor(Math.sqrt(((M.sx||{})[k]||0)/8)));

/* ---------- Talenti sulla magia e fusioni tra talenti ---------- */
const dHas=(P,...k)=>k.every(q=>P.pk.includes(q));
Object.assign(DPK,{
 canal:['📘','Canalizzazione','+30% danni delle magie',P=>P.mg*=1.3,P=>P.mg<4],
 flusso:['🌊','Flusso','La magia si ricarica il 25% più in fretta',P=>P.cdr*=1.25,P=>P.cdr<2.6],
 residuo:['🕯️','Residuo','Ogni magia lascia a terra una zona ardente o velenosa',P=>P.resid=1,P=>!P.resid],
 duale:['☯️','Arma duale','L\'arma porta anche il tuo secondo elemento: le reazioni partono da sole',P=>{P.dual=1;dunInf(P,P.el[1])},P=>!P.dual&&P.el[0]!=P.el[1]],
 riso:['🔔','Risonanza','Le reazioni fanno +50% danni e ricaricano la magia di 0,8 secondi',P=>P.riso=1,P=>!P.riso]
});
/* Fusioni: compaiono quando possiedi entrambi i talenti. Il sesto campo dice da quali nascono. */
const DFUS={
 sole:['☀️','Soli gemelli','I globi diventano soli: danni tripli e incendiano',P=>P.sun=1,['globo','fuoco']],
 vivente:['🌩️','Tempesta vivente','Il fulmine a catena parte ogni 2 colpi',P=>{P.chn=2;P.chain++},['fulmine','rapido']],
 berserk:['👺','Berserker','Furia raddoppiata e ogni uccisione ti cura il doppio',P=>{P.fury+=.5;P.vamp*=2},['vampiro','furia']],
 spettro:['👤','Spettro','Lo scatto si ricarica in metà tempo e taglia molto di più',P=>{P.dmax*=.5;P.dashd+=2},['scatto','scia']],
 carambola:['🎱','Carambola','Ogni rimbalzo aumenta i danni del 35%, e hai due rimbalzi in più',P=>{P.bnc+=2;P.car=1},['rimbalzo','trapasso']],
 apoc:['☄️','Apocalisse','Anche i colpi critici fanno esplodere il nemico',P=>P.cbo=1,['esplosivo','critico']],
 fortezza:['🏰','Fortezza','Quando la barriera si rompe scaglia via tutti, e torna in 5 secondi',P=>P.fort=1,['barriera','pelle']],
 inverno:['🧊','Inverno eterno','I nemici rallentati, morendo, lanciano cinque schegge di ghiaccio',P=>P.inve=1,['gelo','doppio']],
 arcimago:['🧙','Arcimago','Una magia su tre non consuma la ricarica',P=>P.arci=1,['canal','flusso']],
 alchi:['⚗️','Alchimista','Le reazioni sono molto più frequenti e colpiscono anche i vicini',P=>P.alch=1,['duale','riso']],
 colosso:['🗿','Colosso','+60 vita, +20% danni e i tuoi colpi spingono il doppio',P=>{P.max+=60;P.hp+=60;P.dm*=1.2;P.kbm*=2},['forza','cuore']]
};
for(const k in DFUS){const f=DFUS[k];DPK[k]=[f[0],f[1],f[2],f[3],P=>!dHas(P,k)&&dHas(P,...f[4]),f[4]]}
const dunFuse=k=>Object.keys(DFUS).filter(f=>DFUS[f][4].includes(k)).map(f=>[f,DFUS[f][4].find(q=>q!=k)]);
function dunInf(P,el){if(el=='fuoco')P.burn=Math.max(P.burn,.3);else if(el=='gelo')P.ice=1;else if(el=='fulmine')P.chain++;else if(el=='veleno')P.pois=1;else if(el=='vento'){P.wind=1;P.kbm*=1.7;P.spd*=1.08}else P.shad=1}

/* ---------- Artefatti: uno solo addosso, i doppioni lo fanno salire di grado ---------- */
const DAR={
 corno:['🐂','Corno del Toro','Lo scatto travolge i nemici e li scaglia via'],
 clessidra:['⏳','Clessidra incrinata','La schivata perfetta dura molto di più e ricarica subito lo scatto'],
 specchio:['🪞','Specchio della Vedova','Ogni pochi secondi rimanda indietro un proiettile'],
 lanterna:['🏮','Lanterna delle anime','Libera di continuo fiammelle che inseguono i nemici'],
 corona:['👑','Corona di spine','Ogni terzo colpo lancia spine tutto intorno'],
 drago:['🐲','Cuore di drago','Dopo una magia prendi fuoco e bruci chi ti sta vicino'],
 calice:['🍷','Calice maledetto','I cuori curano il doppio e ti danno uno scudo'],
 dado:['🎲','Dado truccato','A ogni stanza una benedizione a caso: danni, critici o velocità'],
 campana:['🛎️','Campana del becchino','Ogni dieci nemici uccisi, un rintocco stordisce tutti'],
 gemella:['👥','Ombra gemella','La tua ombra ripete i tuoi attacchi, un attimo dopo']
};
const dunArt=()=>({ar:pick(Object.keys(DAR)),q:3});

/* ---------- Set: pezzi rari o migliori possono appartenere a un set ---------- */
const DSE={brace:['della Brace','🔥','le bruciature fanno +80% danni','chi uccidi esplode',P=>P.bmul=1.8,P=>P.expl+=.6],brina:['della Brina','❄️','+20% danni ai nemici rallentati','ogni 7 secondi un\'onda di gelo parte da te',P=>P.vslow=1.2,P=>P.brina=1],tuono:['del Tuono','⚡','+12% velocità d\'attacco','fulmini a catena più lunghi e più spesso',P=>P.as*=1.12,P=>P.chain+=2],notte:['della Notte','🌑','+8% critico','ogni uccisione ti cura e lo scatto taglia',P=>P.crit+=.08,P=>{P.vamp+=2;P.dashd+=1.5}]};
const dunSets=G=>{const c={};for(const k in G||{})if(G[k]&&G[k].t)c[G[k].t]=(c[G[k].t]||0)+1;return c};
const dunGU=g=>1+.1*(g.u||0),dunForgeP=g=>Math.round((18+g.l*2)*(1+g.q*.5)*((g.u||0)+1)*Math.pow(1.1,Math.max(0,(g.u||0)-5)));

/* ---------- Un passo di tutto ciò che è nuovo ---------- */
function dunTick(D,dt,ek){
  const P=D.p,H=D.H,near=(x,y,r)=>dunNear(D,x,y,r),cls=(x,y,r)=>{let t=null,b=r;for(const e of D.en){if(e.dead||e.sp>0)continue;const d=Math.hypot(e.x-x,e.y-y);if(d<b){b=d;t=e}}return t};
  /* terreni */
  for(const t of D.tz){if(t.back>0&&(t.back-=dt)<=0){t.k=t.old;t.back=0}
    if(t.ele>0){t.ele-=dt;if((t.tk-=dt)<=0){t.tk=.4;for(const e of D.en)if(!e.dead&&e.sp<=0&&!e.fly&&dunOn(D,e.x,e.y,'acqua')===t){e.stn=Math.max(e.stn,e.k=='boss'?0:.3);dunHit(D,e,10*P.dm*P.mg*.8,0)}}}}
  D.trm=D.tz.length?(dunOn(D,P.x,P.y+8)||{}).k:null;P.tpc=Math.max(0,(P.tpc||0)-dt);
  if(D.fall<=0&&P.dash<=0){const t=dunOn(D,P.x,P.y+8);if(t){if(t.k=='lava'&&P.inv<=0)dunHurt(D,8*dunDmS(D.n));else if(t.k=='portale'&&P.tpc<=0&&t.to){D.fx.push({k:'nv',x:P.x,y:P.y,r:46,t:.35,c:'#b06cff'},{k:'nv',x:t.to.x,y:t.to.y,r:60,t:.45,c:'#b06cff'});P.x=t.to.x;P.y=t.to.y-6;P.tpc=1.6;P.inv=Math.max(P.inv,.45);dunSfx('lv')}}}
  for(const e of D.en){if(e.dead||e.fly||e.sp>0||e.k=='boss')continue;const t=dunOn(D,e.x,e.y+e.r*.5);e.tz=t?t.k:null;if(t&&t.k=='lava'&&!(e.lv>0)){e.lv=.7;e.burn=2;dunHit(D,e,9*dunHpS(D.n),0)}else if(e.lv>0)e.lv-=dt}
  /* magie che restano */
  for(const q of D.tor){q.t-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.x<40||q.x>DW-40){q.vx*=-1;q.x=Math.max(40,Math.min(DW-40,q.x))}if(q.y<WT+30||q.y>H-WB-30){q.vy*=-1;q.y=Math.max(WT+30,Math.min(H-WB-30,q.y))}
    for(const e of near(q.x,q.y,q.r*1.9))if(e.spd&&e.k!='boss'){const k=Math.min(1,dt*3.2);e.x+=(q.x-e.x)*k;e.y+=(q.y-e.y)*k}
    D.eb=D.eb.filter(b=>Math.hypot(b.x-q.x,b.y-q.y)>q.r);if((q.tk-=dt)<=0){q.tk=.25;for(const e of near(q.x,q.y,q.r)){if(q.fire)e.burn=2;dunHit(D,e,q.dmg,Math.random()*6.28)}if(q.fire){dunTerr(D,q.x,q.y,10,['fuoco'])}}}
  for(const b of D.bh){b.t-=dt;for(const e of near(b.x,b.y,b.r))if(e.spd&&e.k!='boss'){const k=Math.min(1,dt*4.5);e.x+=(b.x-e.x)*k;e.y+=(b.y-e.y)*k;e.stn=Math.max(e.stn,.12)}D.eb=D.eb.filter(q=>Math.hypot(q.x-b.x,q.y-b.y)>b.r*.6);
    if(b.t<=0){D.shake=.6;D.fx.push({k:'nv',x:b.x,y:b.y,r:130,t:.5,c:'#b06cff'},{k:'bo',x:b.x,y:b.y,r:70,t:.38,c:'omb'});dunPart(D,b.x,b.y,'#b06cff',24,260);dunSfx('boom');for(const e of near(b.x,b.y,85))dunHit(D,e,b.dmg,Math.atan2(e.y-b.y,e.x-b.x),0,260)}}
  if(D.aur){const a=D.aur;if((a.tk-=dt)<=0){a.tk=.3;for(const e of near(P.x,P.y,a.r)){if(e.k!='boss')e.slow=1.5;dunHit(D,e,a.dmg*.6,0)}}if((a.t-=dt)<=0)D.aur=null}
  for(const c of D.cl){c.t-=dt;const t=cls(c.x,c.y,900);if(t){const d=Math.hypot(t.x-c.x,t.y-c.y)||1,v=Math.min(150,d*4);c.x+=(t.x-c.x)/d*v*dt;c.y+=(t.y-c.y)/d*v*dt;if((c.tk-=dt)<=0&&d<46){c.tk=.55;D.fx.push({k:'lt',x:t.x,y:t.y,t:.22,h:48});dunSfx('zap');for(const e of near(t.x,t.y,30))dunHit(D,e,c.dmg,0);dunTerr(D,t.x,t.y,16,['fulmine'])}}}
  for(const a of D.al){a.t-=dt;a.tk-=dt;const t=cls(a.x,a.y,600),g=t||P,d=Math.hypot(g.x-a.x,g.y-a.y)||1;if(d>(t?18:40)){a.x+=(g.x-a.x)/d*165*dt;a.y+=(g.y-a.y)/d*165*dt}if(t&&d<t.r+16&&a.tk<=0){a.tk=.5;a.hit=.18;if(P.pois||1){t.poi=Math.min(5,(t.poi||0)+1);t.pt=3}dunHit(D,t,a.dmg,Math.atan2(t.y-a.y,t.x-a.x),0,50)}a.hit=Math.max(0,(a.hit||0)-dt)}
  if(D.bl){const b=D.bl;b.a+=dt*5.2;b.t-=dt;for(let i=0;i<b.n;i++){const a=b.a+i*6.283/b.n,x=P.x+Math.cos(a)*56,y=P.y+Math.sin(a)*56;for(const e of near(x,y,9))if(!(e.bc>0)){e.bc=.35;if(e.k!='boss')e.slow=1.5;dunHit(D,e,b.dmg,a)}}for(const e of D.en)if(e.bc>0)e.bc-=dt;
    if(b.t<=0){for(let i=0;i<b.n;i++){const a=b.a+i*6.283/b.n;D.sh.push({x:P.x+Math.cos(a)*50,y:P.y+Math.sin(a)*50,vx:Math.cos(a)*400,vy:Math.sin(a)*400,r:8,dmg:b.dmg*1.6,pierce:3,bnc:0,life:1.2,hit:[],boom:0,ice:1,a,w:'lama'})}D.bl=null;dunSfx('sw')}}
  D.tor=D.tor.filter(q=>q.t>0);D.bh=D.bh.filter(q=>q.t>0);D.cl=D.cl.filter(q=>q.t>0);D.al=D.al.filter(q=>q.t>0);
  if(D.mg.length)dunMg(D,dt);
  /* artefatto addosso */
  const L=P.arl||0,A=P.ar;
  if(A){P.art=(P.art||0)-dt;
    if(A=='corno'&&P.dash>0)for(const e of near(P.x,P.y,P.r+12))if(e.hd!==P.did){e.hd=P.did;D.shake=Math.max(D.shake,.3);dunHit(D,e,dunAD(P,1+.4*L),Math.atan2(P.fy,P.fx),0,520)}
    if(A=='specchio'&&P.art<=0){const b=D.eb.find(b=>Math.hypot(b.x-P.x,b.y-P.y)<44);if(b){P.art=5.4-.7*L;D.eb.splice(D.eb.indexOf(b),1);D.sh.push({x:b.x,y:b.y,vx:-b.vx*2,vy:-b.vy*2,r:7,dmg:dunAD(P,1.4+.4*L),pierce:0,bnc:0,life:3,hit:[],boom:0,home:1,a:0,w:'anima'});D.fx.push({k:'rg',x:P.x,y:P.y,r:44,t:.3,c:'#dff3ff'});dunSfx('sh2')}}
    if(A=='lanterna'&&P.art<=0&&cls(P.x,P.y,300)){P.art=3-.35*L;const a=Math.random()*6.28;D.sh.push({x:P.x,y:P.y-14,vx:Math.cos(a)*150,vy:Math.sin(a)*150,r:7,dmg:dunAD(P,.9+.2*L),pierce:0,bnc:0,life:4,hit:[],boom:0,home:1,a,w:'anima'})}
    if(A=='drago'&&P.fla>0){P.fla-=dt;if(P.art<=0){P.art=.3;for(const e of near(P.x,P.y,62)){e.burn=2;dunHit(D,e,dunAD(P,.4+.1*L),Math.atan2(e.y-P.y,e.x-P.x))}}}
    if(A=='gemella'){(P.tr=P.tr||[]).push([P.x,P.y]);if(P.tr.length>16)P.tr.shift();if(P.atn!==P.ats){P.ats=P.atn;D.sq.push({t:.3,f:()=>{const W=DWP[P.w],o=P.tr[0]||[P.x,P.y],t=cls(o[0],o[1],W.melee?W.rng*P.area+26:270);if(!t)return;const a=Math.atan2(t.y-o[1],t.x-o[0]),m=dunAD(P,W.dmg*(.28+.07*L));if(W.melee){D.fx.push({k:'eco',x:o[0],y:o[1],t:.3,a});for(const e of near(t.x,t.y,26))dunHit(D,e,m,a,0,60)}else D.sh.push({x:o[0],y:o[1],vx:Math.cos(a)*320,vy:Math.sin(a)*320,r:6,dmg:m,pierce:0,bnc:0,life:1.4,hit:[],boom:0,a,w:'ombra'})}})}}}
  if(P.brina&&(P.brt=(P.brt==null?3:P.brt)-dt)<=0&&cls(P.x,P.y,130)){P.brt=7;D.fx.push({k:'nv',x:P.x,y:P.y,r:120,t:.45});for(const e of near(P.x,P.y,120)){if(e.k!='boss')e.slow=3;dunHit(D,e,dunAD(P,1.4),0)}}
  /* orda: resisti fino allo scadere */
  if(D.kind=='orda'&&!D.clear){D.ot-=dt;D.on-=dt;if(D.ot<=0){D.eb=[];for(const e of D.en)if(!e.dead){D.fx.push({k:'pf',x:e.x,y:e.y,t:.3});e.dead=1}D.w2=[];D.fx.push({k:'nv',x:P.x,y:P.y,r:320,t:.6,c:'#ffc933'})}
    else if(D.on<=0&&D.en.length<10){D.on=Math.max(.7,1.9-D.n*.03);dunSpawn(D,dunRndE(D.n,3),false,H*.85,1)}}
}
const dunRndE=(n,mx)=>pick(Object.keys(DEN).filter(k=>DEN[k].from<=n&&DEN[k].cost<=mx&&DEN[k].spd&&(DEN[k].z==null||DEN[k].z==Math.floor((n-1)/5)%5)));
/* totem: fermi, evocano nemici finché non li abbatti */
DEN.totem={e:'🗿',ai:'totem',r:17,hp:62,spd:0,dmg:8,xp:9,c:5,from:99,cost:3,col:'#c9a36a'};
DAI.totem=(D,e)=>{if(e.t<=.6)e.tel=4;if(e.t<=0){e.tel=0;e.t=4.6;if(D.en.length<11){const m=dunMk(D,dunRndE(D.n,2),e.x+dR(-24,24),e.y+30);m.sp=.5;m.aw=1;D.en.push(m)}}};

/* ---------- Forme delle stanze: larghezza e altezza in schermi, masse di muro, dove si entra e dove stanno le porte ---------- */
const DSH={
 sala:{n:'Sala',w:1.4,h:1.35},
 corridoio:{n:'Corridoio',w:1.1,h:2.8},
 salone:{n:'Salone',w:2.5,h:1.3},
 piazza:{n:'Piazza',w:2.1,h:1.9},
 elle:{n:'Gomito',w:2.2,h:2,sx:.24,m:(W,H)=>[[W*.5,H*.42,W*.5,H*.58]]},
 zeta:{n:'Zeta',w:2.2,h:2.2,sx:.26,d:[.52,.97],m:(W,H)=>[[0,WT,W*.46,H*.36],[W*.55,H*.62,W*.45,H*.38]]},
 croce:{n:'Crocevia',w:2.4,h:2.1,d:[.27,.73],m:(W,H)=>[[0,WT,W*.25,H*.28],[W*.75,WT,W*.25,H*.28],[0,H*.68,W*.25,H*.32],[W*.75,H*.68,W*.25,H*.32]]},
 anello:{n:'Anello',w:2.1,h:1.9,m:(W,H)=>[[W*.31,H*.32,W*.38,H*.36]]},
 clessidra:{n:'Clessidra',w:1.8,h:2.1,m:(W,H)=>[[0,H*.38,W*.33,H*.24],[W*.67,H*.38,W*.33,H*.24]]},
 gallerie:{n:'Gallerie',w:2.5,h:1.8,m:(W,H)=>[[W*.29,H*.2,W*.09,H*.22],[W*.29,H*.56,W*.09,H*.2],[W*.62,H*.2,W*.09,H*.22],[W*.62,H*.56,W*.09,H*.2]]},
 serpente:{n:'Serpente',w:1.6,h:2.7,m:(W,H)=>[[0,H*.24,W*.68,38],[W*.32,H*.44,W*.68,38],[0,H*.64,W*.68,38]]},
 ottagono:{n:'Ottagono',w:2.1,h:1.8,d:[.2,.8],m:(W,H)=>[[0,WT,64,110],[64,WT,34,56],[W-64,WT,64,110],[W-98,WT,34,56],[0,H-150,64,150],[64,H-100,34,100],[W-64,H-150,64,150],[W-98,H-100,34,100]]},
 due:{n:'Due camere',w:1.9,h:2.3,m:(W,H)=>[[0,H*.45,W*.38,46],[W*.62,H*.45,W*.38,46]]},
 caverna:{n:'Caverna',w:2,h:2.3,m:(W,H)=>{const o=[];for(let i=0;i<5;i++){const y=H*(.2+i*.13),a=W*(.06+Math.random()*.2),b=W*(.06+Math.random()*.2);o.push([0,y,a,H*.13],[W-b,y,b,H*.13])}return o}}
};
function dunShapeFor(D,n,kd){const K=Object.keys(DSH).filter(k=>k!=D.lsh&&k!=D.lsh2&&(kd!='orda'||/salone|piazza|anello|ottagono|croce/.test(k))),k=n==2&&D.lsh!='salone'&&D.lsh!='corridoio'?pick(['salone','corridoio']):pick(K);D.lsh2=D.lsh;D.lsh=k;const f=n<3?.55:n<5?.68:n<11?.8:.9,S=DSH[k];return f==1?S:Object.assign({},S,{w:Math.max(1,S.w*f),h:Math.max(1,S.h*f)})} // i primi piani sono più raccolti
/* costruisce la stanza e controlla che porte e centro siano raggiungibili: se no riprova */
function dunBuild(D,n,sh,sx,kd){const H=D.H,ov=(a,b,g)=>a[0]-g<b[0]+b[2]&&a[0]+a[2]+g>b[0]&&a[1]-g<b[1]+b[3]&&a[1]+a[3]+g>b[1],y0=H-WB-26;D.rf=null;
  for(let q=0;q<26;q++){D.gk=null;if(kd=='orda'){D.obs=[];D.pit=[];D.spk=[];D.tz=[]}else dunMap(D,n);const m=(sh.m?sh.m(DW,H):[]).map(b=>{const c=b.map(Math.round);if(c[0]<=0){c[2]+=c[0];c[0]=0}c.push(1);return c});
    if(m.length||DW>VW)D.pit=D.pit.filter(b=>b[2]<DW-60);const st=[sx-40,y0-50,80,80],free=b=>!m.some(o=>ov(b,o,20))&&!ov(b,st,0);
    D.obs=D.obs.filter(free).concat(m);D.pit=D.pit.filter(free);D.spk=D.spk.filter(s=>free(s.b));D.tz=D.tz.filter(t=>free([t.x-t.rx,t.y-t.ry,t.rx*2,t.ry*2]));for(const t of D.tz)if(t.to&&!D.tz.includes(t.to))t.dead=1;D.tz=D.tz.filter(t=>!t.dead);
    if(D.pit.some(b=>b[2]>DW-60)){D.rf=null;return}
    const f=dunFlow(D,sx,y0),ds=dunDX(3,sh);if(ds.every(x=>f.F[2*f.C+Math.floor(x/20)]>=0||f.F[3*f.C+Math.floor(x/20)]>=0)){D.rf=f;return}}
  D.gk=null;D.obs=[];D.pit=[];D.spk=[];D.tz=[]}
const dunDX=(c,sh)=>{const [a,b]=sh.d||[.04,.96];return Array.from({length:c},(_,i)=>Math.round(DW*(a+(b-a)*(c==1?.5:c==2?.25+i*.5:.17+i*.33))))};

/* ---------- Mappa del piano: cinque file di stanze collegate, il boss in cima ---------- */
function dunGen(f){const pr=pick([[1,3],[2]]),rows=[[{k:'lotta',to:[0,1,2]}]];
  for(let r=1;r<4;r++){const u=[],pi=pr.includes(r)?Math.floor(Math.random()*3):-1;for(let i=0;i<3;i++){let k,g=0;do k=dunDoorK(null,i!=pi);while((u.includes(k)||i==pi&&!DPEACE[k])&&g++<60);u.push(k)}rows.push(u.map((k,i)=>({k,to:r==3?[0]:i==0?[0,1]:i==2?[1,2]:Math.random()<.5?[0,1,2]:pick([[0,2],[0,1],[1,2]])})))}
  if(!dunOp('nohor')){const r=f==0?pick([2,3]):pick([1,2,3]),R=rows[r],o=R.map((q,i)=>i).filter(i=>!DPEACE[R[i].k]&&R.some((z,j)=>j!=i&&!DPEACE[z.k]));if(o.length)R[pick(o)].k='incubo';if(S_gi('notte')){const r2=pick([1,2,3].filter(q=>q!=r)),Q=rows[r2],o2=Q.map((q,i)=>i).filter(i=>!DPEACE[Q[i].k]);if(o2.length>1)Q[pick(o2)].k='incubo'}} // un incubo per piano, sempre evitabile
  {const S=rows.map((r,i)=>i).filter(i=>i>0&&rows[i].length>1&&rows[i].filter(q=>!DPEACE[q.k]).length>1&&!rows[i].some(q=>q.k=='incubo'));if(S.length&&!rows.some(r=>r.some(q=>q.k=='prova'))){const R=rows[pick(S)],pc=R.findIndex(q=>DPEACE[q.k]);R[pc>=0?pc:Math.floor(Math.random()*R.length)].k='prova'}} // una traversata per piano, quando ci sta
  rows.push([{k:'boss',to:[0]}]);return {f,rows}}
function dunDoors(D,n,kind,sh){const f=Math.floor((n-1)/5),r=(n-1)%5;if(!D.map||D.map.f!==f){D.map=dunGen(f);if(r==0)D.mi=0}const row=D.map.rows[r],me=row[Math.min(row.length-1,D.mi||0)];D.mi=row.indexOf(me);
  if(r==4)return [{x:dunDX(1,sh)[0],k:'lotta',i:0}];const X=dunDX(me.to.length,sh);return me.to.map((i,j)=>{let k=D.map.rows[r+1][i].k;if(DPEACE[kind]&&DPEACE[k])k=D.map.rows[r+1][i].k='lotta';return {x:X[j],k,i}})}

/* ---------- Grimorio: magie da sbloccare fondendo essenze ---------- */
const dunCd=(P,x)=>{P.scd=Math.max(0,P.scd-x);P.sc2=Math.max(0,P.sc2-x)};
const DEB=[['ombra','fuoco'],['gelo','fulmine'],['veleno','vento'],['fuoco','fulmine'],['ombra','vento']],DFC=4;
function dunEss(D,x,y,c){D.es=D.es||{};for(let i=0;i<c;i++){const k=Math.random()<.6?pick(DEB[Math.floor((D.n-1)/5)%DEB.length]):pick(Object.keys(DEL));D.es[k]=(D.es[k]||0)+1;D.fx.push({k:'ess',x,y,vx:dR(-110,110),vy:dR(-170,-60),t:1.1,c:DEL[k].c})}}
/* la terza magia: il primo incrocio di elementi diverso dalle due di partenza */
function dunCombo(a,b){const A=a.split('+'),B=b.split('+');for(const p of [A[0],A[1]])for(const q of [B[1],B[0]]){const k=dunSK(p,q);if(k!=a&&k!=b)return k}return null}
/* elementi in gioco: quello inciso sull'arma e quello della prima magia */
function dunElOf(M,w,rel){const en=(M.en||{})[w]||(M.el||['fuoco','gelo'])[0];if(rel)return [en,rel[1]];if(M.s1){const a=M.s1.split('+');return [en,a.find(k=>k!=en)||a[0]]}return [en,(M.el||['fuoco','gelo'])[1]]}
/* porta i vecchi salvataggi al grimorio: chi usava già un mix lo tiene */
function dunMig(M){M.es=M.es||{};M.en=M.en||{};M.wt=M.wt||{};M.wr=M.wr||{};M.wc=M.wc||{};M.rn=M.rn||{};M.seen=M.seen||{};M.look=M.look||{};M.op=M.op||{};M.sl=M.sl||{};M.en2=M.en2||{};
  if(!M.gr){M.gr={};for(const k in M.sx)if(DSP[k])M.gr[k]=1;M.gr[dunSK(M.el[0],M.el[1])]=1;M.s1=dunSK(M.el[0],M.el[1])}
  for(const k in M.els)M.gr[k+'+'+k]=1;if(!M.gr[M.s1])M.s1=Object.keys(M.gr)[0];if(!M.s2||!M.gr[M.s2]||M.s2==M.s1)M.s2=Object.keys(M.gr).find(k=>k!=M.s1)||null}
function dunFuse2(M,k){const [a,b]=k.split('+');if(M.gr[k]||!M.els[a]||!M.els[b]||(M.es[a]||0)<DFC||(M.es[b]||0)<DFC)return false;M.es[a]-=DFC;M.es[b]-=DFC;M.gr[k]=1;M.seen[k]=1;return true}

/* ---------- Personalizzazione: origine dell'eroe, tempra e rune delle armi ---------- */
const DOR={guerriero:['🛡️','Guerriero','+20 vita, +6% danni',P=>{P.max+=20;P.dm*=1.06}],mago:['🧙','Mago','+20% danni delle magie, ricarica +10%',P=>{P.mg*=1.2;P.cdr*=1.1}],ladro:['🗝️','Ladro','+8% critico, +25% monete',P=>{P.crit+=.08;P.coin+=.25}],ramingo:['🏹','Ramingo','+10% movimento, scatto più rapido',P=>{P.spd*=1.1;P.dmax*=.85}]};
const DRU={ampia:['📏','Ampia','+20% raggio, in mischia e nelle esplosioni; +15% danni alle altre',(P,W)=>W.melee||W.lob?P.area*=1.2:P.dm*=1.15],rapida:['💨','Rapida','+18% velocità d\'attacco, −6% danni',P=>{P.as*=1.18;P.dm*=.94}],pesante:['⚓','Pesante','+25% danni e spinta, −12% velocità',P=>{P.dm*=1.25;P.as*=.88;P.kbm*=1.4}],sete:['🩸','Assetata','ogni colpo ti cura un po\'',P=>P.lst=.45],critica:['🎯','Affilata','+12% critico',P=>P.crit+=.12],arcana:['🔮','Arcana','ogni terzo colpo accorcia le magie di mezzo secondo',P=>P.rar=1]};
const DRP=140,dunTP=u=>Math.round((60+u*70)*Math.pow(1.12,Math.max(0,u-5)));
/* potenziamento delle magie con le essenze: nessun tetto, +10% danni a livello */
const dunSU=(M,k)=>((M.sl||{})[k]||0),dunSUC=u=>3+u*2;
function dunSUp(M,k){const E=[...new Set(k.split('+'))],c=dunSUC(dunSU(M,k));if(!M.gr[k]||E.some(e=>(M.es[e]||0)<c))return false;E.forEach(e=>M.es[e]-=c);M.sl=M.sl||{};M.sl[k]=dunSU(M,k)+1;return true}
/* quanto è forte l'eroe, in un numero solo */
function dunPow(M){const P=dunP(M,M.w,[]),W=DWP[M.w],s=[M.s1,M.s2].filter(Boolean).reduce((t,k)=>t+(1+.08*dunSL(M,k))*(1+.1*dunSU(M,k))*(k.split('+').length>2?1.25:1),0)/2;return Math.round((P.dm*P.as*(1+P.crit)*62+P.mg*P.cdr*s*38)*Math.sqrt(P.max/100/(1-P.arm))*(1+.04*(P.evo||0)+.05*(P.arl||0)))}
function dunCustom(P,M,w){const W=DWP[w],o=DOR[M.or||'guerriero'];if(M.lv)o[3](P);P.dm*=1+.06*((M.wt||{})[w]||0);P.kbm=P.kbm||1;const r=(M.wr||{})[w];if(r&&DRU[r])DRU[r][3](P,W);const e2=(M.en2||{})[w];if(e2&&((M.wt||{})[w]||0)>=5&&e2!=P.el[0])dunInf(P,e2);P.bt=(M.wc||{})[w]||null}
