/* =====================================================================
   🗡️ SOTTERRANEI — ciò che lega gli altri sistemi
   D.cor  corruzione 0-100: sale scendendo, alza reliquie e pericolo
   M.bst  quanto conosci ogni specie: sblocca il suo punto debole
   D.sig  sigilli: ogni missione vinta sul piano indebolisce il guardiano
   Fine partita: i passi avanti fatti, anche quando cadi.
   ===================================================================== */
/* ---------- Corruzione ---------- */
const dCor=D=>D.day?0:D.cor||0;
function dunCorAdd(D,n){if(D.day)return;const a=dCor(D),b=Math.max(0,Math.min(100,a+n));D.cor=b;D.p.cor=b;const M=D.meta;if(M&&M.run)M.run.cor=b;if(D.ui||D.tst)for(const [t,x] of [[25,'🟣 Contaminato: alcuni nemici sono corrotti'],[50,'🟣 L\'abisso ti ha visto'],[75,'🟣 Le cure funzionano peggio']])if(a<t&&b>=t)D.sq.push({t:.5,f:()=>{D.ban={t:3.2,txt:x}}})}
const dCorHl=D=>dCor(D)>=75?.6:1;
function dunCorSpawn(D,e){if(e.crx)return;e.crx=1;const c=dCor(D);if(c<25||e.k=='boss'||e.k=='totem'||e.nem||e.cap||e.k=='ladro'||e.k=='doppio'||Math.random()>c/100*.4)return;e.cor=1;e.hp=Math.round(e.hp*1.3);e.max=Math.round(e.max*1.3);e.dmg*=1.15}
/* ---------- Bestiario ---------- */
const DBST={
 ratto:['veleno','Ti gira intorno e salta quando sei fermo.'],pipi:['fulmine','Vola a zigzag: aspettalo, non inseguirlo.'],schel:['gelo','Tiene le distanze. Chiudilo in un angolo.'],fungo:['fuoco','Non si muove, ma spara in cerchio.'],
 cing:['gelo','Carica in linea retta: spostati di lato e finisce contro il muro.'],slime:['fuoco','Si divide in due quando muore.'],ragno:['fuoco','Lascia due piccoli: colpiscilo con un attacco ad area.'],zombi:['fulmine','A volte si rialza. Spingilo nel vuoto e non torna.'],
 mago:['veleno','Si teletrasporta appena ti avvicini.'],occhio:['fulmine','Prima del raggio si ferma: è il momento dello scatto.'],yeti:['fuoco','Rallenta chi colpisce.'],golem:['gelo','Troppo pesante per volare, ma lento.'],pianta:['fuoco','Resta al suo posto e sputa veleno.']};
const DBK=[10,25,60],dBst=(M,k)=>((M&&M.bst)||{})[k]||0,dBstL=(M,k)=>{const n=dBst(M,k);return n>=60?3:n>=25?2:n>=10?1:0};
const DSTT={fuoco:e=>e.burn>0,gelo:e=>e.slow>0||e.frz>0,fulmine:e=>e.shk>0,veleno:e=>e.poi>0&&e.pt>0};
/* sai il punto debole e gli hai messo addosso quell'elemento: +35%. Specie nota del tutto: +10% */
function dunKnMul(D,e,src){const M=D.meta,P=D.p;let m=1;if(!D.day&&DBST[e.k]){const l=dBstL(M,e.k);if(l>1&&DSTT[DBST[e.k][0]](e)){m*=1.35;if(src&&!(e.dbs>D.t)){e.dbs=D.t+2.5;dunSay(D,e.x,e.y-e.r-22,'Punto debole!',DEL[DBST[e.k][0]].c)}}if(l>2)m*=1.1}if(P.abi)m*=1+dCor(D)/200;return m}
function dunKnAdd(D,k,n){const M=D.meta;if(!M||D.day||!DBST[k])return;const b=M.bst||(M.bst={}),a=dBstL(M,k);b[k]=(b[k]||0)+n;const l=dBstL(M,k);if(l>a&&l==2)D.sq.push({t:.4,f:()=>{D.ban={t:3.4,txt:DEL[DBST[k][0]].e+' '+dCrPl(k)[0].toUpperCase()+dCrPl(k).slice(1)+': deboli a '+DEL[DBST[k][0]].t.toLowerCase()}}})}
DPK.abisso=['🟣','Figlio dell\'abisso','Più sei corrotto, più fai male: fino a +50% danni',P=>{P.abi=1},P=>!P.abi&&(P.cor||0)>=20];
/* ---------- Passo ---------- */
function dunAbisso(D,dt){const M=D.meta;if(!M)return;D.p.cor=dCor(D);
  if(D.abr!==D.n){D.abr=D.n;D.abc=0;if(D.n>1&&D.abn)dunCorAdd(D,2);D.abn=1;if(D.kind=='fonte')dunCorAdd(D,-10);if(D.n%5==1)D.sig=0;
    if(D.boss&&D.sig>0&&!D.day){const b=D.en.find(e=>e.k=='boss'),g=Math.min(3,D.sig);if(b){b.hp=Math.round(b.max*(1-.1*g));D.sq.push({t:1.6,f:()=>{D.ban={t:3.4,txt:'🔗 '+(g==1?'Un sigillo spezzato':g+' sigilli spezzati')+': parte già ferito'}}})}}
    if(dCor(D)>=50&&/lotta|elite/.test(D.kind)&&(D.ui||D.tst)&&Math.random()<.28)D.sq.push({t:5,f:()=>{if(D.clear)return;const q=dunSpot(D,(x,y)=>-Math.abs(Math.hypot(x-D.p.x,y-D.p.y)-200)),e=dunMk(D,'doppio',q.x,q.y);e.aw=1;e.at='charge';e.hp=e.max=Math.round(e.max*.7);D.en.push(e);D.ban={t:2.8,txt:'🪞 Dall\'abisso esce qualcuno come te'}}})}
  for(const e of D.en)if(!e.crx)dunCorSpawn(D,e);
  if(!D.abc&&!D.day&&(D.ms&&D.ms.win||D.kind=='fuga'&&D.p.y<WT+70)){D.abc=1;D.sig=(D.sig||0)+1;if(M.run)M.run.sig=D.sig;if(D.sig<4)dunSay(D,D.p.x,D.p.y-62,'🔗 Sigillo spezzato','#ffd24a')}}
function dunAbKill(D,e){dunKnAdd(D,e.k,1);if(e.cor&&Math.random()<.3)dunRqAdd(D,1,e.x,e.y)}
function dunCorDraw(x,D){const T=D.t;for(const e of D.en)if(e.cor&&!e.dead&&!(e.sp>0)){x.strokeStyle=`rgba(190,110,255,${.55+.25*Math.sin(T*5+e.ph)})`;x.lineWidth=2.2;x.beginPath();x.ellipse(e.x,e.y+e.r*.85,e.r*1.25,e.r*.5,0,0,7);x.stroke();for(let i=0;i<3;i++){const q=(T*.8+i*.33+e.ph)%1;x.fillStyle=`rgba(200,130,255,${.8*(1-q)})`;dCi(x,e.x+Math.sin(i*2.4+T*2)*e.r*.9,e.y+e.r*.6-q*30,2.6*(1-q)+.4)}}
  const c=dCor(D);if(c>=50&&!DLOW){const g=x.createRadialGradient(D.p.x,D.p.y,150,D.p.x,D.p.y,330);g.addColorStop(0,'rgba(90,20,140,0)');g.addColorStop(1,`rgba(90,20,140,${.12+.16*(c-50)/50})`);x.fillStyle=g;x.fillRect((D.cx0||0)-20,(D.cy||0)-20,(D.vw||VW)+40,(D.vh||D.V)+40)}}

/* ---------- Schede ---------- */
function dunBstH(M){const K=Object.keys(DBST),n=K.filter(k=>dBst(M,k)>0).length,tot=Math.round(K.reduce((s,k)=>s+Math.min(1,dBst(M,k)/60),0)/K.length*100);return `<section class="pn"><div class="ph"><h3>Bestiario</h3><em>${tot}%</em></div>${n?'':'<p class="nt">Ogni nemico abbattuto ti insegna qualcosa sulla sua specie.</p>'}<div class="bcr bst">${K.map(k=>{const q=dBst(M,k);return q?`<button onclick="dunBstSh('${k}')">${dunImg(dunCrIco(k),DCR[k][0])}<span>${DCR[k][0]}</span><i><u style="width:${Math.min(100,q/60*100)}%"></u></i></button>`:`<button class="no" disabled><b>?</b><span>???</span><i></i></button>`}).join('')}</div></section>`}
function dunBstSh(k){const M=dunMeta(),q=dBst(M,k),l=dBstL(M,k),w=DEL[DBST[k][0]],r=(ok,e,t,s)=>`<p><b>${ok?e:'❔'}</b><span><strong>${ok?t:'Ancora non lo sai'}</strong><small>${s}</small></span></p>`;sheet(`<div class="fer">${dunImg(dunCrIco(k),DCR[k][0])}</div><h2>${DCR[k][0]}</h2><p class="muted center">Conoscenza ${Math.min(100,Math.round(q/60*100))}%</p><div class="dyl">${r(l>0,'👁️',DBST[k][1],l>0?'Come si comporta':'A 10 abbattuti')}${r(l>1,w.e,'Punto debole: '+w.t.toLowerCase(),l>1?'+35% danni finché ha addosso questo elemento':'A 25 abbattuti')}${r(l>2,'🎓','Specie conosciuta','+10% danni'+(l>2?'':', a 60 abbattuti'))}</div><p class="nt">Studiare una creatura ferita vale come 15 abbattuti.</p><button class="btn sec" onclick="closeSheets()">Chiudi</button>`)}
/* a fine partita: a che punto sono le cose, dalla più vicina */
function dunSteps(M,D){const L=[],w=D.p.w,add=(i,t,a,b)=>{if(b>0)L.push([i,t,Math.min(1,a/b),Math.min(a,b)+' su '+b])};if(M.ct){const c=dCo(M.ct.id);add('📜',c[2],M.ct.p||0,c[3])}
  const s=(M.ws||{})[w],i=s?(s.t||[]).length:3;if(s&&i<3)add(DWP[w].e,'Storia di: '+dWName(M,w),DWT[i][1](s),DWT[i][2]);
  const b=Object.keys(DBO).filter(k=>dBoL(M,k)<DBO[k][2]&&(!DBO[k][4]||(M.ge||{})[DBO[k][4]])).sort((a,c)=>dBoC(a,dBoL(M,a))-dBoC(c,dBoL(M,c)))[0];if(b)add('💠','Al borgo: '+DBO[b][1],M.rq||0,dBoC(b,dBoL(M,b)));
  if(M.crw&&(M.cr||{})[M.crw]&&M.cr[M.crw].l<10)add('🐾',DCR[M.crw][0]+' al livello '+(M.cr[M.crw].l+1),M.cr[M.crw].x||0,dCrN(M.cr[M.crw].l));
  const k=Object.keys(DBST).filter(q=>dBst(M,q)>0&&dBst(M,q)<60).map(q=>[q,DBK.find(z=>z>dBst(M,q))]).sort((a,c)=>dBst(M,c[0])/c[1]-dBst(M,a[0])/a[1])[0];if(k)add('📖','Bestiario: '+DCR[k[0]][0].toLowerCase(),dBst(M,k[0]),k[1]);
  L.sort((a,c)=>c[2]-a[2]);return L.length?`<section class="card stp"><b>Passi avanti</b>${L.slice(0,4).map(q=>`<div class="stt"><b>${q[0]}</b><div><strong>${q[1]}</strong><i><u style="width:${q[2]*100}%"></u></i><small>${q[2]>=1?'Pronto':q[3]}</small></div></div>`).join('')}</section>`:''}
