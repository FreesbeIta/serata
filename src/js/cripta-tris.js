/* =====================================================================
   🗡️ SOTTERRANEI — le 20 fusioni a tre elementi (solo logica)
   Ogni magia vive in D.mg come {k, x, y, t, T, ...}: DMX[k] la fa agire,
   DMD[k] (in cripta-tris-disegno.js) la disegna.
   ===================================================================== */
const DFC3=5;
/* [chiave, nome, descrizione, ricarica, tipo, durata] */
const DTRIS=[
 ['fulmine+fuoco+gelo','Prisma','Tre raggi di colore diverso girano intorno a te come un faro',11,'prisma',2.6],
 ['fulmine+fuoco+ombra','Eclissi','Un sole nero sorge e trafigge i nemici con lame di luce',12,'eclissi',3.4],
 ['fulmine+fuoco+veleno','Reazione a catena','Un nemico esplode, poi il più vicino, poi il prossimo: fino a nove scoppi',10,'catena',3],
 ['fulmine+fuoco+vento','Drago di tempesta','Un drago di fulmini serpeggia nella stanza e azzanna tutti',13,'drago',4.6],
 ['fulmine+gelo+ombra','Gabbia di cristallo','Chiude un gruppo di nemici tra i cristalli, poi va in frantumi',12,'gabbia',2.7],
 ['fulmine+gelo+veleno','Fioritura','Sotto ogni nemico sboccia un fiore di ghiaccio che lo blocca ed esplode',11,'fiori',1.9],
 ['fulmine+gelo+vento','Lance del cielo','File di lance piovono in avanti, una dopo l\'altra',10,'lance',1.7],
 ['fulmine+ombra+veleno','Grande ragnatela','Una tela enorme invischia, avvelena e dà la scossa',12,'tela',5.6],
 ['fulmine+ombra+vento','Stormo di corvi','Quattordici corvi si avventano sui nemici',12,'corvi',4.6],
 ['fulmine+veleno+vento','Medusa','Una medusa gigante fluttua sui nemici e li folgora coi tentacoli',12,'medusa',5.4],
 ['fuoco+gelo+ombra','Orologio infranto','Il tempo si ferma per tutti tranne te, poi riparte di colpo',14,'orologio',2.5],
 ['fuoco+gelo+veleno','Geyser','Nove getti bollenti scoppiano sotto i nemici e li fanno volare',10,'geyser',2.6],
 ['fuoco+gelo+vento','Aurora','Una tenda di luce attraversa lo schermo due volte, ferisce loro e cura te',12,'aurora',2.8],
 ['fuoco+ombra+veleno','Idra','Tre teste d\'idra spuntano da terra e sputano fuoco',13,'idra',5.6],
 ['fuoco+ombra+vento','Fenice nera','Una fenice ti gira intorno, poi si tuffa ed esplode',12,'fenice',2.3],
 ['fuoco+veleno+vento','Girandola','Una girandola impazzita spara scintille in ogni direzione',11,'girandola',2.8],
 ['gelo+ombra+veleno','Cimitero','Lapidi e mani dal terreno trattengono chi ci passa sopra',12,'cimitero',5.4],
 ['gelo+ombra+vento','Luna d\'inverno','Otto falci di luna si allargano a spirale e tornano da te',11,'luna',3.6],
 ['gelo+veleno+vento','Onda abissale','Un\'onda enorme travolge e trascina tutto quello che incontra',11,'onda',1.8],
 ['ombra+veleno+vento','Occhio del caos','Un occhio gigante si apre e il suo sguardo consuma i nemici',13,'occhio',4.6]
];
const DTK={};
for(const [k,n,d,cd,q,T] of DTRIS){DTK[k]=q;DSP[k]=[n,d,cd,(D,P,t,pw)=>{const m={k:q,key:k,x:P.x,y:P.y,t:T,T,tk:0,a:dunFar(D,t),pw,c:k.split('+').map(e=>DEL[e].c)};if(DMI[q])DMI[q](D,P,t,m);D.mg.push(m);D.shake=Math.max(D.shake,.25)}]}
const dunRndP=(D,r)=>{const P=D.p;return [Math.max(30,Math.min(DW-30,P.x+dR(-r,r))),Math.max(WT+30,Math.min(D.H-WB-30,P.y+dR(-r,r)))]};
/* preparazione, per quelle che ne hanno bisogno */
const DMI={
 eclissi(D,P,t,m){m.ray=[];m.y=P.y-95},
 catena(D,P,t,m){m.cur=t;m.x=t?t.x:P.x;m.y=t?t.y:P.y;m.n=0;m.pt=[[m.x,m.y]]},
 drago(D,P,t,m){m.tr=[]},
 gabbia(D,P,t,m){m.x=t?t.x:P.x+P.fx*80;m.y=t?t.y:P.y+P.fy*80;m.r=84},
 fiori(D,P,t,m){m.f=dunNear(D,P.x,P.y,340).slice(0,9).map(e=>({e,x:e.x,y:e.y,a:Math.random()*6}));if(!m.f.length){const [x,y]=dunRndP(D,60);m.f=[{x,y,a:0}]}},
 lance(D,P,t,m){m.l=[];m.n=0},
 tela(D,P,t,m){m.x=t?t.x:P.x;m.y=t?t.y:P.y;m.r=118;m.sk=1;m.s=Math.random()*9},
 corvi(D,P,t,m){m.b=Array.from({length:14},(_,i)=>({x:P.x+dR(-14,14),y:P.y-20+dR(-14,14),vx:Math.cos(i*.45)*200,vy:Math.sin(i*.45)*200,cd:Math.random()*.3,ph:Math.random()*6}))},
 medusa(D,P,t,m){m.z=[]},
 orologio(D,P,t,m){m.eb=1},
 geyser(D,P,t,m){m.g=[];m.n=0},
 aurora(D,P,t,m){m.hit=[{},{}]},
 idra(D,P,t,m){m.h=[[-30,-6],[30,-6],[0,26]].map(([a,b],i)=>({x:Math.max(26,Math.min(DW-26,P.x+a)),y:Math.max(WT+30,Math.min(D.H-WB-20,P.y+b)),tk:.3+i*.18,a:-1.57}))},
 fenice(D,P,t,m){m.tr=[]},
 girandola(D,P,t,m){m.x=Math.max(30,Math.min(DW-30,P.x+Math.cos(m.a)*52));m.y=Math.max(WT+30,Math.min(D.H-WB-30,P.y+Math.sin(m.a)*52))},
 cimitero(D,P,t,m){m.x=t?t.x:P.x;m.y=t?t.y:P.y;m.r=124;m.o=Array.from({length:9},(_,i)=>{const a=i*2.4,r=26+i*10;return [Math.cos(a)*r,Math.sin(a)*r*.75,i%3]})},
 onda(D,P,t,m){m.d=t&&t.y>P.y+30?1:-1;m.y=P.y-m.d*70;m.hit=[]},
 occhio(D,P,t,m){m.y=P.y-46}
};
/* azione a ogni passo. go(iv) = vero ogni iv secondi */
const DMX={
 prisma(D,m,dt,P,go){m.x=P.x;m.y=P.y;m.a+=dt*2.9;if(go(.12)){const E=m.key.split('+');for(let i=0;i<3;i++){const cx=Math.cos(m.a+i*2.094),cy=Math.sin(m.a+i*2.094);for(const e of dunNear(D,P.x,P.y,290)){const px=e.x-P.x,py=e.y-P.y;if(px*cx+py*cy>0&&Math.abs(px*cy-py*cx)<13+e.r){dunMark(e,E[i]);dunHit(D,e,m.pw(1),m.a)}}}}},
 eclissi(D,m,dt,P,go){for(const r of m.ray)r.t-=dt;m.ray=m.ray.filter(r=>r.t>0);if(m.T-m.t>.5&&go(.2)){const L=dunNear(D,P.x,P.y,340);if(L.length){const e=pick(L);m.ray.push({x:e.x,y:e.y,t:.3});dunSfx('zap');for(const o of dunNear(D,e.x,e.y,28)){o.burn=2;dunHit(D,o,m.pw(1.3),0)}}}},
 catena(D,m,dt,P,go){if(go(.27)){m.n++;D.fx.push({k:'bo',x:m.x,y:m.y,r:56,t:.38,c:'tox'});D.shake=Math.max(D.shake,.3);dunSfx('boom');dunPart(D,m.x,m.y,'#c8f560',12,200);dunPart(D,m.x,m.y,'#ff9a3a',8,160);for(const e of dunNear(D,m.x,m.y,52)){e.poi=5;e.pt=3;dunHit(D,e,m.pw(2),Math.atan2(e.y-m.y,e.x-m.x),0,160)}
   let n=null,bd=260;for(const e of dunNear(D,m.x,m.y,260)){const d=Math.hypot(e.x-m.x,e.y-m.y)+(e.ct===m?90:0);if(d<bd){bd=d;n=e}}if(!n||m.n>=9){m.t=Math.min(m.t,.3);m.tk=9}else{n.ct=m;m.x=n.x;m.y=n.y;m.pt.push([n.x,n.y])}}},
 drago(D,m,dt,P){let t=null,b=1e9;for(const e of dunNear(D,m.x,m.y,500)){const d=Math.hypot(e.x-m.x,e.y-m.y)+(e.dgc>0?170:0);if(d<b){b=d;t=e}}const w=t?Math.atan2(t.y-m.y,t.x-m.x):Math.atan2(P.y-m.y,P.x-m.x)+1.2;let da=w-m.a;da=Math.atan2(Math.sin(da),Math.cos(da));m.a+=Math.max(-5*dt,Math.min(5*dt,da))+Math.sin(m.t*9)*dt*1.6;m.x=Math.max(16,Math.min(DW-16,m.x+Math.cos(m.a)*285*dt));m.y=Math.max(WT+10,Math.min(D.H-WB-10,m.y+Math.sin(m.a)*285*dt));m.tr.unshift([m.x,m.y,m.a]);if(m.tr.length>42)m.tr.pop();
   for(const e of D.en){if(e.dgc>0)e.dgc-=dt}for(let i=0;i<m.tr.length;i+=7)for(const e of dunNear(D,m.tr[i][0],m.tr[i][1],i?12:20))if(!(e.dgc>0)){e.dgc=.42;e.burn=2;e.shk=2;dunHit(D,e,m.pw(i?1.1:2),m.a,0,120)}},
 gabbia(D,m,dt,P,go){for(const e of dunNear(D,m.x,m.y,m.r+6)){if(e.k!='boss'){e.stn=Math.max(e.stn,.12);const d=Math.hypot(e.x-m.x,e.y-m.y);if(d>m.r-e.r&&d>1){e.x=m.x+(e.x-m.x)/d*(m.r-e.r);e.y=m.y+(e.y-m.y)/d*(m.r-e.r)}}}if(go(.3))for(const e of dunNear(D,m.x,m.y,m.r)){e.shk=2;dunHit(D,e,m.pw(.7),0)}
   if(m.t<=0){D.shake=.6;dunSfx('boom');dunPart(D,m.x,m.y,'#c9efff',26,300);dunPart(D,m.x,m.y,'#b06cff',14,240);for(let i=0;i<12;i++){const a=i*.5236;D.sh.push({x:m.x+Math.cos(a)*20,y:m.y+Math.sin(a)*20,vx:Math.cos(a)*330,vy:Math.sin(a)*330,r:7,dmg:m.pw(1),pierce:2,bnc:0,life:.7,hit:[],boom:0,ice:1,a,w:'scheggia'})}for(const e of dunNear(D,m.x,m.y,m.r+10))dunHit(D,e,m.pw(3.6),0)}},
 fiori(D,m,dt,P,go){for(const f of m.f)if(f.e&&!f.e.dead){f.x=f.e.x;f.y=f.e.y;if(f.e.k!='boss')f.e.stn=Math.max(f.e.stn,.1)}if(go(.4))for(const f of m.f)for(const e of dunNear(D,f.x,f.y,16)){e.poi=5;e.pt=3;dunHit(D,e,m.pw(.5),0)}
   if(m.t<=0){D.shake=.45;dunSfx('boom');for(const f of m.f){D.fx.push({k:'pet',x:f.x,y:f.y,t:.55,a:f.a});for(const e of dunNear(D,f.x,f.y,42)){e.slow=2;dunHit(D,e,m.pw(3.2),Math.atan2(e.y-f.y,e.x-f.x),0,90)}}}},
 lance(D,m,dt,P,go){for(const l of m.l)if(l.t>0&&(l.t-=dt)<=.28&&!l.h){l.h=1;D.shake=Math.max(D.shake,.16);for(const e of dunNear(D,l.x,l.y,19)){if(e.k!='boss')e.frz=Math.max(e.frz||0,.9);e.shk=2;dunHit(D,e,m.pw(2.1),m.a)}}if(m.n<7&&go(.15)){const i=m.n++,cx=Math.cos(m.a),cy=Math.sin(m.a);dunSfx('sh');for(let j=-2;j<3;j++){const x=m.x+cx*(46+i*42)-cy*j*36,y=m.y+cy*(46+i*42)+cx*j*36;if(x>12&&x<DW-12&&y>WT+8&&y<D.H-WB-6)m.l.push({x,y,t:.5})}}},
 tela(D,m,dt,P,go){if(go(.4))for(const e of dunNear(D,m.x,m.y,m.r)){if(e.k!='boss')e.slow=1;e.poi=Math.min(5,(e.poi||0)+1);e.pt=3;dunHit(D,e,m.pw(.5),0)}m.fl=Math.max(0,(m.fl||0)-dt);if((m.sk-=dt)<=0){m.sk=1.1;m.fl=.3;dunSfx('zap');for(const e of dunNear(D,m.x,m.y,m.r)){if(e.k!='boss')e.stn=Math.max(e.stn,.35);dunHit(D,e,m.pw(1.3),0)}}},
 corvi(D,m,dt,P){const L=dunNear(D,P.x,P.y,360);m.b.forEach((b,i)=>{b.cd-=dt;const t=L.length?L[i%L.length]:null,gx=t?t.x:P.x+Math.cos(m.t*3+i)*50,gy=t?t.y-6:P.y-20+Math.sin(m.t*3+i)*30,d=Math.hypot(gx-b.x,gy-b.y)||1,k=Math.min(1,dt*(b.cd>0?1.2:5));b.vx+=((gx-b.x)/d*300-b.vx)*k;b.vy+=((gy-b.y)/d*300-b.vy)*k;b.x+=b.vx*dt;b.y+=b.vy*dt;if(t&&b.cd<=0&&d<t.r+10&&!t.dead){b.cd=.42;dunHit(D,t,m.pw(.5),Math.atan2(b.vy,b.vx),0,25)}})},
 medusa(D,m,dt,P,go){for(const z of m.z)z.t-=dt;m.z=m.z.filter(z=>z.t>0);const L=dunNear(D,m.x,m.y,420);let t=null,b=1e9;for(const e of L){const d=Math.hypot(e.x-m.x,e.y-m.y);if(d<b){b=d;t=e}}if(t&&b>30){m.x+=(t.x-m.x)/b*95*dt;m.y+=(t.y-m.y)/b*95*dt}if(go(.32)){const N=dunNear(D,m.x,m.y,105).slice(0,5);if(N.length)dunSfx('zap');for(const e of N){m.z.push({x:e.x,y:e.y,t:.2});e.poi=Math.min(5,(e.poi||0)+1);e.pt=3;dunHit(D,e,m.pw(.75),0)}}},
 orologio(D,m,dt,P){m.x=P.x;m.y=P.y;D.eb=[];for(const e of dunNear(D,P.x,P.y,420)){if(e.k=='boss')e.slow=1;else e.stn=Math.max(e.stn,.15)}D.mt=[];D.wv=[];if(m.t<=0){D.shake=.7;dunSfx('boom');D.fx.push({k:'nv',x:P.x,y:P.y,r:330,t:.6,c:'#ffd9a0'});for(const e of dunNear(D,P.x,P.y,420)){e.burn=2;dunHit(D,e,m.pw(5.5),Math.atan2(e.y-P.y,e.x-P.x),0,340)}}},
 geyser(D,m,dt,P,go){for(const g of m.g)g.t-=dt;m.g=m.g.filter(g=>g.t>0);if(m.n<9&&go(.2)){m.n++;const L=dunNear(D,P.x,P.y,320),e=L.length?pick(L):null,[x,y]=e?[e.x,e.y]:dunRndP(D,130);m.g.push({x,y,t:.75,s:Math.random()*9});D.shake=Math.max(D.shake,.2);dunSfx('boom');for(const o of dunNear(D,x,y,34)){o.slow=o.k=='boss'?0:1.5;o.poi=Math.min(5,(o.poi||0)+2);o.pt=3;dunHit(D,o,m.pw(2.3),Math.random()*6.28,0,330)}}},
 aurora(D,m,dt,P){const q=1-m.t/m.T,s=q<.5?0:1,k=s?1-(q-.5)*2:q*2,cx=D.cx0==null?Math.max(0,Math.min(DW-(D.vw||VW),P.x-(D.vw||VW)/2)):D.cx0;m.x=cx-30+k*((D.vw||VW)+60);for(const e of dunNear(D,P.x,P.y,420))if(Math.abs(e.x-m.x)<20+e.r&&m['e'+s]!==1){const H=m.hit[s];e.id9=e.id9||Math.random();if(H[e.id9])continue;H[e.id9]=1;e.burn=2;if(e.k!='boss')e.slow=2;dunHit(D,e,m.pw(3.4),s?3.14:0,0,120)}if(!m['p'+s]&&Math.abs(P.x-m.x)<20){m['p'+s]=1;P.hp=Math.min(P.max,P.hp+P.max*.07);dunSay(D,P.x,P.y-28,'+7% ❤️','#9ff5c8')}},
 idra(D,m,dt,P){for(const h of m.h){let t=null,b=330;for(const e of dunNear(D,h.x,h.y,330)){const d=Math.hypot(e.x-h.x,e.y-h.y);if(d<b){b=d;t=e}}if(t)h.a=Math.atan2(t.y-h.y,t.x-h.x);h.sp=Math.max(0,(h.sp||0)-dt);if((h.tk-=dt)<=0&&t){h.tk=.55;h.sp=.2;dunSfx('sh');D.sh.push({x:h.x+Math.cos(h.a)*12,y:h.y-20+Math.sin(h.a)*12,vx:Math.cos(h.a)*270,vy:Math.sin(h.a)*270,r:8,dmg:m.pw(1.15),pierce:0,bnc:0,life:2,hit:[],boom:0,home:1,poi:1,ex:m.pw(.5),a:h.a,w:'sputo'})}}},
 fenice(D,m,dt,P){const q=m.T-m.t;if(q<1.5){m.a+=dt*7;const nx=P.x+Math.cos(m.a)*88,ny=P.y+Math.sin(m.a)*74;m.d=Math.atan2(ny-m.y,nx-m.x);m.x=nx;m.y=ny;for(const e of dunNear(D,m.x,m.y,24))if(!(e.fnc>D.t)){e.fnc=D.t+.35;e.burn=2.5;dunHit(D,e,m.pw(1.4),m.d,0,140)}}
   else{if(!m.go){let t=null,b=1e9;for(const e of dunNear(D,P.x,P.y,340)){const d=e.k=='boss'?0:-dunNear(D,e.x,e.y,60).length;if(d<b){b=d;t=e}}m.go=t||{x:P.x+P.fx*100,y:P.y+P.fy*100};m.sx=m.x;m.sy=m.y;m.g0=m.t}const k=1-m.t/m.g0;m.d=Math.atan2(m.go.y-m.y,m.go.x-m.x);m.x=m.sx+(m.go.x-m.sx)*k*k;m.y=m.sy+(m.go.y-m.sy)*k*k}m.tr.unshift([m.x,m.y]);if(m.tr.length>16)m.tr.pop();
   if(m.t<=0){D.shake=.6;dunSfx('boom');D.fx.push({k:'bo',x:m.x,y:m.y,r:95,t:.38,c:'omb'},{k:'nv',x:m.x,y:m.y,r:120,t:.5,c:'#ff7a3a'});dunPart(D,m.x,m.y,'#ff7a3a',22,260);for(const e of dunNear(D,m.x,m.y,92))dunHit(D,e,m.pw(5.5),Math.atan2(e.y-m.y,e.x-m.x),0,300);dunZone(D,m.x,m.y,62,3.5,1.1,'fuoco')}},
 girandola(D,m,dt,P,go){m.a+=dt*9;if(go(.075)){m.i=(m.i||0)+1;for(let i=0;i<3;i++){const a=m.a+i*2.094;D.sh.push({x:m.x,y:m.y,vx:Math.cos(a)*250,vy:Math.sin(a)*250,r:5,dmg:m.pw(.62),pierce:1,bnc:1,life:1.05,hit:[],boom:0,poi:i==1?1:0,a,ci:(m.i+i)%5,w:'scintilla'})}if(m.i%4==0)dunSfx('sh')}},
 cimitero(D,m,dt,P,go){if(go(.45)){for(const e of dunNear(D,m.x,m.y,m.r)){e.grb=D.t+.5;if(e.k!='boss'){e.slow=1.2;e.stn=Math.max(e.stn,.24)}dunHit(D,e,m.pw(.72),0)}}},
 luna(D,m,dt,P){m.x=P.x;m.y=P.y;m.a+=dt*3.3;const q=1-m.t/m.T;m.r=26+150*Math.sin(q*Math.PI);for(let i=0;i<8;i++){const a=m.a+i*.785;for(const e of dunNear(D,P.x+Math.cos(a)*m.r,P.y+Math.sin(a)*m.r,14))if(!(e.lnc>D.t)){e.lnc=D.t+.3;if(e.k!='boss')e.slow=2;dunHit(D,e,m.pw(1.35),a,0,130)}}},
 onda(D,m,dt,P){m.y+=m.d*330*dt;D.eb=D.eb.filter(b=>Math.abs(b.y-m.y)>24);for(const e of D.en){if(e.dead||e.sp>0||Math.abs(e.x-P.x)>300)continue;if(Math.abs(e.y-m.y)<24+e.r){if(e.k!='boss'&&e.spd){e.y+=m.d*300*dt;e.stn=Math.max(e.stn,.25)}if(!m.hit.includes(e)){m.hit.push(e);e.poi=4;e.pt=4;if(e.k!='boss')e.slow=3;dunHit(D,e,m.pw(4.6),m.d*1.57)}}}if(m.y<WT||m.y>D.H-WB)m.t=0},
 occhio(D,m,dt,P,go){m.x+=(P.x-m.x)*Math.min(1,dt*3);m.y+=(P.y-46-m.y)*Math.min(1,dt*3);let t=null,b=1e9;for(const e of dunNear(D,P.x,P.y,300)){const d=Math.hypot(e.x-m.x,e.y-m.y);if(d<b){b=d;t=e}}if(t){let da=Math.atan2(t.y-m.y,t.x-m.x)-m.a;da=Math.atan2(Math.sin(da),Math.cos(da));m.a+=Math.max(-4*dt,Math.min(4*dt,da))}if(m.T-m.t>.35&&go(.16))for(const e of dunNear(D,m.x,m.y,270)){let da=Math.atan2(e.y-m.y,e.x-m.x)-m.a;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)<.36){e.poi=Math.min(5,(e.poi||0)+1);e.pt=2;dunHit(D,e,m.pw(.62),m.a,0,30)}}}
};
function dunMg(D,dt){const P=D.p;for(const m of D.mg){m.t-=dt;if(DMX[m.k])DMX[m.k](D,m,dt,P,iv=>(m.tk-=dt)<=0?(m.tk=iv,true):false)}D.mg=D.mg.filter(m=>m.t>0)}
/* veste nuova per i mix a due: un disegno in più, solo da vedere */
const DVS={'gelo+gelo':['fiocco',.9],'veleno+veleno':['teschiogas',2.2],'fuoco+gelo':['sbuffi',.9],'fulmine+fuoco':['elica',.55],'gelo+veleno':['radici',1],'fulmine+veleno':['bio',1],'fulmine+fulmine':['sigillo',1.3],'fuoco+fuoco':['cratere',1.6],'vento+vento':['foglie',2],'fulmine+gelo':['stella',.8],'ombra+vento':['falce',.7],'fuoco+veleno':['ampolle',.8]};
for(const k in DVS){const f=DSP[k][3],[q,T]=DVS[k];DSP[k][3]=(D,P,t,pw)=>{f(D,P,t,pw);const L=q=='radici'||q=='bio'?dunNear(D,P.x,P.y,340).slice(0,10).map(e=>[e.x,e.y]):null;D.mg.push({k:q,v:1,x:q=='cratere'||q=='teschiogas'||q=='ampolle'?(t?t.x:P.x+P.fx*(q=='cratere'?90:0)):P.x,y:q=='cratere'||q=='teschiogas'||q=='ampolle'?(t?t.y:P.y+P.fy*(q=='cratere'?90:0)):P.y,t:T,T,a:dunFar(D,t),L})}}
/* fusione dal vivo: se le due magie insieme hanno tre elementi diversi nasce una magia a tre */
const dunCombo2=dunCombo;
dunCombo=function(a,b){const U=[...new Set(a.split('+').concat(b.split('+')))].slice(0,3);if(U.length==3){const k=U.sort().join('+');if(k!=a&&k!=b)return k}return dunCombo2(a,b)};
const dunNeed3=k=>{const E=[...new Set(k.split('+'))];return E.length==3?DFC3:DFC};
dunFuse2=function(M,k){const E=[...new Set(k.split('+'))],c=dunNeed3(k);if(M.gr[k]||!DSP[k]||E.some(e=>!M.els[e]||(M.es[e]||0)<c))return false;E.forEach(e=>M.es[e]-=c);M.gr[k]=1;M.seen[k]=1;return true};
