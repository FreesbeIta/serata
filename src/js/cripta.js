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
const DW=360,WM=10,DG=34,WT=34,WB=38; // larghezza logica, spessore muri, mezza porta, muro di fondo, fascia in basso con le barre
const dR=(a,b)=>a+Math.random()*(b-a);
/* Armi. k = tipo di attacco: arc (fendente), thrust (affondo), slam (schianto), shot (proiettili).
   cls decide l'abilità speciale: m mischia, r tiro, g magia, t lancio. */
const DWP={
 spada:{e:'⚔️',t:'Spada',d:'Fendente ad arco su chi ti sta vicino.',cd:.42,dmg:1.55,k:'arc',melee:1,rng:64,half:1.25,col:'#7c5cff',cls:'m',price:0},
 lancia:{e:'🔱',t:'Lancia',d:'Affondo lungo e sottile: trapassa tutti quelli in fila.',cd:.5,dmg:1.25,k:'thrust',melee:1,rng:104,col:'#2f8fd0',cls:'m',price:120},
 martello:{e:'🔨',t:'Martello',d:'Lento ma devastante: uno schianto ad area che stordisce.',cd:1,dmg:2.3,k:'slam',melee:1,rng:78,col:'#b0562f',cls:'m',price:160},
 frusta:{e:'➰',t:'Frusta',d:'Lunghissima e veloce: danni bassi, ma rallenta chi tocca.',cd:.36,dmg:.7,k:'arc',melee:1,rng:104,half:.75,slow:1,col:'#c9963a',cls:'m',price:280},
 falce:{e:'🌙',t:'Falce',d:'Mieti tutto intorno a te e rubi vita a ogni colpo.',cd:.8,dmg:1.7,k:'arc',melee:1,rng:72,half:3.2,leech:.6,col:'#8e3fb0',cls:'m',price:500},
 arco:{e:'🏹',t:'Arco',d:'Frecce veloci e lontane. Tira solo quando ti fermi.',cd:.48,dmg:1,k:'shot',sp:430,still:1,col:'#2f9d6c',cls:'r',price:0},
 pugnali:{e:'🗡️',t:'Pugnali',d:'Tre lame a ventaglio, velocissime ma a corto raggio. Critici +10%.',cd:.3,dmg:.42,k:'shot',sp:420,n:3,spread:.2,life:.42,crit:.1,pr:4,col:'#3aa7a0',cls:'r',price:80},
 balestra:{e:'🎯',t:'Balestra',d:'Dardi pesanti che trapassano tre nemici. Lenta, solo da fermo.',cd:.85,dmg:2.9,k:'shot',sp:540,still:1,pierce:2,pr:6,col:'#5d6b8a',cls:'r',price:200},
 bastone:{e:'🪄',t:'Bastone',d:'Sfere lente che attraversano tutti i nemici.',cd:.8,dmg:1.45,k:'shot',sp:210,pierce:99,pr:9,col:'#3a7bd5',cls:'g',price:240,unl:8},
 tomo:{e:'📖',t:'Tomo',d:'Due dardi magici che inseguono il bersaglio da soli.',cd:.8,dmg:.8,k:'shot',sp:200,n:2,spread:.9,home:1,life:3,pr:6,col:'#b0489a',cls:'g',price:320},
 ascia:{e:'🪓',t:'Ascia',d:'La lanci e torna indietro: colpisce due volte. Solo da fermo.',cd:1.1,dmg:.78,k:'shot',sp:330,boom:1,still:1,pr:11,col:'#c0563a',cls:'t',price:360,unl:15},
 bombe:{e:'💣',t:'Bombe',d:'Le lanci sul nemico ed esplodono ad area.',cd:1.1,dmg:2,k:'shot',lob:1,sp:0,col:'#566070',cls:'t',price:420}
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
 'fulmine+fulmine':['Tempesta di fulmini','Sette fulmini cadono sui nemici, uno dopo l\'altro',7,(D,P,t,pw)=>{for(let i=0;i<7;i++)D.sq.push({t:i*.13,f:()=>{const L=dunNear(D,P.x,P.y,999);if(!L.length)return;const e=pick(L);D.fx.push({k:'lt',x:e.x,y:e.y,t:.22});D.shake=Math.max(D.shake,.15);dunSfx('zap');dunHit(D,e,pw(2.6),0)}})}],
 'veleno+veleno':['Nube tossica','Una nube velenosa resta a terra e consuma chi ci entra',8,(D,P,t)=>dunZone(D,t?t.x:P.x,t?t.y:P.y,95,6,1.7,'veleno')],
 'fuoco+gelo':['Scoppio di vapore','Un\'onda che ferisce, respinge i nemici e cancella i proiettili',6,(D,P,t,pw)=>{D.fx.push({k:'rg',x:P.x,y:P.y,r:150,t:.45,c:'#fff'},{k:'bo',x:P.x,y:P.y,r:95,t:.38,c:'vap'});P.inv=Math.max(P.inv,.6);D.eb=D.eb.filter(b=>Math.hypot(b.x-P.x,b.y-P.y)>150);
   for(const e of dunNear(D,P.x,P.y,145)){const a=Math.atan2(e.y-P.y,e.x-P.x);if(e.k!='boss'){e.x+=Math.cos(a)*55;e.y+=Math.sin(a)*55;e.frz=.4}dunHit(D,e,pw(3.5),a)}}],
 'fulmine+fuoco':['Raggio al plasma','Un raggio che trapassa e brucia tutto ciò che incontra',6,(D,P,t,pw)=>{const a=t?Math.atan2(t.y-P.y,t.x-P.x):Math.atan2(P.fy,P.fx),cx=Math.cos(a),cy=Math.sin(a);P.aa=a;D.fx.push({k:'bm',x:P.x,y:P.y,cx,cy,t:.32,c:'#ffb347'});D.shake=.4;
   for(const e of dunNear(D,P.x,P.y,999)){const px=e.x-P.x,py=e.y-P.y;if(px*cx+py*cy>0&&Math.abs(px*cy-py*cx)<16+e.r){e.burn=3;dunHit(D,e,pw(6.5),a)}}}],
 'fuoco+veleno':['Fuoco greco','Tre pozze ardenti e tossiche sotto i nemici più vicini',8,(D,P,t,pw)=>{const L=dunNear(D,P.x,P.y,999).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y)).slice(0,3);if(!L.length)L.push({x:P.x+P.fx*80,y:P.y+P.fy*80});
   L.forEach((e,i)=>D.lob.push({x:P.x,y:P.y,tx:e.x,ty:e.y,t:.4+i*.08,T:.4+i*.08,r:40,dmg:pw(1.5),k:'bomb',zone:['greco',48,5,2]}))}],
 'fulmine+gelo':['Schegge folgoranti','Sei schegge di ghiaccio inseguono i nemici e li rallentano',6,(D,P,t,pw)=>{for(let i=0;i<6;i++){const a=i*1.047;D.sh.push({x:P.x,y:P.y,vx:Math.cos(a)*230,vy:Math.sin(a)*230,r:6,dmg:pw(1.7),pierce:0,bnc:0,life:3,hit:[],boom:0,home:1,ice:1,a,w:'scheggia'})}}],
 'gelo+veleno':['Gelo putrido','Tutti i nemici della stanza vengono rallentati e avvelenati',9,(D,P,t,pw)=>{D.fx.push({k:'nv',x:P.x,y:P.y,r:380,t:.6,c:'#8be04e'});for(const e of dunNear(D,P.x,P.y,999)){if(e.k!='boss')e.slow=4.5;e.poi=5;e.pt=5;dunHit(D,e,pw(1.5),0)}}],
 'fulmine+veleno':['Contagio','Una scarica salta di nemico in nemico e li avvelena tutti',7,(D,P,t,pw)=>{let from=P;const done=[];for(let i=0;i<10;i++){let n=null,bd=i?170:400;for(const e of dunNear(D,from.x,from.y,bd)){if(done.includes(e))continue;const d=Math.hypot(e.x-from.x,e.y-from.y);if(d<bd){bd=d;n=e}}if(!n)break;
   D.fx.push({k:'z',x:from.x,y:from.y,x2:n.x,y2:n.y,t:.3,c:'#8be04e'});done.push(n);n.poi=Math.min(5,(n.poi||0)+3);n.pt=4;dunHit(D,n,pw(2.2),0);from=n}dunSfx('zap')}]
};
function dunSpell(D){const P=D.p;if(P.scd>0||D.pause||D.dead||D.fall>0)return false;const S=DSP[dunSK(P.el[0],P.el[1])];let t=null,bd=1e9;for(const e of dunNear(D,P.x,P.y,999)){const d=Math.hypot(e.x-P.x,e.y-P.y);if(d<bd){bd=d;t=e}}
  P.scd=P.smax=S[2]/P.cdr;P.rc=1;D.fx.push({k:'rg',x:P.x,y:P.y,r:44,t:.3,c:DEL[P.el[0]].c},{k:'rg',x:P.x,y:P.y,r:60,t:.4,c:DEL[P.el[1]].c});dunSfx('ult');S[3](D,P,t,m=>10*m*P.dm*P.mg);return true}
/* Statistiche dell'eroe: 2 punti per livello, restano per sempre */
const DST={f:['💪','Forza','+4% danni delle armi'],a:['🦶','Agilità','+2% velocità d\'attacco, +0,8% movimento'],v:['❤️','Vigore','+8 vita, +0,5% difesa'],m:['🔮','Arcano','+6% danni delle magie, +3% ricarica di magia e abilità'],l:['🍀','Fortuna','+1,5% critico, +3% monete']};
const dunHN=l=>Math.round(30*Math.pow(l,1.45)),dunPts=M=>(M.lv-1)*2-Object.values(M.sp||{}).reduce((a,b)=>a+b,0);
const DEN={
 ratto:{e:'🐀',ai:'chase',r:11,hp:20,spd:78,dmg:9,xp:4,c:1,from:1,cost:1,col:'#b9a58c'},
 pipi:{e:'🦇',ai:'weave',r:10,hp:12,spd:118,dmg:7,xp:4,c:1,from:2,cost:1,fly:1,col:'#8a6bd1'},
 schel:{e:'💀',ai:'shoot',r:12,hp:24,spd:60,dmg:8,xp:6,c:2,from:3,cost:2,col:'#e8e8e8'},
 fungo:{e:'🍄',ai:'ring',r:13,hp:34,spd:0,dmg:8,xp:6,c:2,from:5,cost:2,col:'#ff6b6b'},
 cing:{e:'🐗',ai:'charge',r:14,hp:42,spd:55,dmg:15,xp:8,c:2,from:7,cost:3,col:'#a8713a'},
 ragno:{e:'🕷️',ai:'chase',r:13,hp:30,spd:70,dmg:9,xp:6,c:2,from:9,cost:2,col:'#777'},
 ragnetto:{e:'🕷️',ai:'chase',r:7,hp:8,spd:105,dmg:5,xp:1,c:0,from:99,cost:1,col:'#777'},
 fanta:{e:'👻',ai:'chase',r:13,hp:40,spd:52,dmg:11,xp:8,c:2,from:12,cost:3,fly:1,col:'#cfe8ff'},
 mago:{e:'🧙',ai:'tele',r:12,hp:30,spd:0,dmg:9,xp:9,c:3,from:14,cost:3,col:'#b388ff'},
 bomba:{e:'💣',ai:'bomb',r:11,hp:16,spd:112,dmg:10,xp:5,c:1,from:6,cost:2,col:'#ff9f1c'},
 occhio:{e:'👁️',ai:'laser',r:12,hp:26,spd:40,dmg:10,xp:8,c:2,from:11,cost:3,col:'#ff5a7d'}
};
const DBS=[['👹','L\'Orco',['charge','ring','aim3']],['🐙','Il Kraken',['spiral','spawn','ring']],['🐉','Il Drago',['aim3','spiral','charge','ring']],['🧛','Il Conte',['spawn','aim3','ring','spiral']]];
const DBIO=[['#241c3f','#3a2f5e','#5a4a96'],['#1d2a3f','#2c4563','#4a78a6'],['#1f3326','#2f5a3a','#4f9460'],['#3a1d1d','#6b2a2a','#a64a3a'],['#33203f','#5b2f7a','#9a55c9']];
const DHP0=1,DGROW=.13,DGROW2=1.075; // crescita vita nemici: tarata con tools/bilancia_cripta.js
const dunHpS=n=>DHP0*(1+DGROW*(n-1))*Math.pow(DGROW2,n-1),dunDmS=n=>(1+.045*(n-1))*Math.pow(1.022,n-1),dunNeed=l=>Math.round(12+l*8+l*l*.9);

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
 scatto:['💨','Scatto pronto','Lo scatto si ricarica il 30% più in fretta',P=>P.dmax*=.7,P=>P.dmax>1.3],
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

/* ---------- Costruzione di eroe, nemici e stanza ---------- */
/* Maestria: ogni arma migliora usandola, +3% danni per grado fino a 10 */
const dunWL=(M,w)=>Math.min(10,Math.floor(Math.sqrt(((M.wx||{})[w]||0)/2)));
function dunP(meta,w,pk){
  const g=k=>(meta.sp||{})[k]||0,W=DWP[w],el=meta.el||['fuoco','gelo'],P={w,el,x:DW/2,y:0,r:12,fx:0,fy:-1,aa:-1.57,max:100+8*g('v'),dm:(1+.04*g('f'))*(1+.03*dunWL(meta,w)),as:1+.02*g('a'),spd:150*(1+Math.min(.2,.008*g('a'))),multi:0,pierce:0,bnc:0,
    crit:.05+.015*g('l')+(W.crit||0),vamp:0,orb:0,burn:0,ice:0,pois:0,chain:0,dmax:2.4,arm:Math.min(.3,.005*g('v')),area:1,coin:1+.03*g('l'),mg:1+.06*g('m'),cdr:1+.03*g('m'),ug:1+.03*g('m'),scd:1.5,smax:1.5,
    dash:0,dcd:0,inv:0,acd:.4,lv:1,xp:0,pk:[],ult:0,expl:0,hc:0,dashd:0,did:0,sh:0,shm:0,sht:0,fury:0,wk:0,rc:0};
  if(el[0]=='fuoco')P.burn=.3;else if(el[0]=='gelo')P.ice=1;else if(el[0]=='fulmine')P.chain=1;else P.pois=1;
  if(dunWL(meta,w)>=5){DEVO[w][2](P);P.evo=1}
  P.hp=P.max;P.hpv=P.max;(pk||[]).forEach(k=>{if(DPK[k]){DPK[k][3](P);P.pk.push(k)}});return P;
}
function dunPerks(P){return shuf(Object.keys(DPK).filter(k=>!DPK[k][4]||DPK[k][4](P))).slice(0,3)}
function dunMk(D,k,x,y,el){const T=DEN[k],hp=Math.round(T.hp*dunHpS(D.n)*(el?2.3:1));return {k,ai:T.ai,e:T.e,el,x,y,r:T.r*(el?1.25:1),hp,max:hp,spd:T.spd,dmg:T.dmg*dunDmS(D.n)*(el?1.2:1),t:dR(.9,2.2),st:0,sp:.7,fl:0,slow:0,burn:0,ph:Math.random()*6,fly:T.fly}}
const dunIn=(x,y,obs,pad)=>obs.some(b=>x>b[0]-pad&&x<b[0]+b[2]+pad&&y>b[1]-pad&&y<b[1]+b[3]+pad);
function dunPush(o,obs){let hit=null;for(const b of obs){const cx=Math.max(b[0],Math.min(o.x,b[0]+b[2])),cy=Math.max(b[1],Math.min(o.y,b[1]+b[3])),dx=o.x-cx,dy=o.y-cy,d=Math.hypot(dx,dy);
  if(d<o.r){if(d>.01){o.x=cx+dx/d*o.r;o.y=cy+dy/d*o.r}else o.y=b[1]-o.r;hit=b}}return hit}
function dunLos(a,b,obs){const dx=b.x-a.x,dy=b.y-a.y,n=Math.ceil(Math.hypot(dx,dy)/12);for(let i=1;i<n;i++)if(dunIn(a.x+dx*i/n,a.y+dy*i/n,obs,2))return false;return true}
function dunRoom(D){
  const H=D.H,P=D.p,n=D.n,boss=n%5==0;
  const T=[[],[[70,H*.38,44,44],[DW-114,H*.38,44,44]],[[DW/2-55,H*.42,110,30]],[[60,H*.26,40,40],[DW-100,H*.26,40,40],[60,H*.56,40,40],[DW-100,H*.56,40,40]],[[40,H*.44,90,26],[DW-130,H*.44,90,26]],[[DW/2-20,H*.28,40,40],[DW/2-20,H*.58,40,40]]];
  D.obs=boss?pick([T[0],T[1]]):n==1?T[0]:pick(T);D.en=[];D.sh=[];D.eb=[];D.pk=[];D.fx=[];D.br=[];D.w2=[];D.zn=[];D.sq=[];D.lob=[];D.ul=null;D.tg=null;D.ban=null;D.fade=1;D.door=0;D.clear=false;D.fall=0;D.pit=[];
  if(!boss&&n>=3&&Math.random()<.4){const y=Math.round(H*.44);D.obs=[]; // stanza sospesa: voragini da aggirare o saltare con lo scatto
    D.pit=pick([[[WM,y,DW/2-42-WM,42],[DW/2+42,y,DW/2-42-WM,42]],[[WM,y,DW-2*WM,40]],[[WM,H*.3,66,H*.36],[DW-WM-66,H*.3,66,H*.36]],[[66,H*.3,84,44],[DW-150,H*.3,84,44],[66,H*.6,84,44],[DW-150,H*.6,84,44]]]).map(b=>b.map(Math.round))}
  P.sx=DW/2;P.sy=H-WB-26;D.deco=Array.from({length:9},()=>({x:dR(24,DW-24),y:dR(24,H-24),e:pick(['🦴','🕸️','·','·','▫️','🍂']),a:dR(0,6)}));D.next=false;D.boss=boss;P.x=DW/2;P.y=H-WB-26;P.dash=0;P.inv=.6;P.acd=.5;
  const kind=boss?'boss':D.nk||'lotta';D.kind=kind;D.nk=null;D.it=[];
  D.doors=(n+1)%5==0?[{x:DW/2,k:'boss'}]:n<2?[{x:DW/2,k:'lotta'}]:(a=>[{x:Math.round(DW*.3),k:a},{x:Math.round(DW*.7),k:dunDoorK(a,DPEACE[kind]||DPEACE[a])}])(dunDoorK(null,DPEACE[kind]));
  if(DPEACE[kind]){D.obs=[];D.pit=[];D.clear=true;const y=Math.round(H*.4);
    if(kind=='tesoro'){D.it=[{k:'chest',x:DW/2,y}];D.ban={t:2.2,txt:'🎁 Stanza del tesoro'}}
    else if(kind=='fonte'){D.it=[{k:'font',x:DW/2,y}];D.ban={t:2.2,txt:'⛲ La fonte ti cura'}}
    else{D.it=[{k:'shop',g:'cura',e:'❤️',t:'Cura 35%',c:10+n,x:DW*.24,y},{k:'shop',g:'tal',e:'✨',t:'Talento',c:26+n*2,x:DW/2,y},{k:'shop',g:'vita',e:'💗',t:'+25 vita',c:18+n*2,x:DW*.76,y}];D.ban={t:2.6,txt:'🛒 Bottega: cammina sugli oggetti'}}
    return}
  if(boss){const B=DBS[(n/5-1)%DBS.length],hp=Math.round(230*dunHpS(n));D.en.push({k:'boss',ai:'boss',e:B[0],nm:B[1],pat:B[2],pi:0,x:DW/2,y:H*.24,r:24,hp,max:hp,spd:34,dmg:14*dunDmS(n),t:1.4,st:0,sp:1,fl:0,slow:0,burn:0,ph:0});D.ban={t:2,txt:'⚠️ '+B[1]};return}
  let bud=(2.5+n*.8)*(kind=='elite'?1.35:1),c=0;const pool=Object.keys(DEN).filter(k=>DEN[k].from<=n),list=[];
  while(bud>=.5&&c<14){const k=pick(pool);if(DEN[k].cost>bud+.5)continue;bud-=DEN[k].cost;c++;list.push(k)}
  const first=n>=4?Math.ceil(list.length*.6):list.length,el=kind=='elite'||n>=6&&Math.random()<.3?Math.floor(Math.random()*first):-1;if(kind=='elite')D.ban={t:2.2,txt:'👑 Élite: in premio un talento'};
  list.slice(0,first).forEach((k,i)=>dunSpawn(D,k,i==el,H*.6));D.w2=list.slice(first);
  if(n>=3)for(let i=0,m=pick([0,1,1,2]);i<m;i++){for(let j=0;j<20;j++){const x=dR(40,DW-40),y=dR(H*.2,H*.72);if(!dunIn(x,y,D.obs,20)&&!dunIn(x,y,D.pit,16)){D.br.push({x,y,r:13,fuse:-1});break}}}
  if(n==1){const W=DWP[P.w];D.ban={t:4,txt:W.melee?'Avvicinati: l\'eroe colpisce da solo':W.still?'Fermati per tirare':'Tiri anche mentre corri'}}
}
/* Porte: dopo ogni stanza scegli tu dove andare. Mai due stanze tranquille di fila, e almeno una porta è di lotta. */
const DPEACE={tesoro:1,fonte:1,bottega:1},DDOOR={lotta:['⚔️','Lotta'],elite:['👑','Élite: talento'],tesoro:['🎁','Tesoro'],fonte:['⛲','Fonte'],bottega:['🛒','Bottega'],boss:['💀','Boss']};
function dunDoorK(ex,fight){const W=fight?[['lotta',60],['elite',40]]:[['lotta',40],['elite',22],['tesoro',14],['fonte',12],['bottega',12]],o=W.filter(w=>w[0]!=ex);let x=Math.random()*o.reduce((s,w)=>s+w[1],0);for(const w of o)if((x-=w[1])<0)return w[0];return 'lotta'}
function dunUse(D,it){const P=D.p,say=(t,c)=>D.fx.push({k:'n',x:it.x,y:it.y-30,txt:t,t:1.1,c:c||'#ffc933',big:1});
  if(it.k=='chest'){it.used=1;const c=Math.round((12+D.n*2)*P.coin);D.coins+=c;D.pk.push({x:it.x,y:it.y+36});for(let i=0;i<8;i++)D.fx.push({k:'c',x:it.x,y:it.y-10,vx:dR(-150,150),vy:dR(-200,-60),t:1.1});dunPart(D,it.x,it.y-8,'#ffc933',14,170);say('+'+c+' 🪙');dunSfx('clr')}
  else if(it.k=='font'){it.used=1;P.hp=Math.min(P.max,P.hp+P.max*.4);dunPart(D,P.x,P.y,'#4ff0a8',16,120);D.fx.push({k:'rg',x:P.x,y:P.y,r:50,t:.4,c:'#4ff0a8'});say('+40% ❤️','#4ff0a8');dunSfx('lv')}
  else{if(it.cd>0)return;if(D.coins<it.c){it.cd=1.2;say('Servono '+it.c+' 🪙','#ff8fa6');return}D.coins-=it.c;it.used=1;dunPart(D,it.x,it.y-10,'#ffc933',12,150);dunSfx('lv');
    if(it.g=='cura'){P.hp=Math.min(P.max,P.hp+P.max*.35);say('+35% ❤️','#4ff0a8')}else if(it.g=='vita'){DPK.cuore[3](P);P.pk.push('cuore');say('+25 vita')}else{D.pend++;say('Talento!')}}}
function dunSpawn(D,k,el,ymax){let x=DW/2,y=D.H*.2;for(let i=0;i<30;i++){x=dR(30,DW-30);y=dR(WT+22,ymax);if(!dunIn(x,y,D.obs,16)&&!dunIn(x,y,D.pit,14)&&Math.hypot(x-D.p.x,y-D.p.y)>120)break}D.en.push(dunMk(D,k,x,y,el))}
function dunNew(meta,run,H){const D={n:run.n,H,t:0,jx:0,jy:0,joy:null,coins:0,banked:0,kills:0,shake:0,hurt:0,hs:0,cmb:0,ct:0,cp:0,best:0,pend:0,pick:null,pause:false,dead:false,cx:null,s:1,p:dunP(meta,run.w,run.pk),nk:run.k||null,ek:0,bk:0};
  const P=D.p;P.lv=run.lv||1;P.xp=run.xp||0;if(run.hp!=null)P.hp=Math.min(P.max,run.hp);dunRoom(D);return D}

/* ---------- Effetti di gioco ---------- */
function dunSfx(k){if(typeof beep!='function')return;const m={sw:[520,.04,.05,'triangle'],sh:[760,.03,.04,'triangle'],hit:[220,.05,.07,'square'],die:[140,.1,.1,'sawtooth'],hurt:[110,.2,.18,'square'],da:[900,.08,.06,'sine'],lv:[1047,.2,.1,'triangle'],clr:[784,.18,.1,'triangle'],ult:[330,.3,.14,'sawtooth'],zap:[1400,.06,.06,'square'],sh2:[1200,.1,.08,'sine']}[k];if(m)beep(...m);
  if(k=='boom'&&typeof boom=='function')boom();if((k=='hurt'||k=='boom')&&typeof vib=='function')vib(k=='hurt'?60:25)}
const dunAD=(P,m)=>10*m*P.dm*(1+P.fury*(1-P.hp/P.max)); // danno di un tuo colpo
function dunPart(D,x,y,c,n,v){if(D.fx.length>260)return;for(let i=0;i<n;i++){const a=Math.random()*6.283,s=dR(.3,1)*(v||110);D.fx.push({k:'p',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:dR(.25,.55),c,s:dR(2,4.5)})}}
function dunEb(D,e,a,sp){D.eb.push({x:e.x,y:e.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,r:6,dmg:e.dmg})}
/* src = colpo diretto dell'eroe: conta per il fulmine a catena */
function dunHit(D,e,dmg,a,src){
  if(e.dead)return;const P=D.p,c=Math.random()<P.crit;dmg=Math.round(dmg*(c?2:1)*dR(.92,1.08));e.hp-=dmg;e.fl=.12;if(e.spd&&e.k!='boss'){e.x+=Math.cos(a)*5;e.y+=Math.sin(a)*5}
  if(P.burn)e.burn=2;if(P.ice&&e.k!='boss')e.slow=1.4;D.fx.push({k:'n',x:e.x+dR(-6,6),y:e.y-e.r,txt:(c?'💥':'')+dmg,t:.65,c:c?'#ffc933':'#fff',big:c});dunPart(D,e.x,e.y,c?'#ffc933':'#fff',c?6:3,90);dunSfx('hit');if(c)D.hs=Math.max(D.hs,.03);
  if(src&&P.pois){e.poi=Math.min(5,(e.poi||0)+1);e.pt=3}
  if(src&&P.chain&&++P.hc>=4){P.hc=0;let from=e;const done=[e];for(let i=0;i<1+P.chain*2;i++){let t=null,bd=120;for(const o of D.en){if(o.dead||o.sp>0||done.includes(o))continue;const d=Math.hypot(o.x-from.x,o.y-from.y);if(d<bd){bd=d;t=o}}if(!t)break;D.fx.push({k:'z',x:from.x,y:from.y,x2:t.x,y2:t.y,t:.18});done.push(t);dunHit(D,t,dunAD(P,.8),0);from=t}dunSfx('zap')}
  if(e.hp<=0)dunKill(D,e);
}
function dunBoom(D,x,y,r,de,dp){
  D.fx.push({k:'bo',x,y,r,t:.38});dunPart(D,x,y,'#ffb02e',14,190);dunPart(D,x,y,'#ff5a3a',8,120);D.shake=Math.max(D.shake,.45);dunSfx('boom');const P=D.p;D._bd=(D._bd||0)+1;
  if(D._bd<4)for(const e of D.en)if(!e.dead&&e.sp<=0&&Math.hypot(e.x-x,e.y-y)<r+e.r)dunHit(D,e,de,Math.atan2(e.y-y,e.x-x));
  for(const b of D.br)if(!b.dead&&b.fuse<0&&Math.hypot(b.x-x,b.y-y)<r+b.r)b.fuse=.14;
  if(dp&&P.inv<=0&&Math.hypot(P.x-x,P.y-y)<r+P.r)dunHurt(D,dp);D._bd--;
}
function dunKill(D,e){
  if(e.dead)return;e.dead=1;const P=D.p,T=e.k=='boss'?{xp:40,c:25,col:'#ff7a45'}:DEN[e.k],m=e.el?3:1;D.kills++;if(e.el)D.ek++;if(e.k=='boss')D.bk++;D.cmb++;D.ct=2.6;D.cp=.25;D.best=Math.max(D.best,D.cmb);
  D.hx=(D.hx||0)+T.xp*m;const coins=T.c*P.coin*(e.el?4:1)*(1+Math.min(1,.05*D.cmb));D.coins+=coins;P.xp+=T.xp*m;P.ult=Math.min(1,P.ult+.035*P.ug*m);while(P.xp>=dunNeed(P.lv)){P.xp-=dunNeed(P.lv);P.lv++;D.pend++}
  if(P.vamp)P.hp=Math.min(P.max,P.hp+P.vamp);dunPart(D,e.x,e.y,T.col||'#fff',e.k=='boss'?40:12,e.k=='boss'?260:150);D.fx.push({k:'rg',x:e.x,y:e.y,r:e.r*2.4,t:.3,c:T.col||'#fff'});
  for(let i=0;i<Math.min(5,Math.ceil(coins));i++)D.fx.push({k:'c',x:e.x,y:e.y,vx:dR(-120,120),vy:dR(-160,-40),t:1});dunSfx('die');D.hs=Math.max(D.hs,e.k=='boss'?.22:.035);
  if(e.k=='boss'){D.shake=.7;D.pk.push({x:e.x-16,y:e.y},{x:e.x+16,y:e.y})}else if((e.el||Math.random()<.07)&&!dunIn(e.x,e.y,D.pit,4))D.pk.push({x:e.x,y:e.y});
  if(e.k=='ragno')for(let i=0;i<2;i++){const s=dunMk(D,'ragnetto',e.x+dR(-12,12),e.y+dR(-12,12));s.sp=.25;D.en.push(s)}
  if(P.expl)dunBoom(D,e.x,e.y,46,dunAD(P,2*P.expl),0);
}
function dunHurt(D,dmg){const P=D.p;
  if(P.sh>0){P.sh--;P.sht=9;P.inv=.5;D.fx.push({k:'rg',x:P.x,y:P.y,r:34,t:.3,c:'#8fe0ff'});dunSfx('sh2');return}
  P.hp-=dmg*(1-P.arm);P.inv=.75;D.shake=.4;D.hurt=.3;D.hs=Math.max(D.hs,.06);D.cmb=0;dunPart(D,P.x,P.y,'#ff3d68',8,140);dunSfx('hurt');if(P.hp<=0){P.hp=0;D.dead=true}}
function dunDash(D){const P=D.p;if(P.dcd>0||D.pause||D.dead)return false;const m=Math.hypot(D.jx,D.jy);if(m>.2){P.fx=D.jx/m;P.fy=D.jy/m}P.dash=.17;P.did++;P.inv=Math.max(P.inv,.32);P.dcd=P.dmax;dunPart(D,P.x,P.y+8,'rgba(255,255,255,.5)',6,60);dunSfx('da');return true}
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
   else{if(e.t>.32){e.cx=ux;e.cy=uy}if(e.t<=0){const P=D.p,px=P.x-e.x,py=P.y-e.y;D.fx.push({k:'bm',x:e.x,y:e.y,cx:e.cx,cy:e.cy,t:.2});dunSfx('zap');if(px*e.cx+py*e.cy>0&&Math.abs(px*e.cy-py*e.cx)<P.r+5&&P.inv<=0)dunHurt(D,e.dmg*1.3);e.st=0;e.t=dR(2.4,3.2);e.tel=0}}},
 boss(D,e,ux,uy,d,sf,dt){
   const rg=e.hp<e.max/2?.72:1;
   if(e.st==0){e.x+=ux*e.spd*sf;e.y+=uy*e.spd*sf;if(e.t<=0){e.at=e.pat[e.pi++%e.pat.length];e.st=1;e.t=.7*rg;e.tel=1;e.cx=ux;e.cy=uy}}
   else if(e.st==1){if(e.t<=0){e.tel=0;e.st=2;e.k2=0;e.r2=0;e.t=e.at=='spiral'?2.2:e.at=='charge'?.6:e.at=='aim3'?1:.1;
     if(e.at=='ring')for(let i=0;i<14;i++)dunEb(D,e,i*.449+e.pi,125);
     if(e.at=='spawn')for(let i=0;i<3;i++){const m=dunMk(D,D.n>12?'pipi':'ratto',e.x+dR(-40,40),e.y+dR(-40,40));m.sp=.5;D.en.push(m)}}}
   else{
     if(e.at=='spiral'){e.k2-=dt;if(e.k2<=0){e.k2=.1;dunEb(D,e,D.t*3.3,135)}}
     if(e.at=='aim3'){e.k2-=dt;if(e.k2<=0){e.k2=.34;const a=Math.atan2(uy,ux);[-.22,0,.22].forEach(o=>dunEb(D,e,a+o,175))}}
     if(e.at=='charge'){e.x+=e.cx*360*sf;e.y+=e.cy*360*sf}
     if(e.t<=0){if(e.at=='ring'&&!e.r2){e.r2=1;e.t=.5;for(let i=0;i<14;i++)dunEb(D,e,i*.449+.22,125)}else{e.st=0;e.t=dR(1.1,1.7)*rg}}}}
};

/* ---------- Un passo di simulazione ---------- */
function dunStep(D,dt){
  const P=D.p,H=D.H,obs=D.obs;D.fade=Math.max(0,D.fade-dt*3.5);if(D.hs>0){D.hs-=dt;return}
  D.t+=dt;D.shake=Math.max(0,D.shake-dt*3);D.hurt=Math.max(0,D.hurt-dt);D.cp=Math.max(0,D.cp-dt);if(D.ban&&(D.ban.t-=dt)<=0)D.ban=null;if(D.ct>0&&(D.ct-=dt)<=0)D.cmb=0;
  P.ult=Math.min(1,P.ult+dt/11*P.ug);P.rc=Math.max(0,P.rc-dt*6);P.hpv+=(P.hp-P.hpv)*Math.min(1,dt*(P.hp<P.hpv?3:12));if(P.sh<P.shm&&(P.sht-=dt)<=0){P.sh++;P.sht=9;D.fx.push({k:'rg',x:P.x,y:P.y,r:26,t:.3,c:'#8fe0ff'})}if(D.clear)D.door=Math.min(1,D.door+dt*3);
  if(D.fall>0&&(D.fall-=dt)<=0){P.x=P.sx;P.y=P.sy;P.hp=Math.max(1,P.hp-P.max*.1);P.inv=1;D.hurt=.25;D.cmb=0;dunPart(D,P.x,P.y,'#fff',10,120)}
  const gobs=D.pit.length?obs.concat(D.pit):obs;let mx=D.fall>0?0:D.jx,my=D.fall>0?0:D.jy,mg=Math.hypot(mx,my);if(mg>1){mx/=mg;my/=mg;mg=1}const mov=mg>.2;
  if(P.dash>0){P.dash-=dt;P.x+=P.fx*460*dt;P.y+=P.fy*460*dt;D.fx.push({k:'gh',x:P.x,y:P.y,t:.2});
    if(P.dashd)for(const e of D.en)if(!e.dead&&e.sp<=0&&e.dh!==P.did&&Math.hypot(e.x-P.x,e.y-P.y)<e.r+P.r+10){e.dh=P.did;dunHit(D,e,dunAD(P,1.4*P.dashd),Math.atan2(P.fy,P.fx))}}else if(mov){const v=P.spd*Math.min(1,mg*1.2)*dt/mg;P.x+=mx*v;P.y+=my*v;P.fx=mx/mg;P.fy=my/mg;P.wk+=dt*13*Math.min(1,mg*1.2);if(Math.random()<dt*9)D.fx.push({k:'p',x:P.x-P.fx*8,y:P.y+11,vx:dR(-12,12),vy:dR(-14,0),t:.3,c:'rgba(255,255,255,.22)',s:3})}
  P.dcd=Math.max(0,P.dcd-dt);P.inv=Math.max(0,P.inv-dt);P.acd-=dt;dunPush(P,obs);P.x=Math.max(WM+P.r,Math.min(DW-WM-P.r,P.x));
  const dr=D.clear&&D.doors.find(d=>Math.abs(P.x-d.x)<DG-P.r+4);
  if(dr){if(P.y<WT-8){D.next=true;D.nk=dr.k;return}}else P.y=Math.max(WT+P.r-4,P.y);
  P.y=Math.min(H-WB-P.r,P.y);
  if(D.fall<=0&&P.dash<=0){if(dunIn(P.x,P.y,D.pit,-5)){D.fall=.55;P.inv=Math.max(P.inv,.6);dunSfx('da')}else if((D.sft=(D.sft||0)+dt)>.12){D.sft=0;P.sx=P.x;P.sy=P.y}}
  /* attacco automatico */
  const W=DWP[P.w],live=D.en.filter(e=>e.sp<=0&&!e.dead);
  const hitBr=(x,y,r)=>{for(const b of D.br)if(!b.dead&&b.fuse<0&&Math.hypot(b.x-x,b.y-y)<r+b.r){b.fuse=.01;return true}return false};
  if(P.acd<=0&&live.length&&P.dash<=0&&!D.ul&&D.fall<=0&&(!W.still||!mov)){
    if(W.melee){const rg=W.rng*P.area;let t=null,bd=1e9;for(const e of live){const d=Math.hypot(e.x-P.x,e.y-P.y)-e.r;if(d<rg&&d<bd){bd=d;t=e}}
      if(t){const a=Math.atan2(t.y-P.y,t.x-P.x),cx=Math.cos(a),cy=Math.sin(a),dm=dunAD(P,W.dmg*(1+.15*P.multi)),hit=e=>{dunHit(D,e,dm,a,1);if(W.slow&&e.k!='boss')e.slow=1.2;if(W.leech)P.hp=Math.min(P.max,P.hp+W.leech)};P.aa=a;D.tg=t;P.acd=W.cd/P.as;dunSfx('sw');
        if(W.k=='arc'){const half=W.half+.45*P.multi;D.fx.push({k:'sl',a,h:half,r:rg,t:.2,d:(P.sd=-(P.sd||1))});hitBr(P.x+cx*rg*.6,P.y+cy*rg*.6,rg*.5);
          for(const e of live){if(Math.hypot(e.x-P.x,e.y-P.y)-e.r<rg){let da=Math.atan2(e.y-P.y,e.x-P.x)-a;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)<half)hit(e)}}}
        else if(W.k=='thrust'){const wd=12+6*P.multi;D.fx.push({k:'th',a,r:rg,t:.16});hitBr(P.x+cx*rg*.7,P.y+cy*rg*.7,16);
          for(const e of live){const px=e.x-P.x,py=e.y-P.y,al=px*cx+py*cy;if(al>-4&&al<rg+e.r&&Math.abs(px*cy-py*cx)<wd+e.r)hit(e)}}
        else{const d=Math.min(bd+t.r,62),ix=P.x+cx*d,iy=P.y+cy*d,r=(50+10*P.multi)*P.area;D.fx.push({k:'sm',a,t:.24},{k:'rg',x:ix,y:iy,r:r*1.25,t:.3,c:'#ffd9a0'});D.shake=Math.max(D.shake,.25);dunPart(D,ix,iy,'#d9c2a0',8,120);hitBr(ix,iy,r);
          for(const e of live)if(Math.hypot(e.x-ix,e.y-iy)<r+e.r){hit(e);if(!e.dead)e.frz=Math.max(e.frz||0,e.k=='boss'?.15:.5)}}}}
    else{let t=null,bd=1e9;for(const e of live){let d=Math.hypot(e.x-P.x,e.y-P.y);if(!W.lob&&!dunLos(P,e,obs))d+=400;if(d<bd){bd=d;t=e}}
      const a=Math.atan2(t.y-P.y,t.x-P.x),n=(W.n||1)+P.multi,sp=W.spread||.17;P.aa=a;D.tg=t;P.rc=1;P.acd=W.cd/P.as;dunSfx('sh');
      if(W.lob)for(let i=0;i<n;i++)D.lob.push({x:P.x,y:P.y,tx:t.x+(i?dR(-34,34):0),ty:t.y+(i?dR(-34,34):0),t:.5,T:.5,r:54*P.area,dmg:dunAD(P,W.dmg),k:'bomb'});
      else for(let i=0;i<n;i++){const b=a+(i-(n-1)/2)*sp;D.sh.push({x:P.x,y:P.y,vx:Math.cos(b)*W.sp,vy:Math.sin(b)*W.sp,r:W.pr||5,dmg:dunAD(P,W.dmg),pierce:(W.pierce||0)+P.pierce,bnc:P.bnc,life:W.boom?.5:W.life||2.4,hit:[],boom:W.boom?1:0,home:W.home,a:b,w:P.w})}}
  }
  if(D.ul){const U=D.ul;U.t-=dt;U.tk-=dt;
    if(U.k=='spin'){P.aa+=dt*26;if(U.tk<=0){U.tk=.1;const rg=Math.max(92,W.rng*1.15)*P.area;D.fx.push({k:'sp',r:rg,t:.14});for(const e of live)if(!e.dead&&Math.hypot(e.x-P.x,e.y-P.y)<rg+e.r)dunHit(D,e,dunAD(P,1.35),Math.atan2(e.y-P.y,e.x-P.x));hitBr(P.x,P.y,rg)}}
    else if(U.tk<=0){U.tk=.12;for(let i=0;i<14;i++){const a=i*.449+U.n*.22;D.sh.push({x:P.x,y:P.y,vx:Math.cos(a)*(W.sp||430),vy:Math.sin(a)*(W.sp||430),r:W.pr||5,dmg:dunAD(P,Math.max(1,W.dmg*.8)),pierce:1+P.pierce,bnc:P.bnc,life:1.1,hit:[],boom:0,a,w:P.w})}U.n++;dunSfx('sh')}
    if(U.t<=0)D.ul=null}
  /* magie: ricarica, lanci in volo, azioni a tempo, zone a terra */
  P.scd=Math.max(0,P.scd-dt);
  for(const l of D.lob)if((l.t-=dt)<=0){l.done=1;dunBoom(D,l.tx,l.ty,l.r,l.dmg,0);if(l.zone)dunZone(D,l.tx,l.ty,l.zone[1],l.zone[2],l.zone[3],l.zone[0])}
  for(const q of D.sq)if((q.t-=dt)<=0){q.done=1;q.f()}
  for(const z of D.zn){z.t-=dt;if((z.tk-=dt)<=0){z.tk=.3;for(const e of dunNear(D,z.x,z.y,z.r)){dunHit(D,e,z.dps*3*P.dm*P.mg,0);if(z.k!='veleno')e.burn=1.5;if(z.k!='fuoco'){e.poi=Math.min(5,(e.poi||0)+1);e.pt=3}}}}
  D.lob=D.lob.filter(l=>!l.done);D.sq=D.sq.filter(q=>!q.done);D.zn=D.zn.filter(z=>z.t>0);
  /* i tuoi colpi */
  for(const s of D.sh){
    if(s.home){let t=null,bd=260;for(const e of live){if(e.dead||s.hit.includes(e))continue;const d=Math.hypot(e.x-s.x,e.y-s.y);if(d<bd){bd=d;t=e}}if(t){const v=Math.hypot(s.vx,s.vy),k=Math.min(1,dt*5);s.vx+=((t.x-s.x)/bd*v-s.vx)*k;s.vy+=((t.y-s.y)/bd*v-s.vy)*k;const n=Math.hypot(s.vx,s.vy)||1;s.vx*=v/n;s.vy*=v/n;s.a=Math.atan2(s.vy,s.vx)}}
    if(s.boom==2){const dx=P.x-s.x,dy=P.y-s.y,d=Math.hypot(dx,dy)||1;s.vx=dx/d*380;s.vy=dy/d*380;if(d<16){s.dead=1;continue}}
    s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;
    if(s.boom){s.a+=dt*14;if(s.boom==1&&(s.life<=0||s.x<WM||s.x>DW-WM||s.y<WT-10||s.y>H-WB)){s.boom=2;s.hit=[]}}
    else{if(s.life<=0)s.dead=1;const wx=s.x<WM||s.x>DW-WM,wy=s.y<WT-10||s.y>H-WB,ob=dunIn(s.x,s.y,obs,0);
      if(wx||wy||ob){if(s.bnc>0){s.bnc--;if(wx)s.vx=-s.vx;if(wy)s.vy=-s.vy;if(ob&&!wx&&!wy){s.vx=-s.vx;s.vy=-s.vy}s.x+=s.vx*dt*2;s.y+=s.vy*dt*2;s.a=Math.atan2(s.vy,s.vx);s.hit=[]}else s.dead=1}}
    if(s.dead)continue;if(D.fx.length<240&&Math.random()<dt*30)D.fx.push({k:'p',x:s.x,y:s.y,vx:0,vy:0,t:.22,c:s.w=='bastone'?'#b388ff':s.w=='arco'?'#ffe9a8':'#ddd',s:s.w=='bastone'?4:2});
    if(!s.boom||s.boom==1){if(hitBr(s.x,s.y,s.r)&&!s.boom&&s.pierce<5){s.dead=1;continue}}
    for(const e of live){if(e.dead||s.hit.includes(e))continue;if(Math.hypot(e.x-s.x,e.y-s.y)<e.r+s.r){dunHit(D,e,s.dmg,Math.atan2(s.vy,s.vx),s.w!='scheggia');if(s.ice&&e.k!='boss')e.slow=2;s.hit.push(e);if(!s.boom){if(s.pierce>0)s.pierce--;else{s.dead=1;break}}}}
  }
  for(let i=0;i<P.orb;i++){const a=D.t*3.2+i*6.283/P.orb,ox=P.x+Math.cos(a)*42,oy=P.y+Math.sin(a)*42;for(const e of live)if(!e.dead&&(e.oc||0)<=0&&Math.hypot(e.x-ox,e.y-oy)<e.r+8){e.oc=.45;dunHit(D,e,7*P.dm,a)}}
  /* nemici */
  for(const e of D.en){
    if(e.dead)continue;if(e.sp>0){e.sp-=dt;continue}
    e.fl=Math.max(0,e.fl-dt);e.oc=Math.max(0,(e.oc||0)-dt);if(e.slow>0)e.slow-=dt;if(e.burn>0){e.burn-=dt;e.hp-=Math.max(P.burn,.3)*10*P.dm*dt;if(e.hp<=0){dunKill(D,e);continue}}
    if(e.pt>0){e.pt-=dt;e.hp-=e.poi*.9*P.dm*P.mg*dt;if(e.hp<=0){dunKill(D,e);continue}}else e.poi=0;if(e.frz>0){e.frz-=dt;continue}
    const k=e.slow>0?.55:1,dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1;e.t-=dt*k;DAI[e.ai](D,e,dx/d,dy/d,d,k*dt,dt);
    if(!e.fly){const b=dunPush(e,gobs);if(b&&e.spd&&e.st!=2){ // bloccato da un ostacolo: scivola lungo il bordo verso il lato del giocatore
      const cx=b[0]+b[2]/2,cy=b[1]+b[3]/2,v=Math.max(e.spd,60)*k*dt;if(e.x>b[0]&&e.x<b[0]+b[2])e.x+=(Math.abs(P.x-cx)>b[2]/2?Math.sign(P.x-cx):e.x>=cx?1:-1)*v;else e.y+=(Math.abs(P.y-cy)>b[3]/2?Math.sign(P.y-cy):e.y>=cy?1:-1)*v}}
    e.x=Math.max(WM+e.r,Math.min(DW-WM-e.r,e.x));e.y=Math.max(WT+e.r-4,Math.min(H-WB-e.r,e.y));
    if(e.ai!='bomb'&&!e.dead&&Math.hypot(P.x-e.x,P.y-e.y)<e.r+P.r-2&&P.inv<=0)dunHurt(D,e.dmg);
  }
  for(let i=0;i<D.en.length;i++)for(let j=i+1;j<D.en.length;j++){const a=D.en[i],b=D.en[j];if(a.sp>0||b.sp>0||a.dead||b.dead)continue;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,o=a.r+b.r-d;if(o>0){const k=o/d/2;if(a.spd){a.x-=dx*k;a.y-=dy*k}if(b.spd){b.x+=dx*k;b.y+=dy*k}}}
  for(const b of D.eb){b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.x<WM||b.x>DW-WM||b.y<WT-10||b.y>H-WB||dunIn(b.x,b.y,obs,0)){b.dead=1;continue}if(P.inv<=0&&Math.hypot(b.x-P.x,b.y-P.y)<b.r+P.r-3){b.dead=1;dunHurt(D,b.dmg)}}
  for(const h of D.pk)if(Math.hypot(h.x-P.x,h.y-P.y)<30){h.dead=1;P.hp=Math.min(P.max,P.hp+P.max*.15);D.fx.push({k:'n',x:P.x,y:P.y-20,txt:'+❤️',t:.7,c:'#4ff0a8'});dunPart(D,P.x,P.y,'#4ff0a8',8,90)}
  for(const b of D.br)if(b.fuse>=0&&!b.dead&&(b.fuse-=dt)<=0){b.dead=1;dunBoom(D,b.x,b.y,72,28*dunHpS(D.n),14*dunDmS(D.n))}
  for(const f of D.fx){f.t-=dt;if(f.k=='p'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.92;f.vy*=.92}else if(f.k=='n')f.y-=34*dt;else if(f.k=='c'){const dx=P.x-f.x,dy=P.y-f.y,d=Math.hypot(dx,dy)||1,k=f.t<.75?900:0;f.vx+=dx/d*k*dt;f.vy+=dy/d*k*dt+(k?0:300*dt);f.vx*=.94;f.vy*=.94;f.x+=f.vx*dt;f.y+=f.vy*dt;if(k&&d<14)f.t=0}}
  D.en=D.en.filter(e=>!e.dead);D.sh=D.sh.filter(s=>!s.dead);D.eb=D.eb.filter(b=>!b.dead);D.pk=D.pk.filter(h=>!h.dead);D.br=D.br.filter(b=>!b.dead);D.fx=D.fx.filter(f=>f.t>0);if(D.tg&&D.tg.dead)D.tg=null;
  if(D.w2.length&&D.en.length<=1){D.w2.forEach(k=>dunSpawn(D,k,false,H*.75));D.w2=[];D.ban={t:1.2,txt:'Seconda ondata!'}}
  if(!D.clear&&!D.en.length&&!D.w2.length){D.clear=true;D.eb=[];dunSfx('clr');D.doors.forEach(d=>dunPart(D,d.x,WT,'#ffc933',12,150));if(D.boss){P.hp=Math.min(P.max,P.hp+P.max*.35);D.pend++}else if(D.kind=='elite')D.pend++}
  for(const it of D.it){if(it.cd>0)it.cd-=dt;if(!it.used&&D.fall<=0&&Math.hypot(it.x-P.x,it.y-P.y)<26)dunUse(D,it)}
  if(D.pend>0&&!D.pick&&!D.dead){D.pick=dunPerks(P);D.pause=true}
}
function dunTake(D,i){const k=D.pick[i],P=D.p;DPK[k][3](P);P.pk.push(k);D.fx.push({k:'rg',x:P.x,y:P.y,r:60,t:.4,c:'#ffc933'});D.pend--;D.pick=D.pend>0?dunPerks(P):null;if(!D.pick)D.pause=false;return k}

/* ---------- Menu, partita e salvataggio ---------- */
let DN=null;
function dunMeta(){if(!S.dun)S.dun={coins:0,up:{},best:0,run:null,w:'spada'};const M=S.dun;M.wx=M.wx||{};M.st=M.st||{kills:0,boss:0,elite:0,cmb:0};M.ac=M.ac||{};
  if(M.up&&Object.keys(M.up).length){for(const k in M.up)for(let i=0;i<M.up[k];i++)M.coins+=dunUpP(i);M.rf=1}M.up={}; // le vecchie migliorie sono diventate statistiche: monete restituite
  M.lv=M.lv||1;M.xp=M.xp||0;M.sp=M.sp||{};M.own=M.own||{spada:1,arco:1};M.els=M.els||{fuoco:1,gelo:1};M.el=M.el||['fuoco','gelo'];for(const k in DWP)if(DWP[k].unl&&M.best>=DWP[k].unl)M.own[k]=1;return M}
/* Imprese: traguardi che pagano monete, una volta sola */
const DAC=[['r5','🕯️','Arriva alla stanza 5',M=>M.best>=5,30],['r10','⛏️','Arriva alla stanza 10',M=>M.best>=10,60],['r20','🕳️','Arriva alla stanza 20',M=>M.best>=20,150],['r30','🌌','Arriva alla stanza 30',M=>M.best>=30,300],
 ['k100','☠️','Sconfiggi 100 nemici',M=>M.st.kills>=100,40],['k500','💀','Sconfiggi 500 nemici',M=>M.st.kills>=500,120],['k2000','⚰️','Sconfiggi 2000 nemici',M=>M.st.kills>=2000,300],
 ['b3','👹','Batti 3 boss',M=>M.st.boss>=3,60],['b10','🐉','Batti 10 boss',M=>M.st.boss>=10,200],['e10','👑','Batti 10 nemici d\'élite',M=>M.st.elite>=10,80],['c15','🔥','Fai una combo da 15',M=>M.st.cmb>=15,50],['w5','🎖️','Porta un\'arma alla maestria 5',M=>Object.keys(DWP).some(w=>dunWL(M,w)>=5),100]];
function dunAcCheck(M){const n=[];DAC.forEach(a=>{if(!M.ac[a[0]]&&a[3](M)){M.ac[a[0]]=1;M.coins+=a[4];n.push(a)}});return n}
function dunStats(D){const M=dunMeta(),s=M.st;M.xp+=(D.hx||0)-(D.hxb||0);D.hxb=D.hx||0;while(M.lv<60&&M.xp>=dunHN(M.lv)){M.xp-=dunHN(M.lv);M.lv++;D.lvup=(D.lvup||0)+1}s.kills+=D.kills-(D.kb||0);D.kb=D.kills;s.boss+=D.bk;D.bk=0;s.elite+=D.ek;D.ek=0;s.cmb=Math.max(s.cmb,D.best);return dunAcCheck(M)}
function dunMenu(keep){
  stopAll();CUR=null;INGAME=false;SER=null;closeSheets();DN=null;const M=dunMeta();if(!M.own[M.w])M.w='spada';if(dunAcCheck(M).length)save();
  const W=DWP[M.w],wl=dunWL(M,M.w),pts=dunPts(M),P=dunP(M,M.w,[]),S=DSP[dunSK(M.el[0],M.el[1])],pc=x=>Math.round(x*100)+'%';
  const elRow=i=>`<div class="del">${Object.keys(DEL).map(k=>{const E=DEL[k],ok=M.els[k];return `<button class="${M.el[i]==k?'on':''}" style="--ec:${E.c}" onclick="dunEl(${i},'${k}')"><b>${ok?E.e:'🔒'}</b>${ok?E.t:'🪙 '+E.price}</button>`}).join('')}</div>`;
  screen({keep,top:{title:''},body:`<div class="hero sm"><div class="logo">🗡️</div><h1>Sotterranei</h1><p class="sub">Azione dal vivo: cresci il tuo eroe, scegli l'arma, mescola le magie.</p></div>
   ${M.rf?'<section class="card rlv"><b>Novità</b><p>Le vecchie migliorie sono diventate statistiche: ti ho restituito le monete spese.</p></section>':''}
   <div class="cubstat"><span>🏁 Record <b>${M.best}</b></span><span>🪙 <b>${Math.floor(M.coins)}</b></span></div>
   <section class="card"><div class="ch"><h2>Eroe · livello ${M.lv}</h2><small class="muted">${pts?pts+' punti':''}</small></div>${rBar(M.xp,dunHN(M.lv),'#a48bff','Esperienza '+Math.floor(M.xp)+' / '+dunHN(M.lv))}
    <div class="rst" style="margin-top:10px"><div><small>❤️ Vita</small><b>${P.max}</b></div><div><small>⚔️ Danni</small><b>${pc(P.dm)}</b></div><div><small>⚡ Rapidità</small><b>${pc(P.as)}</b></div><div><small>🔮 Magia</small><b>${pc(P.mg)}</b></div><div><small>🎯 Critico</small><b>${pc(P.crit)}</b></div><div><small>🛡️ Difesa</small><b>${pc(P.arm)}</b></div></div>
    ${Object.keys(DST).map(k=>`<div class="rsk"><b>${DST[k][0]}</b><span><strong>${DST[k][1]} ${M.sp[k]||0}</strong><small>${DST[k][2]}</small></span><button ${pts>0?'':'disabled'} onclick="dunSt('${k}')" aria-label="Aumenta ${DST[k][1]}">+</button></div>`).join('')}
    <p class="muted" style="margin:8px 0 0">2 punti per ogni livello dell'eroe. L'esperienza resta anche quando cadi.</p>${Object.keys(M.sp).length?'<button class="link sm" onclick="dunMeta().sp={};save();dunMenu(1)">Riassegna i punti</button>':''}</section>
   <section class="card"><h3 class="cap">Armeria · ${Object.keys(M.own).length}/${Object.keys(DWP).length}</h3><div class="dwg">${Object.keys(DWP).map(k=>{const X=DWP[k],ok=M.own[k];return `<button class="${k==M.w?'on':''} ${ok?'':'lk'}" style="--ec:${X.col}" onclick="dunWp('${k}')"><b>${X.e}</b>${X.t}<small>${ok?'Maestria '+dunWL(M,k):'🪙 '+X.price}</small></button>`}).join('')}</div>
    <p style="margin:12px 0 0"><b>${W.e} ${W.t}.</b> ${W.d}</p><p style="margin:6px 0 0">⚡ <b>${DULT[W.cls][0]}</b>: ${DULT[W.cls][1]}.</p><p class="muted" style="margin:6px 0 0">🎖️ Maestria ${wl}/10: +${wl*3}% danni. Cresce usando quest'arma.</p><p${wl>=5?'':' style="opacity:.6"'}>${wl>=5?'🌟':'🔒'} <b>Risveglio: ${DEVO[M.w][0]}</b> · ${DEVO[M.w][1]}${wl>=5?'':' (a maestria 5)'}</p></section>
   <section class="card"><h3 class="cap">Magie: mescola due elementi</h3><p class="muted" style="margin:0 0 6px">Primo elemento: infonde l'arma (${DEL[M.el[0]].d}).</p>${elRow(0)}<p class="muted" style="margin:10px 0 6px">Secondo elemento: si mescola al primo.</p>${elRow(1)}
    <div class="dsp" style="--c1:${DEL[M.el[0]].c};--c2:${DEL[M.el[1]].c}"><b>${DEL[M.el[0]].e}${M.el[0]==M.el[1]?'':'+'+DEL[M.el[1]].e} ${S[0]}</b><span>${S[1]}. Ricarica ${S[2]} secondi.</span></div></section>
   <section class="card"><h3 class="cap">Imprese ${Object.keys(M.ac).length}/${DAC.length}</h3>${DAC.map(a=>`<div class="rsk ${M.ac[a[0]]?'':'off'}" style="padding:7px 0"><b>${M.ac[a[0]]?'✅':a[1]}</b><span><strong style="font-size:15px">${a[2]}</strong></span><em class="rtag ${M.ac[a[0]]?'':'gold'}">🪙 ${a[4]}</em></div>`).join('')}</section>
   <section class="card"><h3 class="cap">Come si gioca</h3><p style="margin:0">👆 Trascina il dito per muoverti: l'eroe attacca da solo il nemico più vicino. 💨 Scatto: un balzo che ti rende intoccabile e salta le voragini. ⚡ Abilità dell'arma. 🔮 Magia. Colpisci i barili per farli esplodere. A stanza vuota scegli una porta: ⚔️ lotta, 👑 élite con talento in premio, 🎁 tesoro, ⛲ fonte, 🛒 bottega.</p></section>`,
   foot:M.run?`<button class="btn big" onclick="dunPlay(1)">▶️ Riprendi dalla stanza ${M.run.n}</button><button class="btn sec" onclick="dunPlay()">Nuova discesa</button>`:`<button class="btn big" onclick="dunPlay()">▶️ Scendi</button>`});M.rf=0;
}
function dunSt(k){const M=dunMeta();if(dunPts(M)<=0)return;M.sp[k]=(M.sp[k]||0)+1;save();beep(880,.06,.1,'triangle');dunMenu(1)}
function dunWp(k){const M=dunMeta(),X=DWP[k];if(!M.own[k]){if(M.coins<X.price)return toast('Servono '+X.price+' monete');M.coins-=X.price;M.own[k]=1;tune([523,784,1047])}M.w=k;save();dunMenu(1)}
function dunEl(i,k){const M=dunMeta(),E=DEL[k];if(!M.els[k]){if(M.coins<E.price)return toast('Servono '+E.price+' monete');M.coins-=E.price;M.els[k]=1;tune([523,784,1047])}M.el[i]=k;save();dunMenu(1)}
function dunBank(D){const M=dunMeta();M.coins+=D.coins-D.banked;D.banked=D.coins}
function dunPlay(resume){
  stopAll();ac();if(typeof wake=='function')wake();const M=dunMeta();if(!resume||!M.run)M.run={n:1,hp:null,w:M.w,lv:1,xp:0,pk:[]};save();
  screen({top:{title:'🗡️ Sotterranei'},nobar:true,body:`<div class="dwrap" id="dw"><div class="dstage"><canvas id="dc"></canvas><div class="dpick" id="dp" hidden></div></div><div class="dbar"><span>👆 Trascina per muoverti</span><div><button class="ddash dult dsb" id="ds" aria-label="Magia">🔮</button><button class="ddash dult" id="du" aria-label="Abilità speciale">⚡</button><button class="ddash" id="dd" aria-label="Scatto">💨</button></div></div></div>`});
  const cv=$('#dc'),cw=Math.min($('#dw').clientWidth||DW,460),s0=cw/DW,H=Math.round(Math.max(400,Math.min((window.innerHeight||760)-178,cw*1.85))/s0),dpr=Math.min(2,window.devicePixelRatio||1);
  cv.style.width=cw+'px';cv.style.height=H*s0+'px';cv.width=Math.round(cw*dpr);cv.height=Math.round(H*s0*dpr);
  const D=dunNew(M,M.run,H);D.s=s0*dpr;D.cx=cv.getContext&&cv.getContext('2d');DN=D;G=D;
  const pad=$('#dw'),pos=e=>{const b=cv.getBoundingClientRect();return [(e.clientX-b.left)/s0,(e.clientY-b.top)/s0]};
  pad.addEventListener('pointerdown',e=>{if(e.target.closest('#dd,#du,#ds,#dp'))return;e.preventDefault();if(D.joy)return;const [x,y]=pos(e);D.joy={id:e.pointerId,ox:x,oy:y,x,y};try{pad.setPointerCapture(e.pointerId)}catch(_){}});
  pad.addEventListener('pointermove',e=>{const j=D.joy;if(!j||e.pointerId!==j.id)return;const [x,y]=pos(e);j.x=x;j.y=y;let dx=x-j.ox,dy=y-j.oy;const d=Math.hypot(dx,dy);if(d>48){j.ox+=dx/d*(d-48);j.oy+=dy/d*(d-48);dx=x-j.ox;dy=y-j.oy}D.jx=dx/34;D.jy=dy/34});
  const up=e=>{if(D.joy&&e.pointerId===D.joy.id){D.joy=null;D.jx=D.jy=0}};['pointerup','pointercancel'].forEach(t=>pad.addEventListener(t,up));
  $('#dd').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();dunDash(D)});$('#du').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();dunUlt(D)});$('#ds').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();dunSpell(D)});$('#ds').textContent=DEL[D.p.el[0]].e;
  const K={};const kb=()=>{D.jx=(K.ArrowRight||K.d?1:0)-(K.ArrowLeft||K.a?1:0);D.jy=(K.ArrowDown||K.s?1:0)-(K.ArrowUp||K.w?1:0)};
  window.onkeydown=e=>{if(G!==D)return;if(e.key==' '){e.preventDefault();return dunDash(D)}if(e.key=='e'||e.key=='Enter')return dunUlt(D);if(e.key=='q')return dunSpell(D);K[e.key]=1;kb()};window.onkeyup=e=>{if(G!==D)return;K[e.key]=0;kb()};
  RBACK=()=>{D.pause=true;D.joy=null;D.jx=D.jy=0;sheet(`<h2>Pausa</h2><p class="muted center">Stanza ${D.n}. Se esci riprendi dall'inizio di questa stanza.</p>${D.p.pk.length?`<p class="center" style="font-size:22px;letter-spacing:2px">${D.p.pk.map(k=>DPK[k][0]).join('')}</p>`:''}<button class="btn" onclick="closeSheets();if(DN&&!DN.pick)DN.pause=false">Continua</button><button class="btn sec" onclick="closeSheets();dunBank(DN);save();dunMenu()">Esci</button>`)};
  let last=performance.now(),dcd=false,up0=-1,sp0=-1;
  const loop=t=>{if(G!==D)return;const dt=Math.min(.034,(t-last)/1000);last=t;
    if(!D.pause&&!D.dead)dunStep(D,dt);dunDraw(D);
    if(D.dead)return dunOver(D);if(D.next)dunAdvance(D);
    if(D.pick&&$('#dp').hidden)dunPickUI(D);const c=D.p.dcd>0;if(c!==dcd){dcd=c;$('#dd').classList.toggle('cd',c)}const u=Math.floor(D.p.ult*20);if(u!==up0){up0=u;const b=$('#du');b.style.setProperty('--p',u*5+'%');b.classList.toggle('rdy',u>=20)}const q=Math.floor((1-D.p.scd/D.p.smax)*20);if(q!==sp0){sp0=q;const b=$('#ds');b.style.setProperty('--p',q*5+'%');b.classList.toggle('rdy',q>=20)}
    RAF=requestAnimationFrame(loop)};
  RAF=requestAnimationFrame(loop);
}
function dunPickUI(D){const el=$('#dp');if(!el||!D.pick)return;dunSfx('lv');
  el.innerHTML=`<h2>${D.clear&&D.boss?'🎁 Premio del boss':D.clear&&D.kind=='elite'&&!D.en.length&&D.pend<=1?'👑 Premio d\'élite':'⬆️ Livello '+D.p.lv}</h2><p class="muted">Scegli un talento</p>${D.pick.map((k,i)=>`<button class="rit rbv" style="--rc:#ffc933" onclick="dunTakeUI(${i})"><b class="re">${DPK[k][0]}</b><span><strong>${DPK[k][1]}</strong><small>${DPK[k][2]}</small></span></button>`).join('')}`;el.hidden=false}
function dunTakeUI(i){const D=DN;if(!D||!D.pick)return;dunTake(D,i);const el=$('#dp');el.hidden=true;D.joy=null;D.jx=D.jy=0;if(D.pick)dunPickUI(D)}
function dunAdvance(D){const M=dunMeta(),P=D.p,b0=M.best;dunBank(D);M.best=Math.max(M.best,D.n);soloRecord('cripta',D.n);if(!DPEACE[D.kind])M.wx[P.w]=(M.wx[P.w]||0)+1;const ac=dunStats(D);D.n++;M.run={n:D.n,hp:P.hp,w:P.w,lv:P.lv,xp:P.xp,pk:P.pk.slice(),k:D.nk};save();if(ac.length&&typeof toast=='function')toast('🏅 Impresa: '+ac.map(a=>a[2]).join(', ')+' · +'+ac.reduce((t,a)=>t+a[4],0)+' 🪙');
  const nw=Object.keys(DWP).find(k=>DWP[k].unl&&!M.own[k]&&DWP[k].unl<=M.best);if(nw){M.own[nw]=1;save();if(typeof toast=='function')toast('Arma in regalo: '+DWP[nw].e+' '+DWP[nw].t)}if(D.lvup){if(typeof toast=='function')toast('⬆️ Eroe al livello '+M.lv+': punti statistica da assegnare');D.lvup=0}dunRoom(D)}
function dunOver(D){
  stopAll();const M=dunMeta(),n=D.n-1;dunBank(D);M.best=Math.max(M.best,n);const ac=dunStats(D);M.run=null;save();DN=null;
  tune([392,330,262]);vib([80,50,120]);
  screen({top:{title:'🗡️ Sotterranei'},body:`<div class="center"><div class="logo">🪦</div><h1>Sei caduto alla stanza <span>${D.n}</span></h1><div class="bigscore">${n}<small>stanze superate</small></div>
    <p class="sub">Livello ${D.p.lv} · ${D.kills} nemici · combo migliore ×${D.best} · 🪙 ${Math.floor(D.coins)} monete</p><p class="muted">Record: ${M.best} stanze. Eroe al livello ${M.lv}${dunPts(M)?': hai '+dunPts(M)+' punti da assegnare':''}.</p></div>${ac.map(a=>`<section class="card"><b>🏅 Impresa: ${a[2]}</b><p class="muted" style="margin:4px 0 0">+${a[4]} 🪙</p></section>`).join('')}`,
   foot:`<button class="btn big" onclick="dunPlay()">🔁 Riprova</button><button class="btn sec" onclick="dunMenu()">Eroe, armi e magie</button>`});RBACK=dunMenu;
}
