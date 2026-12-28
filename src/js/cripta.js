/* =====================================================================
   Party 18+ — 🗡️ SOTTERRANEI (azione in tempo reale, da solo)
   Ti muovi con il pollice, l'eroe attacca da solo il nemico più vicino,
   💨 è lo scatto per schivare, ⚡ è l'abilità speciale dell'arma. Stanza dopo stanza, un boss ogni 5.
   A ogni livello scegli un talento; le monete comprano migliorie fisse.

   dunStep(D,dt) è logica pura (niente schermo): la usano anche i test e
   tools/bilancia_cripta.js. Il disegno è in js/cripta-disegno.js.
   Salvataggio in S.dun: {coins, up, best, w, run}. La discesa si salva
   all'inizio di ogni stanza.
   ===================================================================== */
let DW=360; // larghezza della stanza in corso: cambia da stanza a stanza
const VW=360,WM=10,DG=34,WT=34,WB=38; // VW = larghezza dello schermo // larghezza logica, spessore muri, mezza porta, muro di fondo, fascia in basso con le barre
const dR=(a,b)=>a+Math.random()*(b-a);
/* Armi. k = tipo di attacco: arc (fendente), thrust (affondo), slam (schianto), shot (proiettili).
   cls decide l'abilità speciale: m mischia, r tiro, g magia, t lancio. */
const DWP={
 spada:{e:'⚔️',t:'Spada',d:'Fendente ad arco su chi ti sta vicino.',cd:.4,dmg:1.95,k:'arc',melee:1,rng:72,half:1.25,kb:130,col:'#7c5cff',cls:'m',price:0},
 lancia:{e:'🔱',t:'Lancia',d:'Affondo lungo e sottile: trapassa tutti quelli in fila.',cd:.5,dmg:1.25,k:'thrust',melee:1,rng:104,kb:170,col:'#2f8fd0',cls:'m',price:120},
 martello:{e:'🔨',t:'Martello',d:'Lento ma devastante: uno schianto ad area che stordisce.',cd:1,dmg:2.3,k:'slam',melee:1,rng:78,kb:330,col:'#b0562f',cls:'m',price:160},
 frusta:{e:'➰',t:'Frusta',d:'Lunghissima e veloce: danni bassi, ma rallenta chi tocca.',cd:.36,dmg:.7,k:'arc',melee:1,rng:104,half:.75,slow:1,kb:60,col:'#c9963a',cls:'m',price:280},
 falce:{e:'🌙',t:'Falce',d:'Mieti tutto intorno a te e rubi vita a ogni colpo.',cd:.8,dmg:1.95,k:'arc',melee:1,rng:72,half:3.2,leech:.6,kb:130,col:'#8e3fb0',cls:'m',price:500},
 arco:{e:'🏹',t:'Arco',d:'Frecce veloci e lontane. Tira solo quando ti fermi.',cd:.48,dmg:.86,k:'shot',sp:430,still:1,kb:110,col:'#2f9d6c',cls:'r',price:0},
 pugnali:{e:'🗡️',t:'Pugnali',d:'Tre lame a ventaglio, velocissime ma a corto raggio. Critici +10%.',cd:.3,dmg:.36,k:'shot',sp:420,n:3,spread:.2,life:.42,crit:.1,pr:4,kb:40,col:'#3aa7a0',cls:'r',price:80},
 balestra:{e:'🎯',t:'Balestra',d:'Dardi pesanti che trapassano tre nemici. Lenta, solo da fermo.',cd:.95,dmg:1.85,k:'shot',sp:540,still:1,pierce:2,pr:6,kb:200,col:'#5d6b8a',cls:'r',price:200},
 bastone:{e:'🪄',t:'Bastone',d:'Sfere lente che attraversano tutti i nemici.',cd:.85,dmg:.98,k:'shot',sp:210,pierce:99,pr:9,kb:60,col:'#3a7bd5',cls:'g',price:240,unl:8},
 tomo:{e:'📖',t:'Tomo',d:'Due dardi magici che inseguono il bersaglio da soli.',cd:.85,dmg:.64,k:'shot',sp:200,n:2,spread:.9,home:1,life:3,pr:6,kb:50,col:'#b0489a',cls:'g',price:320},
 ascia:{e:'🪓',t:'Ascia',d:'La lanci e torna indietro: colpisce due volte. Solo da fermo.',cd:1.1,dmg:.76,k:'shot',sp:330,boom:1,still:1,pr:11,kb:160,col:'#c0563a',cls:'t',price:360,unl:15},
 bombe:{e:'💣',t:'Bombe',d:'Le lanci sul nemico ed esplodono ad area.',cd:1.1,dmg:1.8,k:'shot',lob:1,sp:0,kb:0,col:'#566070',cls:'t',price:420}
};
/* Risveglio: a maestria 5 ogni arma cambia davvero */
const DEVO={spada:['Lama doppia','fendente più ampio e +15% danni',P=>P.multi++],lancia:['Punta assassina','+12% critici',P=>P.crit+=.12],martello:['Terremoto','schianto più grande del 30%',P=>P.area*=1.3],frusta:['Schiocco','+18% velocità d\'attacco',P=>P.as*=1.18],
 falce:['Mietitrice','+20% danni',P=>P.dm*=1.2],arco:['Doppia freccia','una freccia in più',P=>P.multi++],pugnali:['Lame avvelenate','+10% critici e +10% danni',P=>{P.crit+=.1;P.dm*=1.1}],balestra:['Perforante','trapassa altri due nemici',P=>P.pierce+=2],
 bastone:['Canalizzazione','+20% velocità d\'attacco',P=>P.as*=1.2],tomo:['Terzo dardo','un dardo in più',P=>P.multi++],ascia:['Ascia pesante','+22% danni',P=>P.dm*=1.22],bombe:['Polvere nera','esplosioni più grandi del 30%',P=>P.area*=1.3]};
const DULT={m:['Turbine','Giri su te stesso: colpisci tutti intorno e sei intoccabile'],r:['Pioggia di colpi','Tre raffiche in tutte le direzioni'],g:['Nova di gelo','Un\'esplosione che ferisce, congela e cancella i proiettili vicini'],t:['Tempesta','Otto lanci in tutte le direzioni']};
/* Elementi: il primo infonde l'arma, i due insieme decidono la magia (10 combinazioni) */
const DEL={fuoco:{e:'🔥',t:'Fuoco',c:'#ff7a3a',d:'i colpi bruciano',price:0},gelo:{e:'❄️',t:'Gelo',c:'#7fd8ff',d:'i colpi rallentano',price:0},fulmine:{e:'⚡',t:'Fulmine',c:'#ffe45a',d:'ogni 4 colpi parte un fulmine a catena',price:150},veleno:{e:'☠️',t:'Veleno',c:'#8be04e',d:'i colpi avvelenano, e il veleno si accumula',price:250}};
const dunSK=(a,b)=>[a,b].sort().join('+');
const dunNear=(D,x,y,r)=>D.en.filter(e=>!e.dead&&e.sp<=0&&Math.hypot(e.x-x,e.y-y)<r+e.r);
const dunZone=(D,x,y,r,t,dps,k)=>D.zn.push({x,y,r,t,T:t,dps,k,tk:0});
/* [nome, descrizione, ricarica in secondi, effetto(D,P,bersaglio,pw)]  pw(m) = danno magico */
const DSP={
 'fuoco+fuoco':['Meteora','Una meteora cade sul nemico e lascia il terreno in fiamme',7,(D,P,t,pw)=>{const x=t?t.x:P.x+P.fx*90,y=t?t.y:P.y+P.fy*90;D.lob.push({x,y:y-260,tx:x,ty:y,t:.5,T:.5,r:78,dmg:pw(6),k:'met',zone:['fuoco',62,4,1.3]})}],
 'gelo+gelo':['Bufera','Congela sul posto tutti i nemici vicini',8,(D,P,t,pw)=>{D.fx.push({k:'nv',x:P.x,y:P.y,r:175,t:.5});for(const e of dunNear(D,P.x,P.y,175)){e.frz=e.k=='boss'?1:2.6;dunHit(D,e,pw(3),0)}}],
 'fulmine+fulmine':['Tempesta di fulmini','Sette fulmini cadono sui nemici, uno dopo l\'altro',7,(D,P,t,pw)=>{for(let i=0;i<7;i++)D.sq.push({t:i*.13,f:()=>{const L=dunNear(D,P.x,P.y,340);if(!L.length)return;const e=pick(L);D.fx.push({k:'lt',x:e.x,y:e.y,t:.22});D.shake=Math.max(D.shake,.15);dunSfx('zap');dunHit(D,e,pw(2.6),0)}})}],
 'veleno+veleno':['Nube tossica','Una nube velenosa resta a terra e consuma chi ci entra',8,(D,P,t)=>dunZone(D,t?t.x:P.x,t?t.y:P.y,95,6,1.7,'veleno')],
 'fuoco+gelo':['Scoppio di vapore','Un\'onda che ferisce, respinge i nemici e cancella i proiettili',6,(D,P,t,pw)=>{D.fx.push({k:'rg',x:P.x,y:P.y,r:150,t:.45,c:'#fff'},{k:'bo',x:P.x,y:P.y,r:95,t:.38,c:'vap'});P.inv=Math.max(P.inv,.6);D.eb=D.eb.filter(b=>Math.hypot(b.x-P.x,b.y-P.y)>150);
   for(const e of dunNear(D,P.x,P.y,145)){const a=Math.atan2(e.y-P.y,e.x-P.x);if(e.k!='boss'){e.x+=Math.cos(a)*55;e.y+=Math.sin(a)*55;e.frz=.4}dunHit(D,e,pw(3.5),a)}}],
 'fulmine+fuoco':['Raggio al plasma','Un raggio che trapassa e brucia tutto ciò che incontra',6,(D,P,t,pw)=>{const a=t?Math.atan2(t.y-P.y,t.x-P.x):Math.atan2(P.fy,P.fx),cx=Math.cos(a),cy=Math.sin(a);P.aa=a;D.fx.push({k:'bm',x:P.x,y:P.y,cx,cy,t:.32,c:'#ffb347'});D.shake=.4;
   for(const e of dunNear(D,P.x,P.y,340)){const px=e.x-P.x,py=e.y-P.y;if(px*cx+py*cy>0&&Math.abs(px*cy-py*cx)<16+e.r){e.burn=3;dunHit(D,e,pw(6.5),a)}}}],
 'fuoco+veleno':['Fuoco greco','Tre pozze ardenti e tossiche sotto i nemici più vicini',8,(D,P,t,pw)=>{const L=dunNear(D,P.x,P.y,340).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y)).slice(0,3);if(!L.length)L.push({x:P.x+P.fx*80,y:P.y+P.fy*80});
   L.forEach((e,i)=>D.lob.push({x:P.x,y:P.y,tx:e.x,ty:e.y,t:.4+i*.08,T:.4+i*.08,r:40,dmg:pw(1.5),k:'bomb',zone:['greco',48,5,2]}))}],
 'fulmine+gelo':['Schegge folgoranti','Sei schegge di ghiaccio inseguono i nemici e li rallentano',6,(D,P,t,pw)=>{for(let i=0;i<6;i++){const a=i*1.047;D.sh.push({x:P.x,y:P.y,vx:Math.cos(a)*230,vy:Math.sin(a)*230,r:6,dmg:pw(1.7),pierce:0,bnc:0,life:3,hit:[],boom:0,home:1,ice:1,a,w:'scheggia'})}}],
 'gelo+veleno':['Gelo putrido','Tutti i nemici della stanza vengono rallentati e avvelenati',9,(D,P,t,pw)=>{D.fx.push({k:'nv',x:P.x,y:P.y,r:380,t:.6,c:'#8be04e'});for(const e of dunNear(D,P.x,P.y,340)){if(e.k!='boss')e.slow=4.5;e.poi=5;e.pt=5;dunHit(D,e,pw(1.5),0)}}],
 'fulmine+veleno':['Contagio','Una scarica salta di nemico in nemico e li avvelena tutti',7,(D,P,t,pw)=>{let from=P;const done=[];for(let i=0;i<10;i++){let n=null,bd=i?170:400;for(const e of dunNear(D,from.x,from.y,bd)){if(done.includes(e))continue;const d=Math.hypot(e.x-from.x,e.y-from.y);if(d<bd){bd=d;n=e}}if(!n)break;
   D.fx.push({k:'z',x:from.x,y:from.y,x2:n.x,y2:n.y,t:.3,c:'#8be04e'});done.push(n);n.poi=Math.min(5,(n.poi||0)+3);n.pt=4;dunHit(D,n,pw(2.2),0);from=n}dunSfx('zap')}]
};
function dunSpell(D,slot){slot=slot||0;const P=D.p,cd=slot?'sc2':'scd',cm=slot?'sm2':'smax',K=P.sp[slot];if(!K||P[cd]>0||D.pause||D.dead||D.fall>0)return false;const S=DSP[K],KE=K.split('+'),M=D.meta||{},g=dunSL(M,K);let t=null,bd=1e9;for(const e of dunNear(D,P.x,P.y,340)){const d=e===D.lk?-1:Math.hypot(e.x-P.x,e.y-P.y);if(d<bd){bd=d;t=e}}
  if(!t&&!D.pause&&D.clear)return false;D.casts=(D.casts||0)+1;if(!D.eco)dunMemCast(D,K);(M.sx=M.sx||{})[K]=(M.sx[K]||0)+1;
  const free=P.arci&&D.casts%3==0,pw=f=>m=>10*m*P.dm*P.mg*(1+.08*g)*(1+.1*dunSU(M,K))*f*dunMemMul(D,K);P[cd]=P[cm]=free?.4:S[2]/P.cdr*(g>=3?.85:1)*Math.max(.7,1-.01*dunSU(M,K));P.rc=1;P.cst=.35;if(P.ar=='drago')P.fla=3+.6*P.arl;
  D.fx.push({k:'run',x:P.x,y:P.y+8,t:.75,T:.75,c1:DEL[KE[0]].c,c2:DEL[KE[1]].c,c3:KE[2]?DEL[KE[2]].c:null});D.tint={c:DEL[KE[1]].c,t:.25};dunSfx('ult');if(free)dunSay(D,P.x,P.y-34,'Gratis!','#8fe0ff');S[3](D,P,t,pw(1));
  const tx=t?t.x:P.x,ty=t?t.y:P.y,els=KE;
  /* fusione dal vivo: due magie diverse una dopo l'altra ne fanno nascere una terza dai loro elementi */
  const pv=D.lcs;D.lcs={K,t:D.t,slot};if(pv&&pv.slot!==slot&&D.t-pv.t<2.6){D.lcs=null;const k3=dunCombo(pv.K,K);if(k3){const F=DSP[k3];M.seen=M.seen||{};M.seen[k3]=1;D.combos=(D.combos||0)+1;dunEv(D,'comb');D.sq.push({t:.4,f:()=>{dunSay(D,P.x,P.y-40,'✨ '+F[0],'#ff9aec');D.fx.push({k:'run',x:P.x,y:P.y+8,t:.9,T:.9,c1:DEL[k3.split('+')[0]].c,c2:DEL[k3.split('+')[1]].c,c3:k3.split('+')[2]?DEL[k3.split('+')[2]].c:null},{k:'nv',x:P.x,y:P.y,r:90,t:.4,c:'#ff9aec'});D.shake=Math.max(D.shake,.25);dunSfx('lv');F[3](D,P,t&&!t.dead?t:dunNear(D,P.x,P.y,340)[0]||null,pw(k3.split('+').length>2?.55:.65))}})}}
  D.sq.push({t:.35,f:()=>{dunTerr(D,P.x,P.y,60,els);dunTerr(D,tx,ty,80,els)}});
  if(g>=5)D.sq.push({t:.2,f:()=>{D.fx.push({k:'nv',x:P.x,y:P.y,r:130,t:.45,c:DEL[els[0]].c},{k:'nv',x:P.x,y:P.y,r:95,t:.45,c:DEL[els[1]].c});for(const e of dunNear(D,P.x,P.y,130)){for(const q of els)dunMark(e,q);dunHit(D,e,pw(1)(1.2),0)}}});
  if(P.resid)dunZone(D,tx,ty,46,3.5,.9,els[0]=='veleno'||els[1]=='veleno'?'veleno':'fuoco');
  if(P.pw.eco)D.sq.push({t:.5,f:()=>S[3](D,P,t&&!t.dead?t:dunNear(D,P.x,P.y,340)[0]||null,pw(.5))});return true}
/* lascia addosso al nemico il segno di un elemento */
function dunMark(e,q){const b=e.k=='boss';if(q=='fuoco')e.burn=2.5;else if(q=='gelo'){if(!b)e.slow=2}else if(q=='fulmine')e.shk=2.5;else if(q=='veleno'){e.poi=Math.min(5,(e.poi||0)+2);e.pt=3}}
/* Statistiche dell'eroe: 2 punti per livello, restano per sempre */
const DST={f:['💪','Forza','+4% danni delle armi'],a:['🦶','Agilità','+2% velocità d\'attacco, +0,8% movimento'],v:['❤️','Vigore','+8 vita, +0,5% difesa'],m:['🔮','Arcano','+6% danni delle magie, +3% ricarica di magia e abilità'],l:['🍀','Fortuna','+1,5% critico, +3% monete']};
const dunHN=l=>Math.round(30*Math.pow(l,1.45)),dunPts=M=>(M.lv-1)*2-Object.values(M.sp||{}).reduce((a,b)=>a+b,0);
const DEN={
 ratto:{e:'🐀',ai:'leap',r:11,hp:20,spd:78,dmg:9,xp:4,c:1,from:1,cost:1,col:'#b9a58c'},
 pipi:{e:'🦇',ai:'weave',r:10,hp:12,spd:118,dmg:7,xp:4,c:1,from:2,cost:1,fly:1,col:'#8a6bd1'},
 schel:{e:'💀',ai:'shoot',r:12,hp:24,spd:60,dmg:8,xp:6,c:2,from:3,cost:2,col:'#e8e8e8'},
 fungo:{e:'🍄',ai:'ring',r:13,hp:34,spd:0,dmg:8,xp:6,c:2,from:5,cost:2,col:'#ff6b6b'},
 cing:{e:'🐗',ai:'charge',r:14,hp:42,spd:55,dmg:15,xp:8,c:2,from:7,cost:3,col:'#a8713a'},
 ragno:{e:'🕷️',ai:'leap',r:13,hp:30,spd:70,dmg:9,xp:6,c:2,from:9,cost:2,col:'#777'},
 ragnetto:{e:'🕷️',ai:'chase',r:7,hp:8,spd:105,dmg:5,xp:1,c:0,from:99,cost:1,col:'#777'},
 fanta:{e:'👻',ai:'chase',r:13,hp:40,spd:52,dmg:11,xp:8,c:2,from:12,cost:3,fly:1,col:'#cfe8ff'},
 mago:{e:'🧙',ai:'tele',r:12,hp:30,spd:0,dmg:9,xp:9,c:3,from:14,cost:3,col:'#b388ff'},
 bomba:{e:'💣',ai:'bomb',r:11,hp:16,spd:112,dmg:10,xp:5,c:1,from:6,cost:2,col:'#ff9f1c'},
 slime:{e:'🟢',ai:'hop',r:14,hp:34,spd:52,dmg:9,xp:6,c:2,from:4,cost:2,col:'#6fdc6a'},
 slimino:{e:'🟢',ai:'hop',r:8,hp:9,spd:66,dmg:5,xp:1,c:0,from:99,cost:1,col:'#6fdc6a'},
 guardia:{e:'🛡️',ai:'guard',r:14,hp:44,spd:46,dmg:12,xp:9,c:3,from:8,cost:3,col:'#9fb0d0'},
 sciam:{e:'🪶',ai:'heal',r:12,hp:28,spd:48,dmg:8,xp:9,c:3,from:10,cost:3,col:'#4ff0a8'},
 occhio:{e:'👁️',ai:'laser',r:12,hp:26,spd:40,dmg:10,xp:8,c:2,from:11,cost:3,col:'#ff5a7d'}
};
const DBS=[['👹','L\'Orco',['charge','onda','aim3','pioggia'],'orco'],['🐙','Il Kraken',['spiral','spawn','pioggia','ring'],'kraken'],['🐉','Il Drago',['aim3','pioggia','charge','spiral'],'drago'],['🧛','Il Conte',['spawn','onda','aim3','spiral'],'conte']];
const DBN=['Le Catacombe','Le Grotte di ghiaccio','Il Giardino marcio','La Fucina','L\'Abisso'];
const DBIO=[['#241c3f','#3a2f5e','#5a4a96'],['#1d2a3f','#2c4563','#4a78a6'],['#1f3326','#2f5a3a','#4f9460'],['#3a1d1d','#6b2a2a','#a64a3a'],['#33203f','#5b2f7a','#9a55c9']];
const DHP0=1,DGROW=.13,DGROW2=1.11; // crescita vita nemici: tarata con tools/bilancia_cripta.js
const dunHpS=n=>DHP0*(1+DGROW*(n-1))*Math.pow(DGROW2,n-1),dunDmS=n=>(1+.045*(n-1))*Math.pow(1.03,n-1),dunNeed=l=>Math.round(12+l*8+l*l*.9);

/* Talenti: [emoji, nome, descrizione, effetto, quando è disponibile] */
const DPK={
 forza:['💪','Forza','+25% danni',P=>P.dm*=1.25],
 rapido:['⚡','Mani svelte','+20% velocità d\'attacco',P=>P.as*=1.2],
 cuore:['❤️','Cuore grande','+25 vita massima e ti curi di 25',P=>{P.max+=25;P.hp=Math.min(P.max,P.hp+25)}],
 gambe:['🦵','Gambe leste','+12% velocità',P=>P.spd*=1.12,P=>P.spd<230],
 doppio:['🎯','Colpo doppio','Un proiettile in più. In mischia: colpo più ampio e +15% danni',P=>P.multi++,P=>P.multi<3],
 trapasso:['📌','Trapasso','I colpi attraversano un nemico in più',P=>P.pierce++,P=>{const W=DWP[P.w];return W.k=='shot'&&!W.boom&&!W.lob&&!(W.pierce>50)&&P.pierce<3}],
 rimbalzo:['🪃','Rimbalzo','I proiettili rimbalzano sui muri',P=>P.bnc++,P=>{const W=DWP[P.w];return W.k=='shot'&&!W.boom&&!W.lob&&!W.home&&P.bnc<2}],
 lama:['🌀','Braccio lungo','+25% raggio dei colpi in mischia e delle esplosioni',P=>P.area*=1.25,P=>(DWP[P.w].melee||DWP[P.w].lob)&&P.area<1.9],
 critico:['💥','Occhio clinico','+15% colpi critici, che fanno danno doppio',P=>P.crit+=.15,P=>P.crit<.6],
 vampiro:['🩸','Sete','Recuperi 2 di vita per ogni nemico ucciso',P=>P.vamp+=2,P=>P.vamp<6],
 globo:['🔮','Globo guardiano','Una sfera ti gira intorno e ferisce chi tocca',P=>P.orb++,P=>P.orb<3],
 fuoco:['🔥','Colpi ardenti','I colpi bruciano, o bruciano più forte',P=>P.burn+=.35,P=>P.burn<1],
 gelo:['❄️','Tocco gelido','I colpi rallentano i nemici',P=>P.ice=1,P=>!P.ice],
 scatto:['💨','Scatto pronto','Lo scatto si ricarica il 30% più in fretta',P=>P.dmax*=.7,P=>P.dmax>.8],
 pelle:['🛡️','Pelle dura','−12% danni subiti',P=>P.arm=1-(1-P.arm)*.88,P=>P.arm<.5],
 esplosivo:['💣','Morte esplosiva','I nemici uccisi esplodono e feriscono i vicini',P=>P.expl+=.5,P=>P.expl<1.5],
 fulmine:['🌩️','Fulmine a catena','Ogni 4 colpi parte un fulmine che salta tra i nemici',P=>P.chain++,P=>P.chain<3],
 scia:['☄️','Scatto tagliente','Lo scatto ferisce i nemici che attraversi',P=>P.dashd+=1,P=>P.dashd<3],
 barriera:['🫧','Barriera','Uno scudo ferma un colpo, poi si ricarica in 9 secondi',P=>{P.shm++;P.sh=P.shm},P=>P.shm<2],
 furia:['😡','Furia','Più sei ferito, più fai male: fino a +40% danni',P=>P.fury+=.4,P=>P.fury<.8],
 eco:['🔋','Carica rapida','L\'abilità speciale si ricarica il 35% più in fretta',P=>P.ug*=1.35,P=>P.ug<2.2],
 pozione:['🧪','Pozione','Recuperi metà della vita',P=>P.hp=Math.min(P.max,P.hp+P.max*.5),P=>P.hp<P.max*.6]
};
/* Migliorie permanenti: [emoji, nome, descrizione, livello massimo] */
const DUP={vita:['❤️','Vita','+12 vita',8],forza:['💪','Forza','+6% danni',8],svelto:['⚡','Rapidità','+4% velocità d\'attacco',8],pelle:['🛡️','Armatura','−3% danni subiti',8],monete:['🪙','Fiuto','+10% monete',8],carica:['⚡','Carica','+6% ricarica dell\'abilità speciale',8]};
const dunUpP=l=>Math.round(40*Math.pow(1.6,l));

/* ---------- Equipaggiamento: si trova nei tesori, dai boss e dagli élite, e resta per sempre ---------- */
const DGS={elmo:['🪖','Elmo',['hp','crit','cdr']],corazza:['🥋','Corazza',['hp','arm','spd']],anello:['💍','Anello',['dm','as','crit','coin']],amuleto:['📿','Amuleto',['mg','cdr','dm','coin']]};
const DGQ=[['Comune','#b9b4cc'],['Raro','#4fa8ff'],['Epico','#c77dff'],['Leggendario','#ffb52e']];
const DGA={hp:['vita',8,0],dm:['danni',.05,1],as:['velocità d\'attacco',.04,1],crit:['critico',.025,1],arm:['difesa',.025,1],mg:['danni delle magie',.07,1],cdr:['ricarica magia',.05,1],coin:['monete',.07,1],spd:['movimento',.025,1]};
const DGN={elmo:['del Becchino','del Guardiano','del Toro','del Cantiniere'],corazza:['di Cuoio','del Veterano','di Scaglie','del Fabbro'],anello:['del Baro','della Vedova','del Lupo','del Boia'],amuleto:['della Strega','del Corvo','della Luna','del Marinaio']};
/* Poteri dei pezzi leggendari */
const DGP={fenice:['Fenice','una volta per discesa torni in vita con metà salute'],tuono:['Tuono','ogni 4 colpi parte un fulmine a catena',P=>P.chain++],spine:['Spine','chi ti colpisce subisce il triplo del tuo danno'],eco:['Eco','ogni magia parte una seconda volta, a metà potenza'],ladro:['Ladro d\'anime','ogni uccisione ricarica la magia di mezzo secondo'],ombra:['Ombra','lo scatto ferisce chi attraversi',P=>P.dashd+=1.5],gigante:['Gigante','il terzo colpo della serie fa quasi il triplo dei danni']};
function dunGear(n,qmin){const s=pick(Object.keys(DGS)),r=Math.random()*(1+n*.02),q=Math.max(qmin||0,r>1.02?3:r>.82?2:r>.45?1:0),l=Math.min(60,n),ks=shuf(DGS[s][2].slice()).slice(0,Math.min(3,q+1));
  const g={s,q,l,n:DGS[s][1]+' '+pick(DGN[s]),a:ks.map(k=>{const v=DGA[k][1]*(1+.05*l)*(1+.2*q)*dR(.85,1.15);return [k,k=='hp'?Math.round(v):Math.round(v*1000)/1000]}),p:q==3?pick(Object.keys(DGP)):null,t:null,u:0};if(q&&Math.random()<.6){g.t=pick(Object.keys(DSE));g.n=DGS[s][1]+' '+DSE[g.t][0]}return g}
const dunGT=(a,g)=>'+'+(DGA[a[0]][2]?String(Math.round(a[1]*(g?dunGU(g):1)*1000)/10).replace('.',',')+'%':Math.round(a[1]*(g?dunGU(g):1)))+' '+DGA[a[0]][0];
const dunGV=g=>g?g.ar?99:g.a.reduce((t,a)=>t+a[1]*dunGU(g)/DGA[a[0]][1],0)+(g.p?3:0):0; // quanto vale un pezzo
const dunGC=g=>Math.round((6+g.l)*(1+g.q*1.2)); // prezzo di vendita

/* ---------- Costruzione di eroe, nemici e stanza ---------- */
/* Maestria: ogni arma migliora usandola, +3% danni per grado fino a 10 */
const dunWL=(M,w)=>Math.min(10,Math.floor(Math.sqrt(((M.wx||{})[w]||0)/2)));
function dunP(meta,w,pk,rel){
  const g=k=>(meta.sp||{})[k]||0,W=DWP[w],el=dunElOf(meta,w,rel),P={w,el,sp:[meta.s1||dunSK(el[0],el[1]),rel?dunSK(el[0],rel[1]):meta.s2||null],sc2:1.5,sm2:1.5,lk:meta.look||{},kbm:1,atn:0,chn:4,x:DW/2,y:0,r:12,fx:0,fy:-1,aa:-1.57,max:100+8*g('v'),dm:(1+.04*g('f'))*(1+.03*dunWL(meta,w)),as:1+.02*g('a'),spd:168*(1+Math.min(.2,.008*g('a'))),multi:0,pierce:0,bnc:0,
    crit:.05+.015*g('l')+(W.crit||0),vamp:0,orb:0,burn:0,ice:0,pois:0,chain:0,dmax:1.6,arm:Math.min(.3,.005*g('v'))+(W.melee?.14:0),area:1,coin:1+.03*g('l'),mg:1+.06*g('m'),cdr:1+.03*g('m'),ug:1+.03*g('m'),scd:1.5,smax:1.5,
    dash:0,dcd:0,inv:0,acd:.4,lv:1,xp:0,pk:[],ult:0,expl:0,hc:0,dashd:0,did:0,sh:0,shm:0,sht:0,fury:0,wk:0,rc:0};
  dunInf(P,el[0]);
  P.pw={};P.gq={};P.gi=meta.gear||{};P.vx=0;P.vy=0;P.cn=0;P.cnt=0;P.foc=0;P.dw=0;for(const k in meta.gear||{}){const it=meta.gear[k];if(!it)continue;P.gq[k]=it.q;for(let [a,v] of it.a){v*=dunGU(it);if(a=='hp')v=Math.round(v);if(a=='hp')P.max+=v;else if(a=='arm')P.arm=1-(1-P.arm)*(1-v);else if(a=='crit'||a=='coin')P[a]+=v;else P[a]*=1+v}if(it.p){P.pw[it.p]=1;if(DGP[it.p][2])DGP[it.p][2](P)}}
  dunCustom(P,meta,w);
  const st=dunSets(meta.gear);for(const k in st){if(st[k]>=2)DSE[k][4](P);if(st[k]>=4)DSE[k][5](P)}
  if(meta.arw&&meta.ar&&meta.ar[meta.arw]){P.ar=meta.arw;P.arl=meta.ar[meta.arw]}
  if(dunWL(meta,w)>=5){DEVO[w][2](P);P.evo=1}
  P.sc=meta.scat&&DSC[meta.scat]?meta.scat:'ombra';P.scg=dScG(meta,P.sc);P.wt=(meta.wt||{})[w]||0;if(P.scg>=3){P.dxm=1;P.dxc=1}
  {const G=(meta.run&&meta.run.gi)||[];P.coin*=1+.2*G.length;P.dub=G.includes('dubbio')}dunBoP(P,meta);dunFzP(P,meta);P.wst=meta.run&&meta.run.day?[]:(((meta.ws||{})[w]||{}).t||[]).slice();P.hp=P.max;P.hpv=P.max;(pk||[]).forEach(k=>{if(DPK[k]){DPK[k][3](P);P.pk.push(k)}});return P;
}
/* tre talenti a caso; se una fusione è pronta la trovi sempre tra le scelte */
function dunPerks(P){const L=shuf(Object.keys(DPK).filter(k=>!DPK[k][4]||DPK[k][4](P))),f=L.find(k=>DPK[k][5]);return (f?[f]:[]).concat(L.filter(k=>!DPK[k][5])).slice(0,P.dub?2:3)}
function dunMk(D,k,x,y,el){const T=DEN[k],hp=Math.round(T.hp*dunHpS(D.n)*(1+.2*(D.mal||0))*(el?2.3:1)*(dGi(D,'carne')?1.3:1));return dunAff(D,{k,ai:T.ai,e:T.e,el,x,y,r:T.r*(el?1.25:1),hp,max:hp,spd:T.spd*(1+Math.min(.7,.025*(D.n-1)))*(dGi(D,'passi')?1.15:1)*(D.p&&D.p.fre?1.2:1),dmg:T.dmg*dunDmS(D.n)*(el?1.2:1),t:dR(.9,2.2),st:0,sp:.7,fl:0,slow:0,burn:0,ph:Math.random()*6,fly:T.fly,kx:0,ky:0,kt:0,stn:0,rx:0,brk:0,fa:1.57})}
const dunIn=(x,y,obs,pad)=>obs.some(b=>x>b[0]-pad&&x<b[0]+b[2]+pad&&y>b[1]-pad&&y<b[1]+b[3]+pad);
function dunPush(o,obs){let hit=null;for(const b of obs){const cx=Math.max(b[0],Math.min(o.x,b[0]+b[2])),cy=Math.max(b[1],Math.min(o.y,b[1]+b[3])),dx=o.x-cx,dy=o.y-cy,d=Math.hypot(dx,dy);
  if(d<o.r){if(d>.01){o.x=cx+dx/d*o.r;o.y=cy+dy/d*o.r}else o.y=b[1]-o.r;hit=b}}return hit}
function dunLos(a,b,obs){const dx=b.x-a.x,dy=b.y-a.y,n=Math.ceil(Math.hypot(dx,dy)/12);for(let i=1;i<n;i++)if(dunIn(a.x+dx*i/n,a.y+dy*i/n,obs,2))return false;return true}
function dunRoom(D){
  const P=D.p,n=D.n,boss=n%5==0,V=D.V=D.V||D.H,kd=boss?'boss':D.nk||'lotta',sh=boss?DSB:/fuga|duello/.test(kd)?dunMsSh(kd):/lotta|elite|totem|orda|incubo|ladro|bracieri|cerchio/.test(kd)&&n>=2?dunShapeFor(D,n,kd):DSH0,big=sh.w*sh.h; // ogni stanza ha una forma sua
  DW=Math.round(VW*sh.w/20)*20;const H=D.H=Math.round(V*sh.h);D.sh0=sh;
  D.tor=[];D.bh=[];D.aur=null;D.cl=[];D.al=[];D.bl=null;D.tz=[];D.trm=null;D.cy=null;D.cx0=null;D.lcs=null;D.mg=[];
  D.ms=null;D.hd=0;D.ch=0;D.omb=null;D.scia=[];D.inc=null;D.blt=0;D.en=[];D.sh=[];D.eb=[];D.pk=[];D.fx=[];D.br=[];D.w2=[];D.zn=[];D.sq=[];D.lob=[];D.rt=0;D.wv=[];D.mt=[];D.pl=[];D.dc=[];D.loot=[];D.slo=0;D.sm=0;D.zm=1;D.foc=null;D.ul=null;D.tg=null;D.ban=null;D.fade=1;D.door=0;D.clear=false;D.fall=0;
  D.obs=[];D.pit=[];D.spk=[];D.gk=null;const sx0=Math.round(DW*(sh.sx||.5));D.trp=[];D.hole=null;D.rvn=0;P.spr=1;if(boss)dunArena(D,n);else if(n>1&&!DPEACE[kd])dunBuild(D,n,sh,sx0,kd);
  P.sx=sx0;P.sy=H-WB-26;D.deco=Array.from({length:9},()=>({x:dR(24,DW-24),y:dR(24,H-24),e:pick(['🦴','🕸️','·','·','▫️','🍂']),a:dR(0,6)}));D.next=false;D.boss=boss;P.x=sx0;P.y=H-WB-26;P.dash=0;P.inv=.6;P.acd=.5;
  const kind=boss?'boss':D.nk||'lotta';D.kind=kind;D.nk=null;D.it=[];
  D.doors=dunDoors(D,n,kind,sh);
  if(kind=='prova'){ // traversata: piattaforme mobili sospese sul vuoto, il premio è dall'altra parte
    const y1=WT+92,y2=H-WB-78,L=y2-y1,m=Math.ceil(L/64);D.obs=[];D.clear=true;D.pit=[[WM,y1,DW-2*WM,L]];
    D.it=[{k:'chest',rare:1,x:DW/2,y:WT+56}];dunCross(D,L,y1,m,n);P.y=H-WB-24;return}
  if(DPEACE[kind]){D.obs=[];D.pit=[];D.clear=true;const y=Math.round(H*.4);
    if(kind=='altare'){const o=shuf(Object.keys(DEL).filter(k=>k!=P.el[1])).slice(0,3);D.it=o.map((k,i)=>({k:'orb',el:k,x:DW*(.22+.28*i),y}));D.ban={t:3,txt:'🔯 Scegli il secondo elemento'}}
    else if(kind=='tesoro'){D.it=[{k:'chest',x:DW/2,y}];D.ban={t:2.2,txt:'🎁 Stanza del tesoro'}}
    else if(kind=='fonte'){D.it=[{k:'font',x:DW/2,y}];D.ban={t:2.2,txt:'⛲ La fonte ti cura'}}
    else{D.it=[{k:'shop',g:'cura',e:'❤️',t:'Cura 35%',c:10+n,x:DW*.24,y},{k:'shop',g:'tal',e:'✨',t:'Talento',c:26+n*2,x:DW/2,y},{k:'shop',g:'vita',e:'💗',t:'+25 vita',c:18+n*2,x:DW*.76,y}];D.ban={t:2.6,txt:'🛒 Bottega: cammina sugli oggetti'}}
    return}
  if(boss||!DPEACE[kd])dunTraps(D,n,big,boss);if(!boss&&!DPEACE[kd]&&kd!='orda')dunExtra(D,big);
  if(boss){const B=DBS[dunBossI(D,n)],hp=Math.round(255*dunHpS(n)*(1+.2*(D.mal||0)));D.en.push({k:'boss',ai:'boss',e:B[0],nm:B[1],pat:B[2],bk:B[3],pi:0,x:DW/2,y:H*.3,aw:1,r:30,kx:0,ky:0,kt:0,stn:0,rx:0,brk:0,hp,max:hp,spd:34,dmg:14*dunDmS(n),t:1.4,st:0,sp:1,fl:0,slow:0,burn:0,ph:0});D.foc={x:DW/2,y:H*.3+30,t:1.3,z:1.16};P.inv=1.4;return}
  if(kind=='incubo'){dunNight(D);return}
  P.dice=P.ar=='dado'?pick(['danni','critici','velocità']):null;if(P.dice)D.sq.push({t:.4,f:()=>dunSay(D,P.x,P.y-34,'🎲 +'+P.dice,'#ffd24a')});
  if(DMS[kind])return dunMsStart(D);
  if(kind=='orda'){D.ot=18+Math.min(14,n*.5);D.on=.5;for(let i=0;i<4;i++)dunSpawn(D,dunRndE(n,2),false,H*.6);D.ban={t:2.4,txt:'⏳ Resisti!'};return}
  if(kind=='totem')for(let i=0,m=n>=12?3:2;i<m;i++)dunSpawn(D,'totem',false,H*.72);
  D.gz=0;let bud=(2.4+n*.66)*(kind=='elite'?1.35:kind=='totem'?.6:1)*(1+.34*(Math.min(5,big)-1)),c=0;const pool=dunPool(n),list=[];
  while(bud>=.5&&c<24){const k=pool.pick();if(DEN[k].cost>bud+.5){if(++D.gz>200)break;continue}bud-=DEN[k].cost;c++;list.push(k)}
  const first=n>=4?Math.ceil(list.length*.6):list.length,el=kind=='elite'||n>=6&&Math.random()<.3?Math.floor(Math.random()*first):-1;if(kind=='elite')D.ban={t:2.2,txt:'👑 Élite: in premio un talento'};if(kind=='totem')D.ban={t:2.4,txt:'🗿 Abbatti i totem'};
  list.slice(0,first).forEach((k,i)=>dunSpawn(D,k,i==el,big>1?H-WB-170:H*.6));D.w2=list.slice(first);
  /* barili elementali e casse da rompere */
  if(n>=2)for(let i=0,m=Math.round(pick([1,2,2,3])*big);i<m;i++)for(let j=0;j<20;j++){const x=dR(34,DW-34),y=dR(WT+50,H-WB-90);if(!dunIn(x,y,D.obs,18)&&!dunIn(x,y,D.pit,16)&&!dunOn(D,x,y)&&!D.br.some(b=>Math.hypot(b.x-x,b.y-y)<34)){D.br.push({x,y,r:13,fuse:-1,k:n<3?'cassa':pick(['cassa','cassa','fuoco','fuoco','gelo','veleno'])});break}}
  if(n>=2&&(boss||!DPEACE[kd])&&kd!='orda')dunPlace(D,n,big);if(n==2&&!D.meta.phy){D.meta.phy=1;D.ban={t:4,txt:'Scatta addosso a casse e massi!'}}
  if(n>1&&n%5==1)D.ban={t:2.4,txt:DBN[Math.floor((n-1)/5)%DBN.length]};
  if(n==1&&!(D.meta.tut==null&&!(D.meta.best>=3)||dTutOn(D))){const W=DWP[P.w];D.ban={t:4,txt:W.melee?'Avvicinati: l\'eroe colpisce da solo':W.still?'Fermati per tirare':'Tiri anche mentre corri'}}
}
/* Porte: dopo ogni stanza scegli tu dove andare. Mai due stanze tranquille di fila, e almeno una porta è di lotta. */
const DPEACE={tesoro:1,fonte:1,bottega:1,prova:1,altare:1},DDOOR={lotta:['⚔️','Lotta'],elite:['👑','Élite: talento'],tesoro:['🎁','Tesoro'],fonte:['⛲','Fonte'],bottega:['🛒','Bottega'],prova:['🌉','Traversata'],altare:['🔯','Altare'],incubo:['🕯️','Incubo: bottino raro'],orda:['⏳','Orda: bottino'],totem:['🗿','Totem: bottino'],boss:['💀','Boss']};
function dunDoorK(ex,fight){const W=fight?[['lotta',13],['elite',14],['orda',9],['totem',9],['fuga',11],['ladro',12],['bracieri',11],['cerchio',11],['duello',10]]:[['lotta',8],['elite',10],['orda',6],['totem',6],['fuga',8],['ladro',8],['bracieri',8],['cerchio',8],['duello',7],['tesoro',10],['fonte',9],['bottega',9],['prova',11],['altare',9]],o=W.filter(w=>w[0]!=ex);let x=Math.random()*o.reduce((s,w)=>s+w[1],0);for(const w of o)if((x-=w[1])<0)return w[0];return 'lotta'}
function dunUse(D,it){if(dunBoUse(D,it))return;if(it.k=='pag')return dunPageGet(D,it);if(it.k=='patto')return dunPactUse(D,it);if(dunMimic(D,it))return;if(it.mini){it.used=1;const P=D.p,c=Math.round((8+D.n)*P.coin);D.coins+=c;for(let i=0;i<6;i++)D.fx.push({k:'c',x:it.x,y:it.y-10,vx:dR(-130,130),vy:dR(-180,-60),t:1.1});dunPart(D,it.x,it.y-8,'#ffc933',12,150);dunSay(D,it.x,it.y-28,'+'+c+' 🪙','#ffc933');dunEss(D,it.x,it.y-16,3);if(Math.random()<.5)D.pk.push({x:it.x,y:it.y+30});dunSfx('clr');return}const P=D.p,say=(t,c)=>D.fx.push({k:'n',x:it.x,y:it.y-30,txt:t,t:1.1,c:c||'#ffc933',big:1});
  if(it.k=='chest'){it.used=1;const c=Math.round((12+D.n*2)*P.coin);D.coins+=c;D.pk.push({x:it.x,y:it.y+36});for(let i=0;i<8;i++)D.fx.push({k:'c',x:it.x,y:it.y-10,vx:dR(-150,150),vy:dR(-200,-60),t:1.1});dunPart(D,it.x,it.y-8,'#ffc933',14,170);say('+'+c+' 🪙');dunSfx('clr');dunEss(D,it.x,it.y-20,it.rare?4:2);D.loot.push(/prova|incubo/.test(D.kind)&&Math.random()<.3?dunArt():dunGear(D.n+(it.rare?4:0),it.rare?1:0));if(Math.random()<.07+.02*(D.gi||[]).length){D.loot.push(dunGear(D.n+3,1),dunGear(D.n+3,1));D.tris=1;say('Tris!','#ffd24a')}}
  else if(it.k=='orb'){D.it.forEach(o=>o.used=1);P.el=[P.el[0],it.el];D.rel=P.el;if(P.dual)dunInf(P,it.el);P.sp[1]=dunSK(P.el[0],it.el);P.sc2=0;D.fx.push({k:'nv',x:P.x,y:P.y,r:120,t:.5,c:DEL[it.el].c});say(DSP[P.sp[1]][0]+'!',DEL[it.el].c);dunSfx('lv')}
  else if(it.k=='font'){it.used=1;P.hp=Math.min(P.max,P.hp+P.max*.4*(P.hl||1));dunPart(D,P.x,P.y,'#4ff0a8',16,120);D.fx.push({k:'rg',x:P.x,y:P.y,r:50,t:.4,c:'#4ff0a8'});say('+'+40*(P.hl||1)+'% ❤️','#4ff0a8');dunSfx('lv')}
  else{if(it.cd>0)return;if(D.coins<it.c){it.cd=1.2;say('Servono '+it.c+' 🪙','#ff8fa6');return}D.coins-=it.c;it.used=1;dunPart(D,it.x,it.y-10,'#ffc933',12,150);dunSfx('lv');
    if(it.g=='cura'){P.hp=Math.min(P.max,P.hp+P.max*.35);say('+35% ❤️','#4ff0a8')}else if(it.g=='vita'){DPK.cuore[3](P);P.pk.push('cuore');say('+25 vita')}else{D.pend++;say('Talento!')}}}
function dunSpawn(D,k,el,ymax,nr){let x=DW/2,y=Math.min(D.H*.2,D.p.y);for(let i=0;i<40;i++){x=dR(30,DW-30);y=dR(WT+22,ymax);if(nr){const a=Math.random()*6.28,r=dR(140,290);x=Math.max(30,Math.min(DW-30,D.p.x+Math.cos(a)*r));y=Math.max(WT+22,Math.min(D.H-WB-24,D.p.y+Math.sin(a)*r))}if(!dunIn(x,y,D.obs,16)&&!dunIn(x,y,D.pit,14)&&!dunIn(x,y,D.spk.map(q=>q.b),8)&&!(D.tz.length&&dunOn(D,x,y,'lava'))&&Math.hypot(x-D.p.x,y-D.p.y)>120&&(!D.rf||D.rf.F[Math.floor(y/20)*D.rf.C+Math.floor(x/20)]>=0))break}const m=dunMk(D,k,x,y,el);if(nr)m.aw=1;D.en.push(m)}
function dunNew(meta,run,H){const D={hv:(run.hv||[]).slice(),rq:run.rq||0,mal:run.mal||0,dsc:run.dsc||0,rr:run.rr||0,an:run.an,anf:run.anf,mld:run.mld||null,cod:run.cod||null,gbd:run.gbd||0,nms:run.nms||0,cor:run.cor||0,sig:run.sig||0,gi:run.gi||[],day:run.day,n:run.n,H,t:0,jx:0,jy:0,joy:null,coins:0,banked:0,kills:0,shake:0,hurt:0,hs:0,cmb:0,ct:0,cp:0,best:0,pend:0,pick:null,pause:false,dead:false,cx:null,s:1,p:dunP(meta,run.w,run.pk,run.el),rel:run.el||null,map:run.map||null,mi:run.mi||0,es:{},nk:run.k||null,ek:0,bk:0,meta,w:run.w,fen:run.fen||0,fk:(run.gi||[]).includes('arsura')?0:run.fk==null?dunFk0(meta):run.fk};
  const P=D.p;P.lv=run.lv||1;P.xp=run.xp||0;if(run.hp!=null)P.hp=Math.min(P.max,run.hp);dunRoom(D);return D}

/* ---------- Effetti di gioco ---------- */
const dunOp=k=>typeof S!='undefined'&&S.dun&&S.dun.op&&S.dun.op[k]; // opzioni: noshk, nonum, novib, man, dif
let DMUTE=false; // silenzio per l'anteprima delle magie nel menu
function dunSfx(k){if(DMUTE)return;if(typeof beep!='function')return;if((typeof vib!='function'||dunOp('novib')||(k!='hurt'))&&typeof dunTouch=='function'&&dunTouch(k))return;if(k=='hurt'&&dunTouch(k)){vib(60);return}const m={sw:({martello:[150,.09,.12,'sawtooth'],falce:[330,.09,.07,'triangle'],frusta:[1150,.05,.05,'square'],lancia:[640,.05,.05,'triangle']})[(DN&&DN.p||{}).w]||[520,.04,.05,'triangle'],sh:({balestra:[300,.07,.08,'square'],bastone:[880,.12,.05,'sine'],tomo:[1040,.1,.05,'sine'],bombe:[240,.08,.07,'triangle'],ascia:[420,.08,.06,'triangle']})[(DN&&DN.p||{}).w]||[760,.03,.04,'triangle'],hit:[200+Math.min(16,(DN&&DN.cmb)||0)*17+Math.random()*30,.05,.07,'square'],fin:[96,.13,.16,'sawtooth'],die:[140,.1,.1,'sawtooth'],hurt:[110,.2,.18,'square'],da:[900,.08,.06,'sine'],lv:[1047,.2,.1,'triangle'],clr:[784,.18,.1,'triangle'],ult:[330,.3,.14,'sawtooth'],zap:[1400,.06,.06,'square'],sh2:[1200,.1,.08,'sine']}[k];if(m)beep(...m);
  if(k=='boom'&&typeof boom=='function')boom();if((k=='hurt'||k=='boom')&&typeof vib=='function'&&!dunOp('novib'))vib(k=='hurt'?60:25)}
const dunAD=(P,m)=>10*m*P.dm*(1+P.fury*(1-P.hp/P.max))*(P.dice=='danni'?1.25+.07*P.arl:1); // danno di un tuo colpo
function dunPart(D,x,y,c,n,v){n=Math.ceil(n*(dunOp('tut')?1:.45));if(D.fx.length>140)return;for(let i=0;i<n;i++){const a=Math.random()*6.283,s=dR(.3,1)*(v||110);D.fx.push({k:'p',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:dR(.25,.55),c,s:dR(2,4.5)})}}
function dunEb(D,e,a,sp){D.eb.push({x:e.x,y:e.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,r:6,dmg:e.dmg,o:e})}
/* src = colpo diretto dell'eroe: conta per il fulmine a catena */
const DSV={'Schianto!':1,'Maledizione!':1}; // scritte di poco conto: solo con gli effetti al massimo
const dunSay=(D,x,y,txt,c)=>{if(DSV[txt]&&!dunOp('tut'))return;const L=D.fx.filter(f=>f.say&&f.t>.3);if(L.some(f=>f.txt===txt)||L.length>=(dunOp('tut')?5:2))return;for(const f of L)if(Math.abs(f.y-y)<19&&Math.abs(f.x-x)<110)y=f.y-20;D.fx.push({k:'n',x:Math.max(60,Math.min(DW-60,x)),y,txt,t:.95,c,big:1,say:1})};
/* Reazioni: se il nemico porta addosso un elemento e lo colpisci con un altro, succede qualcosa */
function dunRx(D,e){const P=D.p,boss=e.k=='boss';
  if(e.frz>0&&!boss){e.frz=0;dunPart(D,e.x,e.y,'#c9efff',14,210);D.fx.push({k:'rg',x:e.x,y:e.y,r:34,t:.25,c:'#c9efff'});return ['Frantumi!','#c9efff',1.8]}
  if(P.burn&&e.slow>0||P.ice&&e.burn>0){e.slow=0;e.burn=0;D.fx.push({k:'bo',x:e.x,y:e.y,r:38,t:.38,c:'vap'});for(const o of dunNear(D,e.x,e.y,42))if(o!==e)dunHit(D,o,dunAD(P,.9),0);return ['Vapore!','#e6f4ff',1.6]}
  if(P.burn&&e.pt>0||P.pois&&e.burn>0){e.pt=0;e.poi=0;D.fx.push({k:'bo',x:e.x,y:e.y,r:46,t:.38,c:'tox'});dunPart(D,e.x,e.y,'#b6f05a',12,190);for(const o of dunNear(D,e.x,e.y,50))if(o!==e)dunHit(D,o,dunAD(P,1.2),0);return ['Combustione!','#c8f560',1.5]}
  if(P.wind&&(e.burn>0||e.pt>0||e.slow>0)){const L=dunNear(D,e.x,e.y,78);for(const o of L)if(o!==e){if(e.burn>0)o.burn=2.5;if(e.pt>0){o.poi=Math.max(o.poi||0,e.poi);o.pt=3}if(e.slow>0&&o.k!='boss')o.slow=2;if(o.spd&&o.k!='boss'){o.kx+=(e.x-o.x)*3;o.ky+=(e.y-o.y)*3;o.kt=.3}dunHit(D,o,dunAD(P,.5),0)}D.fx.push({k:'vor',x:e.x,y:e.y,r:74,t:.4,c:e.burn>0?'#ff9a4a':e.pt>0?'#8be04e':'#c9efff'});return [e.burn>0?'Incendio!':e.pt>0?'Contagio!':'Bufera!','#9ff5d8',1.3]}
  if(P.shad&&(e.burn>0||e.pt>0||e.slow>0||e.shk>0)){if(!boss&&e.hp<e.max*.3){D.fx.push({k:'mie',x:e.x,y:e.y,r:44,t:.35});return ['Esecuzione!','#d6a8ff',12]}P.hp=Math.min(P.max,P.hp+2);return ['Maledizione!','#d6a8ff',1.5]}
  if(P.chain&&e.slow>0||P.ice&&e.shk>0){e.slow=0;if(!boss)e.stn=Math.max(e.stn,.9);D.fx.push({k:'rg',x:e.x,y:e.y,r:36,t:.3,c:'#ffe45a'});return ['Folgorato!','#ffe45a',1.4]}
  return null}
/* src = colpo diretto dell'arma (reazioni, infusione, guardia); kb = spinta */
function dunHit(D,e,dmg,a,src,kb){
  if(e.dead)return;const P=D.p,fin=src&&D.fin;let c=Math.random()<P.crit||src&&P.foc>0,blk=0;
  if(src&&e.ai=='guard'&&e.brk<=0){let da=a+Math.PI-e.fa;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)<1.15){if(fin){e.brk=2.4;e.stn=.8;dunSay(D,e.x,e.y-e.r-10,'Guardia rotta!','#ffd24a');dunPart(D,e.x,e.y,'#cfd6e6',12,180);dunSfx('boom')}else{blk=1;c=false;dmg*=.15;dunSfx('sh2')}}}
  if(src&&!blk&&!(e.rx>0)){const r=dunRx(D,e);if(r){e.rx=P.alch?1.2:3;dmg*=r[2]*(P.riso?1.5:1);if(P.riso)dunCd(P,.8);if(P.alch)for(const o of dunNear(D,e.x,e.y,56))if(o!==e)dunHit(D,o,dunAD(P,.8),0);dunSay(D,e.x,e.y-e.r-12,r[0],r[1]);D.st_rx=(D.st_rx||0)+1}}
  if(P.dice=='critici'&&Math.random()<.2+.05*P.arl)c=!blk;if(P.vslow&&e.slow>0)dmg*=P.vslow;
  dmg=dunAirDmg(D,e,dunAffDmg(D,e,dmg,src)*(src&&D.man?1.12:1)*dunStuM(D,e)*dunWsMul(D,e,src)*dunKnMul(D,e,src)*(D.an=='vetro'?1.5:1),src);dmg=Math.max(1,Math.round(dmg*(c?2:1)*dR(.92,1.08)));e.hp-=dmg;e.fl=blk?.04:.12;
  if(kb&&e.k!='boss'){const v=kb*P.kbm*(e.tz=='ghiaccio'?1.6:1)*(blk?.4:1)*(e.el?.55:1)*Math.min(1.3,12/e.r)*(e.spd?1:.35);e.kx+=Math.cos(a)*v;e.ky+=Math.sin(a)*v;const m=Math.hypot(e.kx,e.ky);if(m>620){e.kx*=620/m;e.ky*=620/m}e.kt=.45;if(fin&&e.st!=2)e.stn=Math.max(e.stn,.22);if(fin&&!blk)dunLaunch(D,e,D.hvy?215:165)}
  if(src&&P.lst&&!blk)P.hp=Math.min(P.max,P.hp+P.lst);if(fin&&P.rar&&D.rarT!==D.t){D.rarT=D.t;dunCd(P,.5)}
  if(src&&P.shad&&!blk)P.hp=Math.min(P.max,P.hp+.35);if(src&&D.tz.length)dunTerr(D,e.x,e.y,4,P.dual?P.el:[P.el[0]]);if(c&&src&&P.cbo&&!(e.cb>0)){e.cb=.5;D.sq.push({t:.05,f:()=>dunBoom(D,e.x,e.y,44,dunAD(P,.9),0)})}
  if(P.burn&&!blk)e.burn=2;if(P.ice&&e.k!='boss'&&!blk)e.slow=1.4;if(P.chain)e.shk=2;
  /* un solo numero per nemico: i colpi ravvicinati si sommano */
  {const o=e.nf;if(o&&o.t>.12&&!blk&&!o.blk&&D.fx.includes(o)){o.v+=dmg;o.txt=''+o.v;o.t=.6;o.pop=.22;o.y=Math.min(o.y,e.y-e.r);if(c){o.c='#ffc933';o.big=1}}else{const f={k:'n',x:e.x,y:e.y-e.r-4,v:dmg,blk,txt:blk?'parato':''+dmg,t:.6,pop:.22,c:blk?'#9fb0d0':c?'#ffc933':'#fff',big:c,sm:!src};e.nf=f;D.fx.push(f)}}
  if(src&&D.fx.length<240)D.fx.push({k:'im',x:e.x-Math.cos(a)*e.r*.6,y:e.y-Math.sin(a)*e.r*.6,a,t:.16,s:fin||c?1.5:1,c:blk?'#cfd6e6':DEL[P.el[0]].c});
  dunPart(D,e.x,e.y,c?'#ffc933':'#fff',c?6:2,90);dunSfx(fin?'fin':'hit');if(fin&&D.shake<.22)D.shake=.22;if(c||fin)D.hs=Math.max(D.hs,fin?.05:.02);
  if(src&&P.pois){e.poi=Math.min(5,(e.poi||0)+1);e.pt=3}
  if(src&&P.chain&&++P.hc>=P.chn){P.hc=0;let from=e;const done=[e];for(let i=0;i<1+P.chain*2;i++){let t=null,bd=120;for(const o of D.en){if(o.dead||o.sp>0||done.includes(o))continue;const d=Math.hypot(o.x-from.x,o.y-from.y);if(d<bd){bd=d;t=o}}if(!t)break;D.fx.push({k:'z',x:from.x,y:from.y,x2:t.x,y2:t.y,t:.18});done.push(t);dunHit(D,t,dunAD(P,.8),0);from=t}dunSfx('zap')}
  if(e.hp<=0)dunKill(D,e);
}
function dunBoom(D,x,y,r,de,dp){
  D.fx.push({k:'bo',x,y,r,t:.38});dunPart(D,x,y,'#ffb02e',14,190);dunPart(D,x,y,'#ff5a3a',8,120);D.shake=Math.max(D.shake,.45);if(D.dc.length<30)D.dc.push({x,y,r:r*.55,c:'#05030a'});dunSfx('boom');const P=D.p;D._bd=(D._bd||0)+1;
  if(D._bd<4)for(const e of D.en)if(!e.dead&&e.sp<=0&&Math.hypot(e.x-x,e.y-y)<r+e.r)dunHit(D,e,de,Math.atan2(e.y-y,e.x-x),0,250);
  for(const b of D.br)if(!b.dead&&b.fuse<0&&Math.hypot(b.x-x,b.y-y)<r+b.r){if(b.k=='cassa')dunCrate(D,b);else if(dBar(b.k))b.fuse=.14}dunBlast(D,x,y,r);if(D.tz.length&&dp!==-1)dunTerr(D,x,y,r*.5,['fuoco']);
  if(dp&&P.inv<=0&&Math.hypot(P.x-x,P.y-y)<r+P.r)dunHurt(D,dp);else if(dp&&P.dw>0&&Math.hypot(P.x-x,P.y-y)<r+P.r)dunPerf(D);D._bd--;
}
function dunKill(D,e){
  if(e.dead)return;e.dead=1;if(e.af&&!e.fallen)dunAffDie(D,e);const P=D.p,T=e.k=='boss'?{xp:40,c:25,col:'#ff7a45'}:DEN[e.k],m=e.el?3:1;D.kills++;dunMemKill(D,e);dunNmKill(D,e);dunAbKill(D,e);dunAnDie(D,e);if(e.el)D.ek++;if(e.k=='boss')D.bk++;D.cmb++;D.ct=2.6;D.cp=.25;D.best=Math.max(D.best,D.cmb);
  D.hx=(D.hx||0)+T.xp*m;const coins=T.c*P.coin*(e.el?4:1)*(1+Math.min(1,.05*D.cmb));D.coins+=coins;P.xp+=T.xp*m;P.ult=Math.min(1,P.ult+.035*P.ug*m);while(P.xp>=dunNeed(P.lv)){P.xp-=dunNeed(P.lv);P.lv++;D.pend++}
  if(P.vamp)P.hp=Math.min(P.max,P.hp+P.vamp);dunPart(D,e.x,e.y,T.col||'#fff',e.k=='boss'?40:12,e.k=='boss'?260:150);D.fx.push({k:'rg',x:e.x,y:e.y,r:e.r*2.4,t:.3,c:T.col||'#fff'});
  for(let i=0;i<Math.min(5,Math.ceil(coins));i++)D.fx.push({k:'c',x:e.x,y:e.y,vx:dR(-120,120),vy:dR(-160,-40),t:1});D.fx.push({k:'dd',e,x:e.x,y:e.y,vx:(e.kx||0)*.85,vy:(e.ky||0)*.85-(e.az||0)*.6,t:e.k=='boss'?1.5:e.fallen?.34:.62,T:e.k=='boss'?1.5:e.fallen?.34:.62,f:e.fallen});if(!e.fallen&&D.dc.length<30)D.dc.push({x:e.x,y:e.y+e.r*.6,r:e.r*1.1,c:T.col||'#a03030'});if(P.pw.ladro)dunCd(P,.5);if(e.k=='boss'){D.loot.push(dunGear(D.n,1));if(!Object.keys((D.meta||{}).ar||{}).length||Math.random()<.55)D.loot.push(dunArt())}else if(e.el&&Math.random()<.35)D.loot.push(dunGear(D.n,0));dunSfx('die');D.hs=Math.max(D.hs,e.k=='boss'?.22:e.el?.06:.025);
  if(e.k=='mimo'){D.loot.push(dunGear(D.n+3,1));dunEss(D,e.x,e.y,3)}
  if(e.k=='boss'){D.shake=.7;D.pk.push({x:e.x-16,y:e.y},{x:e.x+16,y:e.y})}else if((e.el||Math.random()<(P.hp<P.max*.35?.17:.07))&&!dunIn(e.x,e.y,D.pit,4))D.pk.push({x:e.x,y:e.y});
  if(e.k=='zombi'&&!e.fallen&&!e.rv){D.rvn=(D.rvn||0)+1;D.sq.push({t:1.7,f:()=>{D.rvn--;if(D.clear)return;const m=dunMk(D,'zombi',e.x,e.y);m.hp=m.max=Math.round(e.max*.5);m.rv=1;m.aw=1;m.sp=.6;m.ph=e.ph;D.en.push(m)}})}
  if(e.k=='slime'&&!e.fallen)for(let i=0;i<2;i++){const m=dunMk(D,'slimino',e.x+(i?11:-11),e.y);m.sp=.2;m.kx=i?170:-170;m.kt=.3;D.en.push(m)}
  if(e.k=='ragno'&&!e.fallen)for(let i=0;i<2;i++){const s=dunMk(D,'ragnetto',e.x+dR(-12,12),e.y+dR(-12,12));s.sp=.25;D.en.push(s)}
  if(e.k=='boss'||e.el||Math.random()<.13)dunEss(D,e.x,e.y,e.k=='boss'?4:e.el?2:1);
  if(P.expl)dunBoom(D,e.x,e.y,46,dunAD(P,2*P.expl),0);
  if(P.inve&&e.slow>0)for(let i=0;i<5;i++){const a=i*1.257+Math.random();D.sh.push({x:e.x,y:e.y,vx:Math.cos(a)*300,vy:Math.sin(a)*300,r:6,dmg:dunAD(P,.8),pierce:0,bnc:0,life:.8,hit:[e],boom:0,ice:1,a,w:'scheggia'})}
  if(P.ar=='campana'&&(P.kcb=(P.kcb||0)+1)>=11-P.arl){P.kcb=0;dunSay(D,P.x,P.y-34,'DONG!','#ffd24a');D.shake=.5;D.fx.push({k:'nv',x:P.x,y:P.y,r:230,t:.6,c:'#ffd24a'});dunSfx('lv');for(const o of dunNear(D,P.x,P.y,230)){o.stn=Math.max(o.stn,o.k=='boss'?.4:1.4);dunHit(D,o,dunAD(P,1.2),0)}}
}
/* Schivata perfetta: scatti nell'istante in cui un attacco ti avrebbe preso */
function dunPerf(D){const P=D.p;if(P.pfd===P.did)return;P.pfd=P.did;const cl=P.ar=='clessidra';D.slo=cl?1.6+.25*P.arl:1.1;if(cl)D.sq.push({t:.02,f:()=>{P.dcd=0;P.scd*=.6}});P.foc=1.8;P.ult=Math.min(1,P.ult+.12);P.dcd=Math.min(P.dcd,.5);D.perf=(D.perf||0)+1;dunSay(D,P.x,P.y-30,'Schivata perfetta!','#8fe0ff');D.fx.push({k:'rg',x:P.x,y:P.y,r:95,t:.45,c:'#8fe0ff'});dunSfx('lv')}
function dunHurt(D,dmg,by){const P=D.p;D.hitn=1;if(by&&by.k){D.kby=by;D.kbt=D.t}else if(D.t-(D.kbt||0)>3)D.kby=null;if(by&&P.pw.spine&&!by.dead)dunHit(D,by,dunAD(P,3),Math.atan2(by.y-P.y,by.x-P.x),0,260);
  if(P.sh>0){P.sh--;P.sht=P.fort?5:9;if(P.fort){D.fx.push({k:'nv',x:P.x,y:P.y,r:120,t:.4,c:'#8fe0ff'});for(const e of dunNear(D,P.x,P.y,115))dunHit(D,e,dunAD(P,2.5),Math.atan2(e.y-P.y,e.x-P.x),0,480)}P.inv=.5;D.fx.push({k:'rg',x:P.x,y:P.y,r:34,t:.3,c:'#8fe0ff'});dunSfx('sh2');return}
  P.hp-=dmg*(1-P.arm)*(D.dfm||1)*(1+.2*(D.mal||0))*(D.an=='vetro'?1.5:1)*(dGi(D,'lame')?1.25:1);P.inv=.75;D.shake=.4;D.hurt=.3;D.hs=Math.max(D.hs,.06);D.cmb=0;dunPart(D,P.x,P.y,'#ff3d68',8,140);dunSfx('hurt');if(P.hp<=0){if(P.pw.fenice&&!D.fen){D.fen=1;P.hp=P.max*.5;P.inv=2;D.eb=[];D.fx.push({k:'nv',x:P.x,y:P.y,r:190,t:.6,c:'#ffb347'});dunPart(D,P.x,P.y,'#ffb02e',30,240);dunSay(D,P.x,P.y-34,'Fenice!','#ffb347');for(const e of dunNear(D,P.x,P.y,170))dunHit(D,e,dunAD(P,5),Math.atan2(e.y-P.y,e.x-P.x),0,420);return}P.hp=0;D.dead=true}}
function dunDash(D){const P=D.p,xt=P.dcd>0;if(xt&&!(P.dxc>0&&!(P.dash>0))||D.pause||D.dead)return false;const m=Math.hypot(D.jx,D.jy);if(m>.2){P.fx=D.jx/m;P.fy=D.jy/m}P.dash=P.dT=.17;P.jq=null;
  if(D.pl.length){let b=null,bd=122;for(const q of D.pl){if(q===P.spl||q.off>0)continue;const dx=q.x-P.x,dy=q.y-P.y,d=Math.hypot(dx,dy);if(d>14&&d<bd&&(dx*P.fx+dy*P.fy)/d>.6){bd=d;b=q}}if(b){P.jq=b;P.dash=P.dT=.27}} // nelle traversate il salto mira alla piattaforma verso cui vai
  P.dat=P.dash+.24;P.acd=Math.min(P.acd,.04);P.dw=.27;P.did++;P.inv=Math.max(P.inv,.32);if(xt){P.dxc=0;P.dxt=P.dmax*1.5}else P.dcd=D.kind=='prova'?.4:P.dmax;dunPart(D,P.x,P.y+8,'rgba(255,255,255,.5)',6,60);dunSfx('da');dunScGo(D);return true}
/* Abilità speciale: una per arma, si carica col tempo e con le uccisioni */
function dunUlt(D){
  const P=D.p;if(P.ult<1||D.pause||D.dead)return false;P.ult=0;D.shake=Math.max(D.shake,.3);D.hs=.05;dunSfx('ult');D.fx.push({k:'rg',x:P.x,y:P.y,r:70,t:.35,c:DWP[P.w].col});
  const W=DWP[P.w];
  if(W.cls=='m'){D.ul={k:'spin',t:.62,tk:0};P.inv=Math.max(P.inv,.75)}
  else if(W.cls=='r')D.ul={k:'rain',t:.36,tk:0,n:0};
  else if(W.cls=='g'){const r=165;D.fx.push({k:'nv',x:P.x,y:P.y,r,t:.45});for(const e of dunNear(D,P.x,P.y,r)){if(e.k=='boss')e.slow=1.5;else e.frz=1.6;dunHit(D,e,dunAD(P,4.5),Math.atan2(e.y-P.y,e.x-P.x))}D.eb=D.eb.filter(b=>Math.hypot(b.x-P.x,b.y-P.y)>r)}
  else if(W.lob)for(let i=0;i<8;i++){const a=i*.785,t=.35+i*.04;D.lob.push({x:P.x,y:P.y,tx:P.x+Math.cos(a)*85,ty:P.y+Math.sin(a)*85,t,T:t,r:54*P.area,dmg:dunAD(P,2.2),k:'bomb'})}
  else for(let i=0;i<8;i++){const a=i*.785;D.sh.push({x:P.x,y:P.y,vx:Math.cos(a)*330,vy:Math.sin(a)*330,r:11,dmg:dunAD(P,1.7),pierce:0,bnc:0,life:.6,hit:[],boom:1,a,w:'ascia'})}
  return true;
}

/* ---------- Come si muovono i nemici ---------- */
const DAI={
 chase(D,e,ux,uy,d,sf){e.x+=ux*e.spd*sf;e.y+=uy*e.spd*sf},
 /* si avvicina, si carica e balza */
 leap(D,e,ux,uy,d,sf){
   if(e.st==0){e.x+=ux*e.spd*sf;e.y+=uy*e.spd*sf;if(e.t<=0&&d<105){e.st=1;e.t=.38;e.tel=1;e.cx=ux;e.cy=uy}}
   else if(e.st==1){e.x-=e.cx*22*sf;e.y-=e.cy*22*sf;if(e.t<=0){e.st=2;e.t=.27;e.tel=0}}
   else if(e.st==2){e.x+=e.cx*340*sf;e.y+=e.cy*340*sf;if(e.t<=0){e.st=3;e.t=.5}}
   else if(e.t<=0){e.st=0;e.t=dR(.5,1.2)}},
 hop(D,e,ux,uy,d,sf){if(e.st!=1){if(e.t<=0){e.st=1;e.t=.42;const o=dR(-.4,.4);e.cx=ux*Math.cos(o)-uy*Math.sin(o);e.cy=uy*Math.cos(o)+ux*Math.sin(o)}}else{e.x+=e.cx*e.spd*3.3*sf;e.y+=e.cy*e.spd*3.3*sf;if(e.t<=0){e.st=0;e.t=dR(.35,.7);D.fx.push({k:'rg',x:e.x,y:e.y+e.r*.7,r:e.r*1.6,t:.2,c:'#6fdc6a'})}}},
 /* scudo sempre verso di te: aggirala, oppure rompile la guardia col terzo colpo */
 guard(D,e,ux,uy,d,sf){let da=Math.atan2(uy,ux)-e.fa;da=Math.atan2(Math.sin(da),Math.cos(da));if(e.brk>0){e.brk-=sf;return}
   if(e.st==0){e.fa+=Math.max(-1.7*sf,Math.min(1.7*sf,da));e.x+=Math.cos(e.fa)*e.spd*sf;e.y+=Math.sin(e.fa)*e.spd*sf;if(e.t<=0&&d<85&&Math.abs(da)<.5){e.st=1;e.t=.5;e.tel=1;e.cx=Math.cos(e.fa);e.cy=Math.sin(e.fa)}}
   else if(e.st==1){if(e.t<=0){e.st=2;e.t=.24;e.tel=0}}
   else{e.x+=e.cx*330*sf;e.y+=e.cy*330*sf;if(e.t<=0){e.st=0;e.t=dR(1.4,2.2)}}},
 /* resta lontano e cura i compagni: va eliminato per primo */
 heal(D,e,ux,uy,d,sf){const m=d<170?-1:d>240?.6:0,sd=e.ph>3?1:-1;e.x+=(ux*m-uy*sd*.6)*e.spd*sf;e.y+=(uy*m+ux*sd*.6)*e.spd*sf;if(e.t<=.7)e.tel=4;
   if(e.t<=0){e.tel=0;let w=null,b=.999;for(const o of D.en)if(o!==e&&!o.dead&&o.sp<=0&&o.hp/o.max<b){b=o.hp/o.max;w=o}
     if(w){w.hp=Math.min(w.max,w.hp+w.max*(w.k=='boss'?.03:.2));D.fx.push({k:'z',x:e.x,y:e.y,x2:w.x,y2:w.y,t:.35,c:'#4ff0a8'},{k:'rg',x:w.x,y:w.y,r:w.r*2,t:.35,c:'#4ff0a8'});e.t=3}else{dunEb(D,e,Math.atan2(uy,ux),165);e.t=1.9}}},
 weave(D,e,ux,uy,d,sf){const s=Math.sin(D.t*5+e.ph)*.9;e.x+=(ux-uy*s)*e.spd*sf;e.y+=(uy+ux*s)*e.spd*sf},
 shoot(D,e,ux,uy,d,sf){const m=d>190?1:d<120?-1:0,sd=e.ph>3?1:-1;e.x+=(ux*m-uy*sd*.5)*e.spd*sf;e.y+=(uy*m+ux*sd*.5)*e.spd*sf;
   if(e.t<=.45)e.tel=1;if(e.t<=0){e.tel=0;e.t=dR(1.7,2.4);dunEb(D,e,Math.atan2(uy,ux),170)}},
 ring(D,e){if(e.t<=.5)e.tel=1;if(e.t<=0){e.tel=0;e.t=2.6;e.st^=1;for(let i=0;i<6;i++)dunEb(D,e,i*1.047+e.st*.52,120)}},
 charge(D,e,ux,uy,d,sf){
   if(e.st==0){e.x+=ux*e.spd*sf;e.y+=uy*e.spd*sf;if(e.t<=0){if(d<240){e.st=1;e.t=.6;e.cx=ux;e.cy=uy;e.tel=1}else e.t=.3}}
   else if(e.st==1){if(e.t<=0){e.st=2;e.t=.55;e.tel=0}}
   else{e.x+=e.cx*390*sf;e.y+=e.cy*390*sf;if(e.t<=0){e.st=0;e.t=dR(1,1.6)}}},
 tele(D,e){
   if(e.st==0&&e.t<=0){for(let i=0;i<20;i++){const x=dR(40,DW-40),y=dR(40,D.H-40);if(!dunIn(x,y,D.obs,16)&&!dunIn(x,y,D.pit,8)&&y>WT+20&&Math.hypot(x-D.p.x,y-D.p.y)>130){D.fx.push({k:'pf',x:e.x,y:e.y,t:.3});e.x=x;e.y=y;break}}e.st=1;e.t=.6;e.tel=1}
   else if(e.st==1&&e.t<=0){const a=Math.atan2(D.p.y-e.y,D.p.x-e.x);[-.3,0,.3].forEach(o=>dunEb(D,e,a+o,150));e.st=0;e.t=dR(1.8,2.6);e.tel=0}},
 bomb(D,e,ux,uy,d,sf){if(e.st==0){e.x+=ux*e.spd*sf;e.y+=uy*e.spd*sf;if(d<52){e.st=1;e.t=.75;e.tel=3}}else if(e.t<=0){e.dead=1;dunBoom(D,e.x,e.y,62,e.dmg*2.5,e.dmg*1.6)}},
 laser(D,e,ux,uy,d,sf){
   if(d>210){e.x+=ux*e.spd*sf;e.y+=uy*e.spd*sf}
   if(e.st==0){if(e.t<=0){e.st=1;e.t=.95;e.tel=2;e.cx=ux;e.cy=uy}}
   else{if(e.t>.32){e.cx=ux;e.cy=uy}if(e.t<=0){const P=D.p,px=P.x-e.x,py=P.y-e.y;D.fx.push({k:'bm',x:e.x,y:e.y,cx:e.cx,cy:e.cy,t:.2});dunSfx('zap');if(px*e.cx+py*e.cy>0&&Math.abs(px*e.cy-py*e.cx)<P.r+5){if(P.inv<=0)dunHurt(D,e.dmg*1.3,e);else if(P.dw>0)dunPerf(D)}e.st=0;e.t=dR(2.4,3.2);e.tel=0}}},
 boss(D,e,ux,uy,d,sf,dt){
   const rg=e.p2?.72:1;if(!e.p2&&e.hp<e.max/2){e.p2=1;e.st=0;e.t=1;e.tel=0;D.eb=[];D.shake=.6;D.hs=.12;D.ban={t:1.5,txt:'😡 '+e.nm+' è furioso!'};D.fx.push({k:'nv',x:e.x,y:e.y,r:150,t:.5,c:'#ff5a3a'});D.wv.push({x:e.x,y:e.y,r:20,dmg:e.dmg});dunSfx('boom');return}
   if(e.st==0){const bs=e.spd*(d>240?2.6:d>150?1.5:1);e.x+=ux*bs*sf;e.y+=uy*bs*sf;if(e.t<=0){e.at=e.pat[e.pi++%e.pat.length];e.st=1;e.t=.7*rg;e.tel=1;e.cx=ux;e.cy=uy}}
   else if(e.st==1){if(e.t<=0){e.tel=0;e.st=2;e.k2=0;e.r2=0;if(dunBossGo(D,e,ux,uy))return;e.t=e.at=='spiral'?2.2:e.at=='charge'?.6:e.at=='aim3'?1:.1;
     if(e.at=='ring')for(let i=0;i<14;i++)dunEb(D,e,i*.449+e.pi,125);
     if(e.at=='onda'){D.shake=.5;dunSfx('boom');D.wv.push({x:e.x,y:e.y,r:20,dmg:e.dmg});if(e.p2)D.sq.push({t:.55,f:()=>{if(!e.dead)D.wv.push({x:e.x,y:e.y,r:20,dmg:e.dmg})}})}
     if(e.at=='pioggia')for(let i=0;i<(e.p2?9:6);i++){const P=D.p,t=.75+i*.17;D.mt.push({x:Math.max(30,Math.min(DW-30,P.x+(i?dR(-95,95):0))),y:Math.max(WT+20,Math.min(D.H-WB-20,P.y+(i?dR(-95,95):0))),t,T:t,r:36,dmg:e.dmg})}
     if(e.at=='spawn')for(let i=0;i<3;i++){const m=dunMk(D,D.n>12?'pipi':'ratto',e.x+dR(-40,40),e.y+dR(-40,40));m.sp=.5;D.en.push(m)}}}
   else{if(e.at in DBA)return dunBossDo(D,e,ux,uy,d,dt);
     if(e.at=='spiral'){e.k2-=dt;if(e.k2<=0){e.k2=.1;dunEb(D,e,D.t*3.3,135)}}
     if(e.at=='aim3'){e.k2-=dt;if(e.k2<=0){e.k2=.34;const a=Math.atan2(uy,ux);[-.22,0,.22].forEach(o=>dunEb(D,e,a+o,175))}}
     if(e.at=='charge'){e.x+=e.cx*360*sf;e.y+=e.cy*360*sf}
     if(e.t<=0){if(e.at=='ring'&&!e.r2){e.r2=1;e.t=.5;for(let i=0;i<14;i++)dunEb(D,e,i*.449+.22,125)}else{e.st=0;e.t=dR(1.1,1.7)*rg}}}}
};

/* ---------- Un passo di simulazione ---------- */
function dunStep(D,dt){
  const P=D.p,H=D.H,obs=D.obs;D.fade=Math.max(0,D.fade-dt*3.5);if(D.hs>0){D.hs-=dt;dt*=.3}
  if(D.sm>0){D.sm-=dt;dt*=.35}if(D.foc&&(D.foc.t-=dt)<=0)D.foc=null;D.rt+=dt;const rage=1+Math.min(.9,Math.max(0,D.rt-(D.boss?60:D.kind=='orda'?99:24*D.H/D.V*Math.max(1,DW/VW)+(D.kind=='totem'?14:0)))/35);if(rage>1&&!D.rg&&!D.clear&&!D.inc){D.rg=1;D.ban={t:1.4,txt:'💢 I nemici si infuriano'}}if(rage==1)D.rg=0;const ek=(D.slo>0?.3:1)*rage;D.slo=Math.max(0,D.slo-dt);P.foc=Math.max(0,P.foc-dt);P.dw=Math.max(0,P.dw-dt);P.cst=Math.max(0,(P.cst||0)-dt);if(D.tint&&(D.tint.t-=dt)<=0)D.tint=null;D.t+=dt;D.shake=Math.max(0,D.shake-dt*3);D.hurt=Math.max(0,D.hurt-dt);D.cp=Math.max(0,D.cp-dt);if(D.ban&&(D.ban.t-=dt)<=0)D.ban=null;if(D.ct>0&&(D.ct-=dt)<=0)D.cmb=0;
  if(D.bd>0){D.bd-=dt;if(dunDash(D))D.bd=0}if(D.bs>0){D.bs-=dt;if(dunSpell(D,D.bsi))D.bs=0}if(D.lk&&(D.lk.dead||Math.hypot(D.lk.x-P.x,D.lk.y-P.y)>430))D.lk=null;
  P.ult=Math.min(1,P.ult+dt/11*P.ug);P.rc=Math.max(0,P.rc-dt*6);P.hpv+=(P.hp-P.hpv)*Math.min(1,dt*(P.hp<P.hpv?3:12));if(P.sh<P.shm&&(P.sht-=dt)<=0){P.sh++;P.sht=9;D.fx.push({k:'rg',x:P.x,y:P.y,r:26,t:.3,c:'#8fe0ff'})}if(D.clear)D.door=Math.min(1,D.door+dt*3);
  for(const q of D.pl)dunPlat(D,q,dt);
  if(D.fall>0&&(D.fall-=dt)<=0){P.x=P.spl?P.spl.x:P.sx;P.y=P.spl?P.spl.y:P.sy;P.vx=P.vy=0;P.hp=Math.max(1,P.hp-P.max*.1);P.inv=1;D.hurt=.25;D.cmb=0;dunPart(D,P.x,P.y,'#fff',10,120)}
  const gobs=D.pit.length?obs.concat(D.pit):obs;let mx=D.fall>0?0:D.jx,my=D.fall>0?0:D.jy,mg=Math.hypot(mx,my);if(mg>1){mx/=mg;my/=mg;mg=1}const mov=mg>.2;
  if(P.dash>0){const lf=P.dash;P.dash-=dt;if(P.jq){const k=Math.min(1,dt/lf);P.x+=(P.jq.x-P.x)*k;P.y+=(P.jq.y-P.y)*k}else{const v=(P.dT>.1?300+320*Math.max(0,P.dash)/P.dT:460);P.x+=P.fx*v*dt;P.y+=P.fy*v*dt}D.fx.push({k:'gh',x:P.x,y:P.y,t:.2});
    if(P.dashd)for(const e of D.en)if(!e.dead&&e.sp<=0&&e.dh!==P.did&&Math.hypot(e.x-P.x,e.y-P.y)<e.r+P.r+10){e.dh=P.did;dunHit(D,e,dunAD(P,1.4*P.dashd),Math.atan2(P.fy,P.fx))}P.vx=P.fx*P.spd;P.vy=P.fy*P.spd}else{{const q=D.clear||!D.en.some(e=>e.aw&&!e.dead&&Math.hypot(e.x-P.x,e.y-P.y)<330)&&!D.eb.length;P.spr=(P.spr||1)+((q?1.35:1)-(P.spr||1))*Math.min(1,dt*(q?2:2.6))}const tr=D.trm,v=(mov?P.spd*(D.ch>DCH0?.62:1)*(P.spr||1)*Math.min(1,mg*1.2)/mg:0)*(tr=='rovi'?.62:tr=='olio'?.75:tr=='acqua'?.88:1)*(P.dice=='velocità'?1.3:1),ac=Math.min(1,dt*(tr=='ghiaccio'?2.6:P.boing>0?1.5:mov?24:26));P.boing=Math.max(0,(P.boing||0)-dt);P.vx+=(mx*v-P.vx)*ac;P.vy+=(my*v-P.vy)*ac;P.x+=P.vx*dt;P.y+=P.vy*dt}if(P.dash<=0&&mov){P.fx=mx/mg;P.fy=my/mg;P.wk+=dt*13*Math.min(1,mg*1.2);if(Math.random()<dt*9)D.fx.push({k:'p',x:P.x-P.fx*8,y:P.y+11,vx:dR(-12,12),vy:dR(-14,0),t:.3,c:'rgba(255,255,255,.22)',s:3})}
  P.dcd=Math.max(0,P.dcd-dt);P.inv=Math.max(0,P.inv-dt);P.acd-=dt;{const b=dunPush(P,obs);if(mov)dunCorner(D,b,mx,my,dt)}P.x=Math.max(WM+P.r,Math.min(DW-WM-P.r,P.x));
  const dr=D.clear&&D.doors.find(d=>Math.abs(P.x-d.x)<DG-P.r+4);
  if(dr){if(P.y<WT-8){D.next=true;D.nk=dr.k;D.mi=dr.i;return}}else P.y=Math.max(WT+P.r-4,P.y);
  P.y=Math.min(H-WB-P.r,P.y);
  if(D.hole&&D.fall<=0&&P.dash<=0){D.fall=.55;P.inv=Math.max(P.inv,.6);D.hole=null;dunSfx('da')}
  if(D.fall<=0&&P.dash<=0){const on=g=>D.pl.find(q=>!(q.off>0)&&Math.abs(P.x-q.x)<q.w/2+g&&Math.abs(P.y-q.y)<q.h/2+g);let q=on(4);
    if(dunIn(P.x,P.y,D.pit,-5)){if(!q&&P.wd>0&&(q=on(20))){P.x=Math.max(q.x-q.w/2+4,Math.min(q.x+q.w/2-4,P.x));P.y=Math.max(q.y-q.h/2+4,Math.min(q.y+q.h/2-4,P.y))} // aiuto all'atterraggio
      if(q){P.x+=q.vx*dt;P.y+=(q.vy||0)*dt;P.spl=q;P.coy=0}else if((P.coy=(P.coy||0)+dt)>.09){P.coy=0;D.fall=.55;P.inv=Math.max(P.inv,.6);dunSfx('da')}}
    else{P.spl=null;P.coy=0;if((D.sft=(D.sft||0)+dt)>.12&&!D.trp.some(t=>t.k=='crollo'&&Math.abs(P.x-t.x)<t.w/2+8&&Math.abs(P.y-t.y)<t.h/2+8)){D.sft=0;P.sx=P.x;P.sy=P.y}}P.wd=0}else if(P.dash>0)P.wd=1;
  for(const q of D.spk){const c=(D.t+q.o)%2.8;q.up=c>2?1:0;q.wr=c>1.45&&c<=2;if(q.up){if(P.inv<=0&&D.fall<=0&&dunIn(P.x,P.y+6,[q.b],2))dunHurt(D,9*dunDmS(D.n));for(const e of D.en)if(!e.fly&&!e.dead&&e.sp<=0&&!(e.sk>0)&&dunIn(e.x,e.y,[q.b],2)){e.sk=1;dunHit(D,e,14*dunHpS(D.n),0)}}}
  /* attacco automatico */
  const W=DWP[P.w],live=D.en.filter(e=>e.sp<=0&&!e.dead);if((P.cnt-=dt)<=0)P.cn=0;const nxt=()=>{P.cn=P.cn%3+1;P.atn++;P.cnt=W.cd/P.as+.9;if(P.cn==3&&P.ar=='corona')for(let i=0,m=5+P.arl;i<m;i++){const a=i*6.283/m+D.t;D.sh.push({x:P.x,y:P.y,vx:Math.cos(a)*300,vy:Math.sin(a)*300,r:5,dmg:dunAD(P,.45+.08*P.arl),pierce:1,bnc:0,life:.55,hit:[],boom:0,a,w:'spina'})}return P.cn==3},fmul=P.pw.gigante?2.7:W.melee?1.5:1.35;
  const hitBr=(x,y,r,a)=>dunHitObj(D,x,y,r,a==null?P.aa:a);
  if(P.acd<=0&&P.dash<=0&&!D.ul&&D.fall<=0&&dunWant(D,W,mov,live)){
    if(W.melee){const rg=W.rng*P.area;let t=null,bd=1e9;for(const e of live){const d=Math.hypot(e.x-P.x,e.y-P.y)-e.r;if(d<rg&&(e===D.lk||d<bd&&t!==D.lk||!t)){bd=d;t=e}}
      if(t){const fin=nxt(),a=Math.atan2(t.y-P.y,t.x-P.x),cx=Math.cos(a),cy=Math.sin(a),dm=dunAD(P,W.dmg*(1+.15*P.multi))*(fin?fmul:1),hit=e=>{D.fin=fin;dunHit(D,e,dm,Math.atan2(e.y-P.y,e.x-P.x),1,W.kb*(fin?2:1));D.fin=false;if(W.slow&&e.k!='boss')e.slow=1.2;if(W.leech)P.hp=Math.min(P.max,P.hp+W.leech)};P.aa=a;D.tg=t;P.acd=W.cd/P.as/dunFl(D);dunMv(P,dunMvK(P,W),a);if(fin)dunKickCam(D,a,6);dunSfx('sw');if(P.dash<=0&&!mov&&bd>6){P.vx+=cx*(fin?170:90);P.vy+=cy*(fin?170:90)}
        if(W.k=='arc'){const half=W.half+.45*P.multi+(fin?.4:0);D.fx.push({k:'sl',fin,a,h:half,r:rg*(fin?1.12:1),t:.2,d:(P.sd=-(P.sd||1))});hitBr(P.x+cx*rg*.6,P.y+cy*rg*.6,rg*.5);
          for(const e of live){if(Math.hypot(e.x-P.x,e.y-P.y)-e.r<rg){let da=Math.atan2(e.y-P.y,e.x-P.x)-a;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)<half)hit(e)}}}
        else if(W.k=='thrust'){const wd=12+6*P.multi;D.fx.push({k:'th',fin,a,r:rg,t:.16});hitBr(P.x+cx*rg*.7,P.y+cy*rg*.7,16);
          for(const e of live){const px=e.x-P.x,py=e.y-P.y,al=px*cx+py*cy;if(al>-4&&al<rg+e.r&&Math.abs(px*cy-py*cx)<wd+e.r)hit(e)}}
        else{const d=Math.min(bd+t.r,62),ix=P.x+cx*d,iy=P.y+cy*d,r=(50+10*P.multi)*P.area*(fin?1.2:1);if(D.dc.length<30)D.dc.push({x:ix,y:iy,r:r*.5,c:'crepa'});D.fx.push({k:'sm',a,t:.24},{k:'rg',x:ix,y:iy,r:r*1.25,t:.3,c:'#ffd9a0'});D.shake=Math.max(D.shake,.25);dunPart(D,ix,iy,'#d9c2a0',8,120);hitBr(ix,iy,r);
          for(const e of live)if(Math.hypot(e.x-ix,e.y-iy)<r+e.r){hit(e);if(!e.dead)e.stn=Math.max(e.stn,e.k=='boss'?.15:.5)}}}}
    else{let t=null,bd=1e9;for(const e of live){let d=Math.hypot(e.x-P.x,e.y-P.y);if(d>(W.lob?235:275))continue;if(!W.lob&&!dunLos(P,e,obs))d+=400;else if(e===D.lk)d=-1;if(d<bd){bd=d;t=e}}if(t){
      const fin=nxt(),fm=fin?fmul:1,a=Math.atan2(t.y-P.y,t.x-P.x),n=(W.n||1)+P.multi,sp=W.spread||.17;P.aa=a;D.tg=t;P.rc=1;P.acd=W.cd/P.as/dunFl(D);dunMv(P,'rec',a);if(fin)dunKickCam(D,a+Math.PI,3);dunSfx('sh');
      if(W.lob)for(let i=0;i<n;i++)D.lob.push({x:P.x,y:P.y,tx:t.x+(i?dR(-34,34):0),ty:t.y+(i?dR(-34,34):0),t:.5,T:.5,r:54*P.area*(fin?1.2:1),dmg:dunAD(P,W.dmg)*fm,k:'bomb'});
      else for(let i=0;i<n;i++){const b=a+(i-(n-1)/2)*sp;D.sh.push({x:P.x,y:P.y,vx:Math.cos(b)*W.sp,vy:Math.sin(b)*W.sp,fin,r:(W.pr||5)*(fin?1.4:1),dmg:dunAD(P,W.dmg)*fm,pierce:(W.pierce||0)+P.pierce+(fin?1:0),bnc:P.bnc,life:W.boom?.5:W.life||2.4,hit:[],boom:W.boom?1:0,home:W.home,a:b,w:P.w})}}}
  }
  if(D.ul){const U=D.ul;U.t-=dt;U.tk-=dt;
    if(U.k=='spin'){P.aa+=dt*26;if(U.tk<=0){U.tk=.1;const rg=Math.max(92,W.rng*1.15)*P.area;D.fx.push({k:'sp',r:rg,t:.14});for(const e of live)if(!e.dead&&Math.hypot(e.x-P.x,e.y-P.y)<rg+e.r)dunHit(D,e,dunAD(P,1.35),Math.atan2(e.y-P.y,e.x-P.x),0,150);hitBr(P.x,P.y,rg)}}
    else if(U.tk<=0){U.tk=.12;for(let i=0;i<14;i++){const a=i*.449+U.n*.22;D.sh.push({x:P.x,y:P.y,vx:Math.cos(a)*(W.sp||430),vy:Math.sin(a)*(W.sp||430),r:W.pr||5,dmg:dunAD(P,Math.max(1,W.dmg*.8)),pierce:1+P.pierce,bnc:P.bnc,life:1.1,hit:[],boom:0,a,w:P.w})}U.n++;dunSfx('sh')}
    if(U.t<=0)D.ul=null}
  /* magie: ricarica, lanci in volo, azioni a tempo, zone a terra */
  P.scd=Math.max(0,P.scd-dt);P.sc2=Math.max(0,P.sc2-dt);
  for(const l of D.lob)if((l.t-=dt)<=0){l.done=1;dunBoom(D,l.tx,l.ty,l.r,l.dmg,0);if(l.zone)dunZone(D,l.tx,l.ty,l.zone[1],l.zone[2],l.zone[3],l.zone[0])}
  for(const q of D.sq)if((q.t-=dt)<=0){q.done=1;q.f()}
  for(const z of D.zn){z.t-=dt;if((z.tk-=dt)<=0){z.tk=.3;for(const e of dunNear(D,z.x,z.y,z.r)){dunHit(D,e,z.dps*3*P.dm*P.mg,0);if(z.k!='veleno')e.burn=1.5;if(z.k!='fuoco'){e.poi=Math.min(5,(e.poi||0)+1);e.pt=3}}}}
  D.lob=D.lob.filter(l=>!l.done);D.sq=D.sq.filter(q=>!q.done);D.zn=D.zn.filter(z=>z.t>0);
  dunTick(D,dt,ek);if(D.trp.length)dunTrapStep(D,dt,ek);
  /* i tuoi colpi */
  for(const s of D.sh){
    if(s.home){let t=null,bd=260;for(const e of live){if(e.dead||s.hit.includes(e))continue;const d=Math.hypot(e.x-s.x,e.y-s.y);if(d<bd){bd=d;t=e}}if(t){const v=Math.hypot(s.vx,s.vy),k=Math.min(1,dt*5);s.vx+=((t.x-s.x)/bd*v-s.vx)*k;s.vy+=((t.y-s.y)/bd*v-s.vy)*k;const n=Math.hypot(s.vx,s.vy)||1;s.vx*=v/n;s.vy*=v/n;s.a=Math.atan2(s.vy,s.vx)}}
    if(s.boom==2){const dx=P.x-s.x,dy=P.y-s.y,d=Math.hypot(dx,dy)||1;s.vx=dx/d*380;s.vy=dy/d*380;if(d<16){s.dead=1;continue}}
    s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;
    if(s.boom){s.a+=dt*14;if(s.boom==1&&(s.life<=0||s.x<WM||s.x>DW-WM||s.y<WT-10||s.y>H-WB)){s.boom=2;s.hit=[]}}
    else{if(s.life<=0)s.dead=1;const wx=s.x<WM||s.x>DW-WM,wy=s.y<WT-10||s.y>H-WB,ob=dunIn(s.x,s.y,obs,0);
      if(wx||wy||ob){if(s.bnc>0){s.bnc--;if(P.car)s.dmg*=1.35;if(wx)s.vx=-s.vx;if(wy)s.vy=-s.vy;if(ob&&!wx&&!wy){s.vx=-s.vx;s.vy=-s.vy}s.x+=s.vx*dt*2;s.y+=s.vy*dt*2;s.a=Math.atan2(s.vy,s.vx);s.hit=[]}else s.dead=1}}
    if(s.dead)continue;if(D.fx.length<240&&Math.random()<dt*30)D.fx.push({k:'p',x:s.x,y:s.y,vx:0,vy:0,t:.22,c:s.w=='bastone'?'#b388ff':s.w=='arco'?'#ffe9a8':'#ddd',s:s.w=='bastone'?4:2});
    if(!s.boom||s.boom==1){if(hitBr(s.x,s.y,s.r,Math.atan2(s.vy,s.vx))&&!s.boom&&s.pierce<5){s.dead=1;continue}}
    for(const e of live){if(e.dead||s.hit.includes(e))continue;if(Math.hypot(e.x-s.x,e.y-s.y)<e.r+s.r){D.fin=s.fin;dunHit(D,e,s.dmg,Math.atan2(s.vy,s.vx),!!DWP[s.w],(DWP[s.w]||{kb:60}).kb*(s.fin?1.8:1));D.fin=false;if(s.poi){e.poi=Math.min(5,(e.poi||0)+s.poi);e.pt=3.5}if(s.ex)dunBoom(D,s.x,s.y,50,s.ex,0);if(s.ice&&e.k!='boss')e.slow=2;s.hit.push(e);if(!s.boom){if(s.pierce>0)s.pierce--;else{s.dead=1;break}}}}
  }
  for(let i=0;i<P.orb;i++){const a=D.t*3.2+i*6.283/P.orb,ox=P.x+Math.cos(a)*42,oy=P.y+Math.sin(a)*42;for(const e of live)if(!e.dead&&(e.oc||0)<=0&&Math.hypot(e.x-ox,e.y-oy)<e.r+8){e.oc=.45;if(P.sun)e.burn=2.5;dunHit(D,e,(P.sun?22:7)*P.dm,a)}}
  dunScStep(D,dt);dunPhys(D,dt);dunHorror(D,dt);dunBossTale(D);dunPatti(D);dunAzione(D,dt);dunMosse(D,dt);dunBorgo(D,dt);dunMemo(D,dt);dunNemesi(D,dt);dunAbisso(D,dt);dunTut(D,dt);
  /* nemici */
  D.tok=0;for(const e of D.en)if(e.tel==1&&e.ai!='boss')D.tok++;
  for(const e of D.en){
    if(e.dead)continue;if(e.sp>0){e.sp-=dt;continue}
    if(e.vul>0)e.vul-=dt;if(e.vt>0)e.vt-=dt;else if(e.af=='vampiro'&&e.hp<e.max)e.hp=Math.min(e.max,e.hp+e.max*.05*dt);
    e.fl=Math.max(0,e.fl-dt);if(e.rx>0)e.rx-=dt;if(e.sk>0)e.sk-=dt;if(e.shk>0)e.shk-=dt;
    if(e.kt>0){e.kt-=dt;const v=Math.hypot(e.kx,e.ky);e.x+=e.kx*dt;e.y+=e.ky*dt; // spinta: contro i muri fa male, nel vuoto è fatale
      const wall=e.x<WM+e.r||e.x>DW-WM-e.r||e.y<WT+e.r-4||e.y>H-WB-e.r||!e.fly&&dunIn(e.x,e.y,obs,e.r*.6);
      if(wall&&v>150){e.kt=0;e.kx=e.ky=0;e.stn=Math.max(e.stn,.4);D.shake=Math.max(D.shake,.18);dunPart(D,e.x,e.y,'#d9c2a0',7,120);dunSay(D,e.x,e.y-e.r-6,'Schianto!','#ffd9a0');dunHit(D,e,dunAD(P,.6+v/700),0);if(e.dead)continue}
      else if(!e.fly&&v>40&&dunIn(e.x,e.y,D.pit,-2)){e.fallen=1;D.falls=(D.falls||0)+1;dunSay(D,e.x,e.y-10,'Nel vuoto!','#b388ff');dunKill(D,e);continue}
      const f=Math.exp(-7*dt);e.kx*=f;e.ky*=f}else e.kx=e.ky=0;e.oc=Math.max(0,(e.oc||0)-dt);if(e.slow>0)e.slow-=dt;if(e.burn>0){e.burn-=dt;e.hp-=Math.max(P.burn,.3)*10*P.dm*(P.bmul||1)*dt;if(e.cb>0)e.cb-=dt;if(e.hp<=0){dunKill(D,e);continue}}
    if(e.pt>0){e.pt-=dt;e.hp-=e.poi*.9*P.dm*P.mg*dt;if(e.hp<=0){dunKill(D,e);continue}}else e.poi=0;if(e.frz>0){e.frz-=dt;continue}if(e.stn>0){e.stn-=dt;if(!(e.kt>0)&&!e.fly)dunPush(e,gobs);continue}
    const k=(e.slow>0?.55:1)*ek*(e.tz=='rovi'||e.tz=='olio'?.6:e.tz=='acqua'?.85:1),tg=D.omb&&e.k!='boss'?D.omb:P,dx=tg.x-e.x,dy=tg.y-e.y,d=Math.hypot(dx,dy)||1;if(!e.aw){if((D.H>D.V||DW>VW)&&d>D.V*.58&&e.hp>=e.max&&D.rt<5+(e.ph||0)*1.4)continue;e.aw=1}e.t-=dt*k;let ux=dx/d,uy=dy/d,dd=d;if(tg===P&&!e.fly&&e.spd&&e.k!='boss'&&e.st!=2&&obs.length+D.pit.length){if((e.lt=(e.lt||0)-dt)<=0){e.lt=.2+Math.random()*.1;e.ns=!dunLos(P,e,gobs)}if(e.ns){if(!D.fw||D.fwn!==D.n||(D.t-D.fwt)>.3){D.fw=dunFlow(D,P.x,P.y);D.fwt=D.t;D.fwn=D.n}const w=dunWay(D.fw,e.x,e.y);if(w){ux=w[0];uy=w[1];dd=Math.max(d,215)}}}
    if(e.st==0&&e.t<=0&&/leap|charge|guard/.test(e.ai)&&D.tok>=2+Math.min(3,Math.floor(D.n/8)))e.t=.22; // non si avventano tutti insieme
    if(D.cx0!=null&&e.t<.5&&/shoot|laser|tele/.test(e.ai)&&!e.tel&&(e.x<D.cx0-6||e.x>D.cx0+(D.vw||VW)+6||e.y<D.cy-6||e.y>D.cy+(D.vh||D.V-WB)+6))e.t=.5; // chi non vedi non ti spara
    DAI[e.ai](D,e,ux,uy,dd,k*dt,dt*ek);
    if(!e.fly){const b=dunPush(e,e.kt>0&&Math.hypot(e.kx,e.ky)>90?obs:gobs);if(b&&e.spd&&e.st!=2){ // bloccato da un ostacolo: scivola lungo il bordo verso il lato del giocatore
      const cx=b[0]+b[2]/2,cy=b[1]+b[3]/2,v=Math.max(e.spd,60)*k*dt;if(e.x>b[0]&&e.x<b[0]+b[2])e.x+=(Math.abs(P.x-cx)>b[2]/2?Math.sign(P.x-cx):e.x>=cx?1:-1)*v;else e.y+=(Math.abs(P.y-cy)>b[3]/2?Math.sign(P.y-cy):e.y>=cy?1:-1)*v}}
    e.x=Math.max(WM+e.r,Math.min(DW-WM-e.r,e.x));e.y=Math.max(WT+e.r-4,Math.min(H-WB-e.r,e.y));
    if(e.ai!='bomb'&&!e.dead&&dunContact(D,e,dt*ek)){if(P.inv<=0)dunHurt(D,e.dmg,e);else if(P.dw>0&&e.st==2&&e.ai!='boss'||P.dw>0&&e.at=='charge'&&e.st==2)dunPerf(D)}
  }
  for(let i=0;i<D.en.length;i++)for(let j=i+1;j<D.en.length;j++){const a=D.en[i],b=D.en[j];if(a.sp>0||b.sp>0||a.dead||b.dead)continue;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,o=a.r+b.r-d;if(o>0){const k=o/d/2;if(a.spd){a.x-=dx*k;a.y-=dy*k}if(b.spd){b.x+=dx*k;b.y+=dy*k}}}
  for(const b of D.eb){const bk=Math.min(1.25,ek);b.x+=b.vx*dt*bk;b.y+=b.vy*dt*bk;if(b.x<WM||b.x>DW-WM||b.y<WT-10||b.y>H-WB||dunIn(b.x,b.y,obs,0)){b.dead=1;continue}const bd=Math.hypot(b.x-P.x,b.y-P.y);if(P.inv<=0&&bd<b.r+P.r-3){b.dead=1;if(b.o){D.kby=b.o;D.kbt=D.t}dunHurt(D,b.dmg)}else if(P.dw>0&&bd<b.r+P.r+4)dunPerf(D)}
  for(const w of D.wv){w.r+=175*dt*ek;const d=Math.hypot(P.x-w.x,P.y-w.y);if(!w.hit&&Math.abs(d-w.r)<9){if(P.inv<=0){w.hit=1;dunHurt(D,w.dmg)}else if(P.dw>0){w.hit=1;dunPerf(D)}}}D.wv=D.wv.filter(w=>w.r<(w.m||640));
  for(const m of D.mt)if((m.t-=dt*ek)<=0){m.done=1;D.fx.push(m.ice?{k:'nv',x:m.x,y:m.y,r:m.r*1.3,t:.35}:{k:'bo',x:m.x,y:m.y,r:m.r,t:.38});D.shake=Math.max(D.shake,m.ice?.1:.2);dunPart(D,m.x,m.y,m.ice?'#eafaff':'#ffb02e',8,150);if(D.dc.length<30)D.dc.push({x:m.x,y:m.y,r:18,c:'#05030a'});dunSfx('hit');if(Math.hypot(P.x-m.x,P.y-m.y)<m.r+P.r-6){if(P.inv<=0)dunHurt(D,m.dmg);else if(P.dw>0)dunPerf(D)}}D.mt=D.mt.filter(m=>!m.done);
  for(const h of D.pk)if(Math.hypot(h.x-P.x,h.y-P.y)<30){h.dead=1;P.hp=Math.min(P.max,P.hp+P.max*(P.ar=='calice'?.3+.03*P.arl:.15));if(P.ar=='calice'){P.sh=Math.min(3,P.sh+1);P.sht=9}D.fx.push({k:'n',x:P.x,y:P.y-20,txt:'+❤️',t:.7,c:'#4ff0a8'});dunPart(D,P.x,P.y,'#4ff0a8',8,90)}
  for(const b of D.br)if(b.fuse>=0&&!b.dead&&!(b.fl>0)&&(b.fuse-=dt)<=0){b.dead=1;if(b.k=='gelo'){D.fx.push({k:'nv',x:b.x,y:b.y,r:95,t:.5});dunPart(D,b.x,b.y,'#c9efff',18,200);dunSfx('zap');for(const e of dunNear(D,b.x,b.y,95)){if(e.k!='boss')e.frz=Math.max(e.frz||0,2.2);dunHit(D,e,14*dunHpS(D.n),0)}dunTerr(D,b.x,b.y,95,['gelo'])}
    else if(b.k=='veleno'){dunZone(D,b.x,b.y,74,5,1.2,'veleno');dunPart(D,b.x,b.y,'#8be04e',18,180);dunSfx('boom');for(const e of dunNear(D,b.x,b.y,74)){e.poi=5;e.pt=4}}else dunBoom(D,b.x,b.y,72,28*dunHpS(D.n),14*dunDmS(D.n))}
  for(const f of D.fx){f.t-=dt;if(f.k=='p'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.92;f.vy*=.92}else if(f.k=='n'){f.pop=Math.max(0,(f.pop||0)-dt*1.6);f.y-=(f.say?34:22)*dt;f.x+=(f.vx||0)*dt}else if(f.k=='dd'){f.x+=f.vx*dt;f.y+=f.vy*dt}else if(f.k=='c'||f.k=='ess'){const dx=P.x-f.x,dy=P.y-f.y,d=Math.hypot(dx,dy)||1,k=f.t<.75?900:0;f.vx+=dx/d*k*dt;f.vy+=dy/d*k*dt+(k?0:300*dt);f.vx*=.94;f.vy*=.94;f.x+=f.vx*dt;f.y+=f.vy*dt;if(k&&d<14){f.t=0;if(f.k=='c')dunSfx('co')}}}
  D.en=D.en.filter(e=>!e.dead);D.sh=D.sh.filter(s=>!s.dead);D.eb=D.eb.filter(b=>!b.dead);D.pk=D.pk.filter(h=>!h.dead);D.br=D.br.filter(b=>!b.dead);D.fx=D.fx.filter(f=>f.t>0);if(D.tg&&D.tg.dead)D.tg=null;
  if(D.w2.length&&D.en.length<=1){D.w2.forEach(k=>dunSpawn(D,k,false,H*.75,1));D.w2=[];D.ban={t:1.2,txt:'Seconda ondata!'}}
  if(!D.clear&&!D.en.length&&!D.w2.length&&!(D.rvn>0)&&!(D.inc&&!D.inc.end)&&!(D.ms&&!D.ms.end)){D.clear=true;D.eb=[];D.wv=[];D.mt=[];D.sm=.35;dunSfx('clr');D.doors.forEach(d=>dunPart(D,d.x,WT,'#ffc933',12,150));if(D.boss){const hq=D.ui&&(D.hv||[]).length<3;if(hq)D.hvq=1;P.hp=Math.min(P.max,P.hp+P.max*.35);if(!hq)D.pend++;D.fk=Math.min(3,D.fk+1)}else if(D.kind=='elite')D.pend++;else if(D.kind=='orda'||D.kind=='totem')D.it=D.it.concat([{k:'chest',rare:Math.random()<.5?1:0,x:Math.max(50,Math.min(DW-50,P.x+(P.x<DW/2?90:-90))),y:Math.max(WT+60,Math.min(H-WB-60,P.y))}].filter(i=>(i.y=[0,40,-40,80,-80,120,-120].map(o=>i.y+o).find(y=>y>WT+50&&y<H-WB-40&&!dunIn(i.x,y,D.obs.concat(D.pit),24))||i.y,true)))}
  for(const it of D.it){if(it.cd>0)it.cd-=dt;if(!it.used&&D.fall<=0&&Math.hypot(it.x-P.x,it.y-P.y)<26)dunUse(D,it)}
  if(D.loot.length&&!D.dead&&!D.fx.some(f=>f.k=='dd'&&f.e.k=='boss')){D.pause=true;return}
  if(D.pend>0&&!D.pick&&!D.dead&&!D.fx.some(f=>f.k=='dd'&&f.e.k=='boss')){D.pick=dunPerks(P);D.pause=true}
}
/* Bottino: wear=true lo indossi subito, altrimenti va in borsa */
function dunFlask(D){const P=D.p,hl=(P.hl||1)*dCorHl(D);if(dMld(D,'sete')){dunSay(D,P.x,P.y-30,'Maledetto: niente cure','#ff8fa6');return false}if(!(D.fk>0)||D.pause||D.dead||P.hp>=P.max)return false;D.fk--;P.hp=Math.min(P.max,P.hp+P.max*.4*hl);D.fx.push({k:'rg',x:P.x,y:P.y,r:52,t:.4,c:'#4ff0a8'});dunPart(D,P.x,P.y,'#4ff0a8',18,130);dunSay(D,P.x,P.y-30,'+'+Math.round(40*hl)+'% ❤️','#4ff0a8');dunSfx('lv');return true}
function dunLoot(D,wear){const it=D.loot.shift(),M=D.meta,P=D.p;M.gear=M.gear||{};M.bag=M.bag||[];M.ar=M.ar||{};M.sx=M.sx||{};if(!it)return;
  if(it.ar){M.ar=M.ar||{};M.ar[it.ar]=Math.min(5,(M.ar[it.ar]||0)+1);if(wear||M.arw==it.ar||!M.arw){M.arw=it.ar;P.ar=it.ar;P.arl=M.ar[it.ar];P.art=0}}
  else if(wear){const old=M.gear[it.s];M.gear[it.s]=it;if(old)M.bag.unshift(old);const N=dunRebuild(D,1);D.fx.push({k:'rg',x:N.x,y:N.y,r:60,t:.4,c:DGQ[it.q][1]})}
  else M.bag.unshift(it);while(M.bag.length>18){const w=M.bag.reduce((a,b)=>dunGV(b)<dunGV(a)?b:a);M.bag.splice(M.bag.indexOf(w),1);M.coins+=dunGC(w)}
  if(!D.loot.length&&!D.pick)D.pause=false;return it}
function dunTake(D,i){const k=D.pick[i],P=D.p,q=dunRar(D)[i]||0;for(let j=0;j<=q;j++){DPK[k][3](P);P.pk.push(k)}if(DPK[k][5]&&P.evo&&k=='w_'+P.evo){D.fx.push({k:'nv',x:P.x,y:P.y,r:150,t:.7,c:'#ffd24a'});dunSay(D,P.x,P.y-38,DPK[k][1]+'!','#ffd24a');D.shake=.5;const st=(D.meta||{}).st;if(st)st.evo=(st.evo||0)+1}D.fx.push({k:'rg',x:P.x,y:P.y,r:60,t:.4,c:'#ffc933'});D.pend--;D.pick=D.pend>0?dunPerks(P):null;if(!D.pick&&!D.loot.length)D.pause=false;return k}

/* ---------- Menu, partita e salvataggio ---------- */
let DN=null;
function dunMeta(){if(!S.dun)S.dun={coins:0,up:{},best:0,run:null,w:'spada'};const M=S.dun;M.wx=M.wx||{};M.st=M.st||{kills:0,boss:0,elite:0,cmb:0};M.ac=M.ac||{};
  if(M.up&&Object.keys(M.up).length){for(const k in M.up)for(let i=0;i<M.up[k];i++)M.coins+=dunUpP(i);M.rf=1}M.up={}; // le vecchie migliorie sono diventate statistiche: monete restituite
  M.gear=M.gear||{};M.bag=M.bag||[];M.ar=M.ar||{};M.sx=M.sx||{};M.lv=M.lv||1;M.xp=M.xp||0;M.sp=M.sp||{};M.own=M.own||{spada:1,arco:1};M.els=M.els||{fuoco:1,gelo:1};M.el=M.el||['fuoco','gelo'];for(const k in DWP)if(DWP[k].unl&&M.best>=DWP[k].unl)M.own[k]=1;dunMig(M);return M}
/* Imprese: traguardi che pagano monete, una volta sola */
const DAC=[['r5','🕯️','Arriva alla stanza 5',M=>M.best>=5,30],['r10','⛏️','Arriva alla stanza 10',M=>M.best>=10,60],['r20','🕳️','Arriva alla stanza 20',M=>M.best>=20,150],['r30','🌌','Arriva alla stanza 30',M=>M.best>=30,300],
 ['k100','☠️','Sconfiggi 100 nemici',M=>M.st.kills>=100,40],['k500','💀','Sconfiggi 500 nemici',M=>M.st.kills>=500,120],['k2000','⚰️','Sconfiggi 2000 nemici',M=>M.st.kills>=2000,300],
 ['b3','👹','Batti 3 boss',M=>M.st.boss>=3,60],['evo','🌠','Porta un\'arma alla forma finale',M=>(M.st.evo||0)>=1,120],['patt','📜','Firma 5 patti del Conte',M=>(M.st.pat||0)>=5,150],['gi3','🔗','Batti un guardiano con 3 giuramenti',M=>(M.st.gi3||0)>=1,300],['inc','🕯️','Esci vivo da 3 incubi',M=>(M.st.inc||0)>=3,100],['pag','📜','Trova tutte le 15 pagine del Diario',M=>dLoN(M)>=15,400],['b10','🐉','Batti 10 boss',M=>M.st.boss>=10,200],['e10','👑','Batti 10 nemici d\'élite',M=>M.st.elite>=10,80],['c15','🔥','Fai una combo da 15',M=>M.st.cmb>=15,50],['w5','🎖️','Porta un\'arma alla maestria 5',M=>Object.keys(DWP).some(w=>dunWL(M,w)>=5),100]];
function dunAcCheck(M){const n=[];DAC.forEach(a=>{if(!M.ac[a[0]]&&a[3](M)){M.ac[a[0]]=1;M.coins+=a[4];n.push(a)}});return n}
function dunStats(D){const M=dunMeta(),s=M.st;M.xp+=(D.hx||0)-(D.hxb||0);D.hxb=D.hx||0;while(M.xp>=dunHN(M.lv)){M.xp-=dunHN(M.lv);M.lv++;D.lvup=(D.lvup||0)+1}s.kills+=D.kills-(D.kb||0);D.kb=D.kills;s.boss+=D.bk;D.bk=0;s.elite+=D.ek;D.ek=0;s.cmb=Math.max(s.cmb,D.best);return dunAcCheck(M)}
function dunSt(k){const M=dunMeta();if(dunPts(M)<=0)return;M.sp[k]=(M.sp[k]||0)+1;save();beep(880,.06,.1,'triangle');dunMenu(1)}
function dunWp(k){const M=dunMeta(),X=DWP[k];if(!M.own[k]){if(M.coins<X.price)return toast('Servono '+X.price+' monete');M.coins-=X.price;M.own[k]=1;tune([523,784,1047])}M.w=k;save();dunMenu(1)}
function dunEl(k){const M=dunMeta(),E=DEL[k];if(M.els[k])return;if(M.coins<E.price)return toast('Servono '+E.price+' monete');M.coins-=E.price;M.els[k]=1;tune([523,784,1047]);save();dunMenu(1);toast(E.e+' '+E.t+' sbloccato')}
function dunBank(D){const M=dunMeta();for(const k in D.es){M.es[k]=(M.es[k]||0)+D.es[k]}D.es={};M.coins+=D.coins-D.banked;D.banked=D.coins}
function dunPlay(resume,fl){fl=fl||0;
  stopAll();ac();if(typeof wake=='function')wake();const M=dunMeta();if(!resume||!M.run)M.run={gi:Object.keys(M.gi||{}),n:1+fl*5,hp:null,w:M.w,lv:1+fl*3,xp:0,pk:[],pend:fl*3+dBoL(M,'taverna')},dunNumGo(M);save();
  screen({top:{title:'🗡️ Sotterranei'},nobar:true,body:`<div class="dwrap" id="dw"><div class="dstage"><canvas id="dc"></canvas><button id="da" class="${dunOp('man')?'sx':''}" aria-label="Attacca: tieni premuto per il colpo caricato">⚔️</button><button id="dk" class="${dunOp('man')?'sx':''}" aria-label="Abilità del compagno" hidden></button><div class="dpick" id="dp" hidden></div></div><div class="dbar ${dunOp('man')?'man':''}"><button class="dmb" id="df" aria-label="Fiaschetta" data-l="Cura">🧪<i></i></button><div><button class="ddash dult dsb" id="ds" aria-label="Magia 1" data-l="Magia 1">🔮</button><button class="ddash dult dsb" id="d2" aria-label="Magia 2" data-l="Magia 2">🔮</button><button class="ddash dult" id="du" aria-label="Abilità speciale" data-l="Abilità">⚡</button><button class="ddash" id="dd" aria-label="Scatto" data-l="${DSC[M.scat||'ombra'][1]}" style="--dc:${DSC[M.scat||'ombra'][3]}">${DSC[M.scat||'ombra'][0]}</button></div></div></div>`});
  const cv=$('#dc'),cw=Math.min($('#dw').clientWidth||VW,460),s0=cw/VW,H=Math.round(Math.max(400,Math.min((window.innerHeight||760)-178,cw*1.85))/s0),dpr=Math.min(2,window.devicePixelRatio||1);
  cv.style.width=cw+'px';cv.style.height=H*s0+'px';cv.width=Math.round(cw*dpr);cv.height=Math.round(H*s0*dpr);
  const D=dunNew(M,M.run,H);D.s0=s0;D.s=D.s1=s0*dpr;D.cx=cv.getContext&&cv.getContext('2d');if(DRES<1)dunRes(D,DRES);DN=D;G=D;{const L=dLo(M);if(!L.i){L.i=1;dunTell(D,{e:'⚰️',t:DINTRO[0],b:DINTRO[1]})}}if(M.run.pend){D.pend=M.run.pend;M.run.pend=0}
  const pad=$('#dw'),pos=e=>{const b=cv.getBoundingClientRect();return [(e.clientX-b.left)/s0,(e.clientY-b.top)/s0]};
  pad.addEventListener('pointerdown',e=>{if(e.target.closest('#dd,#du,#ds,#d2,#df,#dp,#da,#dk'))return;e.preventDefault();if(D.joy)return;const [x,y]=pos(e);D.joy={id:e.pointerId,ox:x,oy:y,x,y,x0:x,y0:y,t0:performance.now()};try{pad.setPointerCapture(e.pointerId)}catch(_){}});
  pad.addEventListener('pointermove',e=>{const j=D.joy;if(!j||e.pointerId!==j.id)return;const [x,y]=pos(e);j.x=x;j.y=y;let dx=x-j.ox,dy=y-j.oy;const d=Math.hypot(dx,dy);if(d>42){j.ox+=dx/d*(d-42);j.oy+=dy/d*(d-42);dx=x-j.ox;dy=y-j.oy}D.jx=dx/25;D.jy=dy/25});
  const up=e=>{if(D.joy&&e.pointerId===D.joy.id){const j=D.joy;if(performance.now()-j.t0<260&&Math.hypot(j.x-j.x0,j.y-j.y0)<9){const wx=j.x0/(D.Z||1)+(D.cx0||0),wy=j.y0/(D.Z||1)+(D.cy||0);let b=null,bd=46;for(const n of D.en){const d=Math.hypot(n.x-wx,n.y-wy)-n.r*.5;if(d<bd){bd=d;b=n}}if(b){D.lk=D.lk===b?null:b;beep(1200,.04,.06,'square')}}D.joy=null;D.jx=D.jy=0}};['pointerup','pointercancel'].forEach(t=>pad.addEventListener(t,up));
  $('#dk').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();dunCmpAb(D)});
  {const b=$('#da');b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();try{b.setPointerCapture(e.pointerId)}catch(_){}b.classList.add('on');dunAtk(D,1)});for(const t of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,()=>{b.classList.remove('on');dunAtk(D,0)})}
  D.ui=1;D.man=!dunOp('auto');if(!D.hv.length){if(!(M.best>0)&&D.n==1){D.hv=['vortice'];M.run.hv=['vortice']}else D.hvq=1}
  $('#dd').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(!dunDash(D))D.bd=.3});$('#du').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();dunUlt(D)});$('#ds').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(!dunSpell(D)){D.bs=.35;D.bsi=0}});$('#d2').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(!dunSpell(D,1)){D.bs=.35;D.bsi=1}});$('#df').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();dunFlask(D)});
  {const sp=document.querySelector('.top > span');if(sp){const b=document.createElement('button');b.className='ib';b.id='dm';b.textContent='🗺️';b.setAttribute('aria-label','Mappa del piano');b.onclick=()=>{if(!D.pause)dunMapUI(D)};sp.replaceWith(b)}}
  D.dfm=[1,.65,1.3][(dunMeta().op||{}).dif||0];
  const face=()=>[['#ds',0],['#d2',1]].forEach(([q,i])=>{const b=$(q),k=D.p.sp[i];if(!k){b.textContent='＋';b.classList.add('nil');return}b.classList.remove('nil');const E=[...new Set(k.split('+'))],u=E[0];const im=dunSig(k);b.innerHTML=im?`<img src="${im}" alt="">`:E.map(q=>`<i>${DEL[q].e}</i>`).join('');b.dataset.l=DSP[k][0].split(' ')[0];b.classList.toggle('tre',E.length==3);b.style.setProperty('--ec',DEL[u].c)});face();let sp9=D.p.sp.join();
  const K={};const kb=()=>{D.jx=(K.ArrowRight||K.d?1:0)-(K.ArrowLeft||K.a?1:0);D.jy=(K.ArrowDown||K.s?1:0)-(K.ArrowUp||K.w?1:0)};
  window.onkeydown=e=>{if(G!==D)return;if(e.key==' '){e.preventDefault();return dunDash(D)}if(e.key=='j'||e.key=='x'){if(!e.repeat)dunAtk(D,1);return}if(e.key=='c')return dunCmpAb(D);if(e.key=='e'||e.key=='Enter')return dunUlt(D);if(e.key=='q')return dunSpell(D);if(e.key=='r')return dunSpell(D,1);K[e.key]=1;kb()};window.onkeyup=e=>{if(G!==D)return;if(e.key=='j'||e.key=='x')return dunAtk(D,0);K[e.key]=0;kb()};
  RBACK=()=>{if(!D.dead)dunRun('')};{const b=document.querySelector('.top .ib');if(b){b.textContent='⏸';b.setAttribute('aria-label','Pausa')}}
  let last=performance.now(),dcd=false,up0=-1,sp0=-1,sp1=-1;
  const loop=t=>{if(G!==D)return;const dt=Math.max(.001,Math.min(.034,(t-last)/1000));last=t;dunQual(D,t-(D.ft||t));D.ft=t;
    {const c=D.cmp,k=c?DCR[c.k][1]+(c.ab>0?Math.ceil(c.ab):''):'';if(k!==D.ck0){D.ck0=k;const b=$('#dk');if(b){b.hidden=!c;if(c){b.textContent=c.ab>0?Math.ceil(c.ab):DCAB[DCR[c.k][1]][0];b.classList.toggle('cd',c.ab>0)}}}}dunMus(D);if(!D.pause&&!D.dead)dunStep(D,dt);if(!D.pause||!document.querySelector('.drm'))try{dunDraw(D)}catch(e){D.cx.setTransform(1,0,0,1,0,0);D.cx.globalAlpha=1;D.cx.globalCompositeOperation='source-over';if(!D.err){D.err=1;console.error(e)}} // un intoppo nel disegno non deve fermare la partita
    if(D.dead){if(!D.dq){D.dq=.001;D.fade=0;D.ban=null;D.en.forEach(e=>e.tel=0);dunSfx('boom')}D.dq+=dt;D.t+=dt;for(const f of D.fx)f.t-=dt;D.fx=D.fx.filter(f=>f.t>0);if(D.dq>1.7)return dunOver(D);RAF=requestAnimationFrame(loop);return}if(D.next&&D.boss&&(D.loot.length||D.pend>0||D.pick||D.hvq||D.fx.some(f=>f.k=='dd'&&f.e.k=='boss'))){D.next=false;D.p.y=WT+16}else if(D.next){if(D.boss&&!D.day&&D.exd!==D.n){if($('#dp').hidden)dunExUI(D)}else dunAdvance(D)}
    if(D.loot.length&&D.pause&&$('#dp').hidden)dunLootUI(D);else if(D.pick&&$('#dp').hidden)dunPickUI(D);else if(D.sto&&D.sto.length&&$('#dp').hidden&&!document.querySelector('.sheet'))dunTaleUI(D);else if(D.fer&&$('#dp').hidden)dunFerUI(D);else if(D.san&&$('#dp').hidden)dunSanUI(D);else if(D.hvq&&$('#dp').hidden&&!document.querySelector('.sheet')&&!D.fx.some(f=>f.k=='dd'))dunHvUI(D);{const h=(D.n%5==0?'Boss':'Stanza '+D.n)+'|'+Math.floor(D.coins)+(D.rq?' · 💠 '+D.rq:'')+(dCor(D)?' · 🟣 '+Math.round(dCor(D))+'%':'');if(h!==D.hd0){D.hd0=h;const q=document.querySelector('.top .tt'),[a,b]=h.split('|');if(q)q.innerHTML=a+'<small class="dhd">🪙 '+b+(D.n%5?' · 💀 tra '+(5-D.n%5):'')+'</small>'}}if(D.fk!==D.fk0){D.fk0=D.fk;const b=$('#df');b.querySelector('i').textContent=D.fk;b.classList.toggle('nil',!D.fk)}const lw=D.p.hp<D.p.max*.4&&D.fk>0;if(lw!==D.lw0){D.lw0=lw;$('#df').classList.toggle('mix',lw)}const c=D.p.dcd>0&&!(D.p.dxc>0);if(D.p.dxm!==D.dx0){D.dx0=D.p.dxm;$('#dd').classList.toggle('x2',!!D.p.dxm)}if(c!==dcd){dcd=c;$('#dd').classList.toggle('cd',c)}const u=Math.floor(D.p.ult*20);if(u!==up0){up0=u;const b=$('#du');b.style.setProperty('--p',u*5+'%');b.classList.toggle('rdy',u>=20)}const q=Math.floor((1-D.p.scd/D.p.smax)*20);if(q!==sp0){sp0=q;const b=$('#ds');b.style.setProperty('--p',q*5+'%');b.classList.toggle('rdy',q>=20)}
    const q2=Math.floor((1-D.p.sc2/D.p.sm2)*20);if(q2!==sp1){sp1=q2;const b=$('#d2');b.style.setProperty('--p',q2*5+'%');b.classList.toggle('rdy',q2>=20&&!!D.p.sp[1])}if(D.p.sp.join()!==sp9){sp9=D.p.sp.join();face()}const mx=!!(D.lcs&&D.t-D.lcs.t<2.6);if(mx!==D.mxo){D.mxo=mx;$('#ds').classList.toggle('mix',mx&&D.lcs.slot==1);$('#d2').classList.toggle('mix',mx&&D.lcs.slot==0)}
    RAF=requestAnimationFrame(loop)};
  RAF=requestAnimationFrame(loop);
}
function dunPickUI(D){const el=$('#dp');if(!el||!D.pick)return;dunSfx('lv');
  el.innerHTML=`<h2>${D.clear&&D.boss?'🎁 Premio del boss':D.clear&&D.kind=='elite'&&!D.en.length&&D.pend<=1?'👑 Premio d\'élite':'⬆️ Livello '+D.p.lv}</h2><p class="muted">Scegli un talento</p>${dunCards(D)}${dunRrN(D)?`<button class="btn sec rrb" onclick="dunRr()">📚 Cambia carte (${dunRrN(D)})</button>`:''}`;el._t=Date.now();el.hidden=false}
function dunTakeUI(i){const D=DN;if(!D||!D.pick)return;if(Date.now()-($('#dp')._t||0)<380)return; // niente scelte per sbaglio mentre stavi muovendo l'eroe
  dunTake(D,i);const el=$('#dp');el.hidden=true;D.joy=null;D.jx=D.jy=0;if(D.loot.length)dunLootUI(D);else if(D.pick)dunPickUI(D)}
/* scheda di un pezzo: nome, rarità, bonus */
const dunGHtml=g=>`<b class="re">${dunGIco(g)}</b><span><strong style="color:${DGQ[g.q][1]}">${g.n}</strong><small>${DGQ[g.q][0]} ${g.u?' +'+g.u:''} · ${g.a.map(a=>dunGT(a,g)).join(' · ')}${g.p?`<br>✨ <b>${DGP[g.p][0]}</b>: ${DGP[g.p][1]}`:''}${g.t?`<br>${DSE[g.t][1]} Set ${DSE[g.t][0]}`:''}</small></span>`;
const dunAHtml=(k,l)=>`<b class="re">${DAR[k][0]}</b><span><strong style="color:#ffb52e">${DAR[k][1]}${l?' · grado '+l:''}</strong><small>${DAR[k][2]}</small></span>`;
function dunLootUI(D){const el=$('#dp'),it=D.loot[0];if(!el||!it)return;if(it.ar){dunSfx('lv');D.joy=null;D.jx=D.jy=0;const M=D.meta,l=(M.ar||{})[it.ar]||0,c=M.arw;el.innerHTML=`<h2>🏺 ${l?'Artefatto potenziato':'Artefatto!'}</h2><div class="dgi" style="--rc:#ffb52e">${dunAHtml(it.ar,Math.min(5,l+1))}</div>${c&&c!=it.ar?`<p class="muted">Ora porti</p><div class="dgi old" style="--rc:#ffb52e">${dunAHtml(c,M.ar[c])}</div>`:''}<button class="btn" onclick="dunLootDo(1)">${c==it.ar?'Continua':'Porta con te'}</button>${c&&c!=it.ar?'<button class="btn sec" onclick="dunLootDo(0)">Tieni quello che hai</button>':''}`;el.hidden=false;return}const cur=(D.meta.gear||{})[it.s],up=dunGV(it)>dunGV(cur);dunSfx('lv');D.joy=null;D.jx=D.jy=0;
  el._t=Date.now();if(!it.sn){it.sn=1;if(!DMUTE&&typeof tune=='function')tune([392,494,587,784,988,1175].slice(0,it.q+3));if(it.q==3)vib([40,40,120])}el.innerHTML=`<div class="lrv q${it.q}" style="--rc:${DGQ[it.q][1]}"><i></i><b>${dunGIco(it)}</b>${D.tris?'<em>Tris!</em>':''}</div><h2>${it.q==3?'🌟 Leggendario!':'Hai trovato '+(it.s=='corazza'?'una corazza':it.s=='elmo'?'un elmo':it.s=='anello'?'un anello':'un amuleto')}</h2>${dunLootCard(D,it)}<button class="btn ${up?'':'sec'}" onclick="dunLootDo(1)">Indossa</button><button class="btn ${up?'sec':''}" onclick="dunLootDo(0)">Metti in borsa</button>`;el.hidden=false}
function dunLootDo(w){const D=DN;if(!D||!D.loot.length||Date.now()-($('#dp')._t||0)<650)return;dunLoot(D,!!w);const M=dunMeta();if(M.run){M.run.k='lotta';M.run.hp=D.p.hp}save();$('#dp').hidden=true;if(D.loot.length)dunLootUI(D);else if(D.pick)dunPickUI(D)}
function dunAdvance(D){const M=dunMeta(),P=D.p,b0=M.best;dunBank(D);M.best=Math.max(M.best,D.n);dunDayHit(D,D.n);soloRecord('cripta',D.n);dunCodHit(D,D.n);if(!DPEACE[D.kind])M.wx[P.w]=(M.wx[P.w]||0)+1;const ac=dunStats(D);D.n++;M.run={hv:D.hv,rq:D.rq,mal:D.mal,dsc:D.dsc,rr:D.rr,gbd:D.gbd,nms:D.nms,cor:D.cor,sig:D.sig,an:D.an,anf:D.anf,mld:D.mld,cod:D.cod,gi:D.gi,day:D.day,fk:D.fk,map:D.map,mi:D.mi,el:D.rel||undefined,fen:D.fen,n:D.n,hp:P.hp,w:P.w,lv:P.lv,xp:P.xp,pk:P.pk.slice(),k:D.nk};save();if(ac.length&&typeof toast=='function')toast('🏅 Impresa: '+ac.map(a=>a[2]).join(', ')+' · +'+ac.reduce((t,a)=>t+a[4],0)+' 🪙');
  const nw=Object.keys(DWP).find(k=>DWP[k].unl&&!M.own[k]&&DWP[k].unl<=M.best);if(nw){M.own[nw]=1;save();if(typeof toast=='function')toast('Arma in regalo: '+DWP[nw].e+' '+DWP[nw].t)}if(D.lvup){if(typeof toast=='function')toast('⬆️ Eroe al livello '+M.lv+': punti statistica da assegnare');D.lvup=0}dunRoom(D);M.run.map=D.map;M.run.mi=D.mi;save();if(D.n==6&&D.meta&&!D.meta.mpv&&typeof dunMapUI=='function'){D.meta.mpv=1;dunMapUI(D,1)}}
function dunOver(D){
  stopAll();const M=dunMeta(),n=D.n-1,tano=dunTano(M,D);{const g=(D.gi||[]).length;if(g){M.gir=M.gir||{};M.gir[g]=Math.max(M.gir[g]||0,D.n)}}dunBank(D);M.best=Math.max(M.best,n);const ac=dunStats(D),[rk,rt]=dunRqEnd(M,D,0),nem=(D.lost=rt-rk,0)||dunNemDie(M,D);dunWsEnd(M,D);dunNumEnd(M,D,0);M.run=null;save();DN=null;const sum=dunSumH(M,D);
  tune([392,330,262]);vib([80,50,120]);
  screen({top:{title:'🗡️ Sotterranei'},body:`<div class="center"><div class="logo">🪦</div><h1>Sei caduto alla stanza <span>${D.n}</span></h1><div class="bigscore">${n}<small>stanze superate</small></div>
    <p class="sub">Livello ${D.p.lv} · ${D.kills} nemici · combo migliore ×${D.best} · 🪙 ${Math.floor(D.coins)} monete</p><p class="muted">Record: ${M.best} stanze. Eroe al livello ${M.lv}${dunPts(M)?': hai '+dunPts(M)+' punti da assegnare':''}.</p>${nem?`<p class="nemb">☠️ ${nem}</p>`:''}${rt?`<p class="sub">💠 Hai salvato ${rk} reliquie su ${rt}</p>`:''}<p class="becco">${tano}</p></div>${sum}${D.day?'':dunSteps(M,D)}${ac.map(a=>`<section class="card"><b>🏅 Impresa: ${a[2]}</b><p class="muted" style="margin:4px 0 0">+${a[4]} 🪙</p></section>`).join('')}`,
   foot:`<button class="btn big" onclick="${D.cod?`dunCodGo('${D.cod}')`:D.day==dDay()?'dunDayGo()':'dunPlay()'}">🔁 Riprova${D.day?' la sfida':''}</button><button class="btn sec" onclick="dunMenu()">Eroe, armi e magie</button>`});RBACK=dunMenu;
}
