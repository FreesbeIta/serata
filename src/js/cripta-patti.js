/* =====================================================================
   🗡️ SOTTERRANEI — rarità dei talenti, forme finali, patti, giuramenti, Tano
   ===================================================================== */
/* ---------- Rarità: raro vale doppio, leggendario triplo ---------- */
const DRST={forza:1,rapido:1,cuore:1,gambe:1,lama:1,critico:1,pelle:1,vampiro:1,fuoco:1,eco:1};
const DRQ=[['','' ],['Raro ×2','#4fa8ff'],['Leggendario ×3','#ffb52e']];
let dunRarP=D=>Math.min(.6,.12+.004*D.n+(D.clear&&(D.boss||D.kind=='elite')?.22:0)+(D.p.rr||0)+.04*(D.gi||[]).length);
function dunRar(D){if(D.pick&&D.pkf!==D.pick){D.pkf=D.pick;const p=dunRarP(D);D.pkq=D.pick.map(k=>{if(!DRST[k])return 0;const r=Math.random();return r<p*.22?2:r<p?1:0})}return D.pkq||[]}
/* ---------- Forme finali: arma + due talenti ---------- */
const DWE={
 spada:['🌙','Lama di Luna','Ogni fendente lancia una mezzaluna che attraversa tutti',['forza','critico']],
 lancia:['🐲','Lancia del Drago','Ogni affondo incendia una lunga linea davanti a te',['critico','scatto']],
 martello:['🌋','Spaccamondo','Il terzo colpo apre il suolo: cinque scoppi in fila',['forza','pelle']],
 frusta:['🐍','Coda del Serpente','Ogni frustata salta su altri tre nemici',['rapido','fulmine']],
 falce:['☠️','Mietitrice','Il terzo colpo falcia tutto intorno e ti cura per ogni nemico preso',['vampiro','lama']],
 arco:['🌠','Pioggia di stelle','Ogni terzo tiro fa piovere sei frecce sul bersaglio',['critico','doppio']],
 pugnali:['🐝','Sciame','Ogni lancio libera due lame che inseguono i nemici',['rapido','critico']],
 balestra:['🏰','Balista','Ogni dardo esplode dove colpisce il bersaglio',['forza','rimbalzo']],
 bastone:['🪐','Costellazione','Ogni sfera è scortata da tre stelle che cercano i nemici',['globo','eco']],
 tomo:['📕','Libro proibito','Ogni terzo incantesimo chiama una meteora',['globo','rapido']],
 ascia:['🌪️','Ciclone','Ogni lancio ti circonda di un vortice di lame',['forza','gambe']],
 bombe:['🧨','Grappolo','Ogni bomba ne sparge altre quattro',['esplosivo','doppio']]};
for(const w in DWE){const q=DWE[w],k='w_'+w;DFUS[k]=[q[0],q[1],q[2],P=>{P.evo=w},q[3],w];DPK[k]=[q[0],q[1],q[2],P=>{P.evo=w},P=>P.w==w&&!P.evo&&dHas(P,...q[3]),q[3]]}
const dFok=(P,f)=>!DFUS[f][5]||DFUS[f][5]==P.w;
function dunEvoHit(D){const P=D.p,t=D.tg,a=P.aa,cx=Math.cos(a),cy=Math.sin(a),f3=P.cn==3,ad=m=>dunAD(P,m),bo=(d,x,y,r,m)=>D.sq.push({t:d,f:()=>dunBoom(D,x,y,r,ad(m),0)}),tx=t?t.x:P.x+cx*90,ty=t?t.y:P.y+cy*90,sh=(a,v,o)=>D.sh.push(Object.assign({x:P.x,y:P.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:6,dmg:ad(.6),pierce:0,bnc:0,life:2,hit:[],boom:0,a,w:'scheggia'},o));
  switch(P.evo){
   case 'spada':sh(a,340,{w:'luna',r:f3?22:16,dmg:ad(f3?1.3:.8),pierce:99,life:.75});break;
   case 'lancia':for(let i=1;i<6;i++)D.scia.push({k:'fuoco',x:P.x+cx*(40+i*30),y:P.y+cy*(40+i*30)+6,t:1.3,s:i});for(const e of D.en){const dx=e.x-P.x,dy=e.y-P.y,l=dx*cx+dy*cy;if(!e.dead&&e.sp<=0&&l>40&&l<200&&Math.abs(dx*cy-dy*cx)<e.r+14)dunHit(D,e,ad(.7),a)}break;
   case 'martello':if(f3)for(let i=1;i<6;i++)bo(i*.08,P.x+cx*(40+i*36),P.y+cy*(40+i*36),42,1.3);break;
   case 'frusta':{let fr=t||P,done=[t];for(let i=0;i<3;i++){const n=D.en.filter(e=>!e.dead&&e.sp<=0&&!done.includes(e)).sort((p,q)=>Math.hypot(p.x-fr.x,p.y-fr.y)-Math.hypot(q.x-fr.x,q.y-fr.y))[0];if(!n||Math.hypot(n.x-fr.x,n.y-fr.y)>130)break;D.fx.push({k:'z',x:fr.x,y:fr.y,x2:n.x,y2:n.y,t:.18});dunHit(D,n,ad(.55),a);done.push(n);fr=n}break}
   case 'falce':if(f3){D.fx.push({k:'sp',r:120,t:.2},{k:'nv',x:P.x,y:P.y,r:120,t:.35,c:'#c77dff'});for(const e of dunNear(D,P.x,P.y,116)){dunHit(D,e,ad(1.6),Math.atan2(e.y-P.y,e.x-P.x),0,160);P.hp=Math.min(P.max,P.hp+1.5)}}break;
   case 'arco':if(f3)for(let i=0;i<6;i++)bo(.12+i*.07,tx+dR(-46,46),ty+dR(-36,36),30,.8);break;
   case 'pugnali':for(const s of [-1,1])sh(a+s*.9,300,{home:1,dmg:ad(.3),r:4,life:1.4});break;
   case 'balestra':bo(Math.min(.5,Math.hypot(tx-P.x,ty-P.y)/540),tx,ty,58,1.1);break;
   case 'bastone':for(let i=0;i<3;i++)sh(a+(i-1)*1.1,240,{home:1,dmg:ad(.45),r:5});break;
   case 'tomo':if(f3){D.fx.push({k:'rg',x:tx,y:ty,r:70,t:.4,c:'#ff8a3a'});bo(.4,tx,ty,72,2.6)}break;
   case 'ascia':D.fx.push({k:'sp',r:80,t:.2});for(const e of dunNear(D,P.x,P.y,80))dunHit(D,e,ad(.8),Math.atan2(e.y-P.y,e.x-P.x),0,200);break;
   case 'bombe':for(let i=0;i<4;i++){const q=i*1.571+.5;bo(.62+i*.06,tx+Math.cos(q)*58,ty+Math.sin(q)*58,36,.65)}break}}
function dunLuna(x,s){x.save();x.translate(s.x,s.y);x.rotate(Math.atan2(s.vy,s.vx));const k=Math.min(1,s.life/.25),r=s.r*1.25;x.globalAlpha=k;x.fillStyle='rgba(170,205,255,.35)';x.beginPath();x.arc(-r*.5,0,r*1.35,-1.25,1.25);x.quadraticCurveTo(r*.5,0,-r*.1,-r*1.28);x.fill();x.fillStyle='#eaf3ff';x.beginPath();x.arc(-r*.5,0,r*1.2,-1.1,1.1);x.quadraticCurveTo(r*.55,0,r*.04,-r*1.07);x.fill();x.restore();x.globalAlpha=1}
/* ---------- Patti del Conte ---------- */
const DPT={
 sangue:['🩸','Patto di sangue','+50% danni','−30% vita massima',P=>{P.max=Math.round(P.max*.7);P.hp=Math.min(P.hp,P.max);P.dm*=1.5}],
 vetro:['🪞','Patto di vetro','Scegli subito due talenti','Subisci il 35% di danni in più',P=>{P.arm=1-(1-P.arm)*1.35}],
 buio:['🌑','Patto del buio','Monete doppie e talenti rari più frequenti','La tua luce si accorcia per tutta la discesa',P=>{P.coin*=2;P.rr=(P.rr||0)+.15;P.bui=1}],
 sete:['🧛','Patto della sete','Recuperi 4 di vita per ogni nemico ucciso','Fiaschette e fontane curano la metà',P=>{P.vamp+=4;P.hl=.5}],
 fretta:['⏱️','Patto della fretta','+35% velocità d\'attacco e +10% passo','I nemici sono il 20% più veloci',P=>{P.as*=1.35;P.spd*=1.1;P.fre=1}]};
for(const k in DPT){const q=DPT[k];DPK['pt_'+k]=[q[0],q[1],q[2]+'. '+q[3],q[4],()=>false]}
function dunPactPut(D){const P=D.p,L=shuf(Object.keys(DPT).filter(k=>!P.pk.includes('pt_'+k))).slice(0,2);if(!L.length)return;let c=null;for(let i=0;i<80&&!c;i++){const a=Math.random()*6.28,r=dR(70,170),x=P.x+Math.cos(a)*r,y=P.y+Math.sin(a)*r;if(x>50&&x<DW-50&&y>WT+60&&y<D.H-WB-50&&!dunIn(x,y,D.obs,26)&&!dunIn(x,y,D.pit,24)&&!D.it.some(o=>Math.hypot(o.x-x,o.y-y)<60))c=[x,y]}if(c)D.it.push({k:'patto',L,x:c[0],y:c[1]})}
function dunPactUse(D,it){if(it.cd>0)return;if(typeof document=='undefined'||DMUTE){it.used=1;return}it.cd=2.5;D.pact=it;D.pause=true;D.joy=null;D.jx=D.jy=0;const el=$('#dp');if(!el)return;dunMoan();el._t=Date.now();
  el.innerHTML=`<h2>📜 Il Conte offre un patto</h2><p class="muted">Vale per tutta questa discesa. Puoi firmarne uno solo.</p>${it.L.map((k,i)=>{const q=DPT[k];return `<button class="ptc" onclick="dunPactDo(${i})"><i>${q[0]}</i><span><strong>${q[1]}</strong><small class="su">▲ ${q[2]}</small><small class="giu">▼ ${q[3]}</small></span></button>`}).join('')}<button class="btn sec" onclick="dunPactDo(-1)">Rifiuta</button>`;el.hidden=false}
function dunPactDo(i){const D=DN,el=$('#dp');if(!D||!D.pact||Date.now()-(el._t||0)<380)return;const it=D.pact;D.pact=null;el.hidden=true;D.pause=false;if(i>=0){it.used=1;dunPactTake(D,it.L[i]);tune([196,185,147])}}
function dunPactTake(D,k){const P=D.p;DPT[k][4](P);P.pk.push('pt_'+k);if(k=='vetro')D.pend+=2;const s=(D.meta||{}).st;if(s)s.pat=(s.pat||0)+1;D.fx.push({k:'nv',x:P.x,y:P.y,r:100,t:.6,c:'#ff3358'});dunSay(D,P.x,P.y-36,'Firmato','#ff8fa6')}
function dunPactDraw(x,it,T){x.fillStyle='#3a3048';dunRR(x,it.x-15,it.y-2,30,14,3);dFS(x,'#4a3f5e',1.6);if(it.used)return;dLit(x,'#ff3358',it.x,it.y-20,46,.55+.12*Math.sin(T*2.4));x.save();x.translate(it.x,it.y-20+Math.sin(T*2)*2.4);x.rotate(.08*Math.sin(T*1.3));dunRR(x,-11,-13,22,26,2);dFS(x,'#e8d8b0',1.6);x.fillStyle='#6b5330';for(let i=0;i<4;i++)x.fillRect(-7,-8+i*4,i==3?7:14,1.5);x.fillStyle='#b0102a';dCi(x,4,9,3.6);x.fillStyle='#ff5a70';dCi(x,3.2,8.200,1.300);x.restore()}
/* ---------- Giuramenti: difficoltà scelta da te, più premi ---------- */
const DGI={carne:['🥩','Carne dura','Nemici con il 30% di vita in più'],passi:['👢','Passi svelti','Nemici più veloci del 15%'],lame:['🗡️','Lame affilate','Subisci il 25% di danni in più'],arsura:['🏜️','Arsura','Niente fiaschette'],dubbio:['🃏','Dubbio','Scegli tra due talenti invece di tre'],notte:['🌘','Notte lunga','Due incubi per piano']};
const S_gi=k=>typeof S!='undefined'&&S.dun&&S.dun.run&&(S.dun.run.gi||[]).includes(k);
const dGi=(D,k)=>(D.gi||[]).includes(k);
function dunGiT(k){const M=dunMeta();M.gi=M.gi||{};if(M.gi[k])delete M.gi[k];else M.gi[k]=1;save();beep(500,.06,.08,'triangle');dunMenu(1)}
function dunTGi(M){const g=M.gi||{},n=Object.keys(g).length;if(M.best<5)return `<section class="pn"><div class="ph"><h3>Giuramenti</h3></div><p class="nt">🔒 Batti il primo guardiano per rendere la discesa più dura e più ricca.</p></section>`;const R=M.gir||{},rk=Object.keys(R).sort((a,b)=>b-a)[0];
  return `<section class="pn"><details ${n?'open':''}><summary>Giuramenti${n?` <small>${n} attivi: +${n*20}% monete, più talenti rari</small>`:''}</summary><p class="nt">Ognuno rende la prossima discesa più dura e dà +20% monete e più talenti rari.</p><div class="gis">${Object.keys(DGI).map(k=>`<button class="${g[k]?'on':''}" onclick="dunGiT('${k}')"><b>${DGI[k][0]}</b><span><strong>${DGI[k][1]}</strong><small>${DGI[k][2]}</small></span></button>`).join('')}</div>${rk?`<p class="nt">Record con ${rk} giurament${rk==1?'o':'i'}: stanza ${R[rk]}</p>`:''}</details></section>`}
/* ---------- Tano commenta come sei morto ---------- */
function dunTano(M,D){const n=D.n,L=[],b=D.boss?(D.en.find(e=>e.k=='boss')||{}):null,l=M.last||{},f=(M.lore||{}).f,near=D.en.filter(e=>!e.dead).sort((a,q)=>Math.hypot(a.x-D.p.x,a.y-D.p.y)-Math.hypot(q.x-D.p.x,q.y-D.p.y))[0];M.dth=(M.dth||0)+1;
  if(D.inc&&!D.inc.end)L.push('Ti ha preso lei, stavolta. Hai la forma delle sue mani sulla schiena. Piangeva, mentre ti riportava su.');
  if(b)L.push(l.boss&&l.n==n?'Ancora lui? Cambia qualcosa, ragazzo. Lui non cambia mai.':'Il guardiano ti ha visto da vicino. Adesso però anche tu hai visto lui.');
  if(D.p.pk.some(k=>k.startsWith('pt_')))L.push('Hai l\'inchiostro del Conte sulle dita. Con quello si firma, non si vive.');
  if(M.best<=n-1&&n>5)L.push('Mai arrivato così in fondo. Ho dovuto prendere la corda lunga.');
  if(n<=2)L.push('Già qui? Non avevo nemmeno coperto la fossa.');
  if(D.fk>0&&D.p.max>0&&n>3)L.push('Avevi ancora una fiaschetta in tasca. L\'ho trovata io. Bevila, la prossima volta.');
  if(near&&near.k=='mimo')L.push('Ti ha mangiato un forziere. Lo scriverò nel registro, ma non ci crederà nessuno.');
  if(near&&near.k=='bomba')L.push('Ti ho raccolto col setaccio.');
  if((D.gi||[]).length)L.push('E i giuramenti chi te li ha chiesti? Qui sotto è già dura di suo.');
  if(D.p.evo)L.push('Quell\'arma non sembrava più un\'arma. Peccato: un po\' mi ci ero affezionato.');
  if(M.dth%10==0)L.push('Con questa fanno '+M.dth+'. La fossa ormai ha la tua forma.');
  if(f=='avanti')L.push('Tua moglie ha lasciato il pane. Mangia, poi riscendi: ce ne sono altri da riportare.');if(f=='voltato')L.push('La candela non si è spenta nemmeno stanotte.');
  M.last={n,boss:!!b};return L.length&&Math.random()<.85?'«'+pick(L)+'» — Tano, becchino':pick(DBECCO)}
/* a ogni passo */
function dunPatti(D){const P=D.p;if(P.evo&&P.atn!==P.eva){const f=P.eva!=null;P.eva=P.atn;if(f)dunEvoHit(D)}
  if(D.boss&&D.clear&&D.ptn!==D.n){D.ptn=D.n;const s=(D.meta||{}).st;if(s&&(D.gi||[]).length>=3)s.gi3=(s.gi3||0)+1;dunPactPut(D)}}
