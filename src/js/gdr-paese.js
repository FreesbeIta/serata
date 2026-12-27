/* =====================================================================
   🍷 CANTINA MALEDETTA — paese: talenti, incantesimi, missioni,
   compagni, trofei e bestiario, rinascita, backup del salvataggio
   ===================================================================== */
function rgTal(k){const R=rgR();if(!R.tp||(R.tal[k]||0)>=5)return;R.tp--;R.tal[k]=(R.tal[k]||0)+1;save();beep(980,.08,.1,'triangle');rgSkills(1)}
function rgScrap(id){const n=rScrap(rgR(),id);closeSheets();if(!n)return;save();beep(240,.12,.15,'square');toast('+'+n+' 💠');rgBag(1)}
function rgEnch(keep){const R=rgR();
  screen({keep,top:{title:'⚒️ Fabbro'},body:`<div class="rgold">🪙 <b>${rFmt(R.gold)}</b> &nbsp; 💠 <b>${R.ess}</b></div><div class="rtabs"><button onclick="rgForge()">Potenzia</button><button class="on">Incanta</button></div><p class="muted">Con le essenze 💠 tieni forte l'oggetto che ami. Le ottieni smontando oggetti, dalle missioni e dai trofei.</p><div class="rbox">${rOrd(R).map(i=>rItem(R,i,`rgEnchOpen(${i.id})`)).join('')}</div>`,foot:rgBack(R)});RBACK=rgLeaveSub}
function rgEnchOpen(id){const R=rgR(),i=rById(R,id),b=(w,t,c,ok)=>`<button class="btn sec" ${ok&&R.ess>=c?'':'disabled'} onclick="rgEnchGo(${id},'${w}')">${t} · ${c} 💠</button>`;closeSheets();
  sheet(`<div class="center"><div class="logo">${RKE(i.k)}</div><h2 style="color:${RR[i.r].c}">${rName(i)}</h2><p class="muted">${RR[i.r].t} · livello ${i.l}</p>${i.a.map(x=>`<p>${RA[x].e} ${RA[x].t}: ${RA[x].d}</p>`).join('')||'<p class="muted">Nessun effetto</p>'}<p>Hai <b>${R.ess}</b> 💠</p></div>
   ${b('l',i.l<R.max?`Porta al livello ${R.max}`:'Livello già al massimo',rLvP(i),i.l<R.max)}${i.a.length?b('a','Cambia effetti a caso',rReP(i),true):''}${i.r<3?b('r','Rendi '+RR[i.r+1].t.toLowerCase(),rUpP(i),true):''}<button class="link" onclick="closeSheets()">Chiudi</button>`)}
function rgEnchGo(id,w){if(!rEnch(rgR(),id,w))return toast('Non si può');save();tune([659,880,1175]);rgEnch(1);rgEnchOpen(id)}

function rgQuests(keep){const R=rgR();
  screen({keep,top:{title:'📜 Missioni'},body:`<p class="muted">Valgono in qualsiasi piano. Quando ne ritiri una, ne arriva un'altra.</p>${R.qs.map((q,i)=>`<section class="card"><div class="ch"><h2 style="font-size:18px">${RQ[q.k][0]} ${RQ[q.k][1](q.n,q.a)}</h2></div>${rBar(q.p,q.n,'#4ff0a8',q.p+' / '+q.n)}<p style="margin:10px 0 0">Premio: 🪙 ${rFmt(q.g)} e ${q.e} 💠</p>${q.p>=q.n?`<button class="btn gold" style="margin-top:10px" onclick="rgClaim(${i})">Ritira</button>`:`<button class="link sm" style="margin-top:8px" onclick="rgQSkip(${i})">Cambia missione (🪙 ${rFmt(rRefP(R))})</button>`}</section>`).join('')}`,foot:rgBack(R)});RBACK=rgLeaveSub}
function rgClaim(i){const q=rClaim(rgR(),i);if(!q)return;save();confetti();tune([659,784,1047]);toast('+'+rFmt(q.g)+' 🪙 e +'+q.e+' 💠');rgQuests(1)}
function rgQSkip(i){const R=rgR(),c=rRefP(R);if(R.gold<c)return toast('Oro insufficiente');R.gold-=c;R.qs.splice(i,1,rQuest(R));save();rgQuests(1)}

function rgPets(keep){const R=rgR();
  screen({keep,top:{title:'🐾 Compagni'},body:`<p class="muted">Ne porti uno alla volta. Cresce a ogni lotta vinta insieme, fino al livello 20.</p>${Object.keys(RPT).map(k=>{const P=RPT[k],h=R.pets[k]!=null;return `<button class="rit" style="--rc:${h?(R.pet==k?'#ffc933':'#b9b4d6'):'#555'}" ${h?`onclick="rgR().pet='${k}';save();rgPets(1)"`:'disabled'}><b class="re">${h?P[0]:'🔒'}</b><span><strong>${h?P[1]:'???'}${h?' · liv. '+rPLv(R.pets[k]):''}</strong><small>${h?P[3]:'Si unisce a te al piano '+P[2]}</small></span>${R.pet==k?rTag('con te'):''}</button>`}).join('')}`,foot:rgBack(R)});RBACK=rgLeaveSub}

function rgTrophies(){const R=rgR(),n=Object.keys(R.tro).length,all=RE.concat(RB_);
  screen({top:{title:'🏆 Trofei'},body:`<div class="rgold">${n}/${RTR.length} · bonus <b>+${n}%</b></div>${RTR.map(t=>`<div class="rsk ${R.tro[t[0]]?'':'off'}"><b>${R.tro[t[0]]?t[1]:'🔒'}</b><span><strong>${t[0]}</strong><small>${t[2]}</small></span></div>`).join('')}
   <h3 class="cap" style="margin-top:22px">Bestiario: ${all.filter(e=>R.bes[e.t]).length}/${all.length}</h3>${all.map(e=>{const k=R.bes[e.t];return `<div class="rsk ${k?'':'off'}"><b>${k?e.e:'❔'}</b><span><strong>${k?e.t:'Mai battuto'}</strong><small>${k?`Teme ${RT[e.w].e} · resiste ${RT[e.r].e} · battuto ${k} volte`:'…'}</small></span></div>`}).join('')}`,foot:rgBack(R)});RBACK=rgLeaveSub}

function rgAsc(){const R=rgR(),ok=R.max>=ASCF;
  screen({top:{title:'🔄 Rinascita'},body:`<div class="center"><div class="logo xl">🔄</div><h1>Ricomincia, più forte</h1><p class="sub">${R.asc?`Sei rinato ${R.asc} ${R.asc>1?'volte':'volta'}. `:''}Ogni rinascita dà +12% danni e vita e +10% oro, per sempre.</p></div>
   <section class="card"><h3 class="cap">Tieni</h3><p style="margin:0">Maestrie, compagni, trofei, bestiario ed essenze 💠</p></section><section class="card"><h3 class="cap">Perdi</h3><p style="margin:0">Livello, abilità, talenti, oggetti, oro, missioni in corso e piani raggiunti</p></section>${ok?'':`<p class="center muted">Serve il piano ${ASCF}. Sei al ${R.max}.</p>`}`,
   foot:(ok?`<button class="btn big" onclick="rgAscAsk()">Rinasci</button>`:'')+rgBack(R)});RBACK=rgLeaveSub}
function rgAscAsk(){sheet(`<h2>Rinascere davvero?</h2><p class="muted center">Torni al livello 1 e al piano 1. Non si può annullare.</p><button class="btn" onclick="closeSheets();const n=rAscend(rgR());if(n){S.rpg=n;save();confetti();rgTown()}">Sì, rinasci</button><button class="btn sec" onclick="closeSheets()">Non ancora</button>`)}

/* Backup: un codice di testo da copiare o incollare (il salvataggio vive solo su questo telefono) */
const rgEnc=()=>btoa(unescape(encodeURIComponent(JSON.stringify(S.rpg))));
function rgDec(t){try{const R=JSON.parse(decodeURIComponent(escape(atob(t.trim()))));const num=['lv','xp','gold','max','f','v','d','pts','pot','nid'].every(k=>typeof R[k]=='number'&&isFinite(R[k])),inv=Array.isArray(R.inv)&&R.inv.every(i=>typeof i.id=='number'&&RTN[i.k]&&RR[i.r]&&typeof i.l=='number'&&typeof i.p=='number'&&Array.isArray(i.a)&&i.a.every(x=>RA[x]));
  if(typeof R.name!='string'||!num||!inv||!R.mkt||!R.mast||!rById(R,R.eq.w))return null;R.name=R.name.slice(0,14);R.run=null;R.mkt={idx:{},stock:[]};if(R.pet&&!RPT[R.pet])R.pet=null;R.qs=[];return rMig(R)}catch(e){return null}}
function rgCode(){const R=rgR();screen({top:{title:'💾 Backup'},body:`<p>Il gioco si salva solo su questo telefono. Con questo codice puoi tenerne una copia o spostarlo su un altro.</p><section class="card"><h3 class="cap">Il tuo codice</h3><textarea id="rc1" class="rin" rows="4" readonly aria-label="Codice di backup">${rgEnc()}</textarea><button class="btn sec" style="margin-top:10px" onclick="rgCopy()">Copia il codice</button></section>
   <section class="card"><h3 class="cap">Carica un codice</h3><textarea id="rc2" class="rin" rows="4" placeholder="Incolla qui" aria-label="Codice da caricare"></textarea><button class="btn sec" style="margin-top:10px" onclick="rgLoad()">Carica</button></section>`,foot:rgBack(R)});RBACK=rgLeaveSub}
function rgCopy(){const t=$('#rc1');t.select();const ok=()=>toast('Codice copiato'),ko=()=>toast('Tieni premuto sul codice e copia');try{navigator.clipboard.writeText(t.value).then(ok,ko)}catch(e){ko()}}
let RLD=null;function rgLoad(){RLD=rgDec($('#rc2').value);if(!RLD)return toast('Codice non valido');sheet(`<h2>Caricare ${esc(RLD.name)}?</h2><p class="muted center">Livello ${RLD.lv}, piano ${RLD.max}. Sostituisce l'eroe che hai ora.</p><button class="btn" onclick="S.rpg=RLD;save();closeSheets();rgTown()">Carica</button><button class="btn sec" onclick="closeSheets()">Annulla</button>`)}

/* Vocazione e ridistribuzione */
function rgCls(){const R=rgR();if(R.lv<10)return;screen({top:{title:'Vocazione'},body:`<div class="center"><h1>Chi vuoi diventare?</h1><p class="sub">${R.cls?'Cambiare costa 15 💠.':'La prima scelta è gratis.'} Cresce ai livelli 25 e 40.</p></div>${Object.keys(RCL).map(k=>`<button class="rit rbv" style="--rc:${R.cls==k?'#4ff0a8':'#ffc933'}" onclick="rgClsGo('${k}')"><b class="re">${RCL[k][0]}</b><span><strong>${RCL[k][1]}</strong><small>${RCL[k][2]}</small></span></button>`).join('')}`,foot:'<button class="btn sec" onclick="rgSkills()">Indietro</button>'});RBACK=rgSkills}
function rgClsGo(k){const R=rgR();if(R.cls==k)return rgSkills();if(R.cls){if(R.ess<15)return toast('Servono 15 💠');R.ess-=15}R.cls=k;save();confetti();tune([523,659,784,1047]);toast('Ora sei: '+RCL[k][1]);rgSkills()}
function rgResp(){const R=rgR();if(R.ess<5)return toast('Servono 5 💠');R.ess-=5;rRespec(R);save();toast('Punti restituiti');rgSkills(1)}

/* Taverna, regalo del giorno, guida, comodità */
function rgTav(keep){const R=rgR();
  screen({keep,top:{title:'🏠 Taverna'},body:`<div class="rgold">🪙 <b>${rFmt(R.gold)}</b></div><p class="muted">Migliorie permanenti: restano anche se perdi. I prezzi salgono con il piano raggiunto.</p>${Object.keys(RUP).map(k=>{const U=RUP[k],l=R.up[k]||0,c=rTavP(R,k),mx=l>=U[3];return `<button class="rit" style="--rc:${mx?'#4ff0a8':'#ffc933'}" ${mx?'disabled':''} onclick="rgTavGo('${k}')"><b class="re">${U[0]}</b><span><strong>${U[1]} ${'●'.repeat(l)+'○'.repeat(U[3]-l)}</strong><small>${U[2]} per grado</small></span>${mx?rTag('al massimo'):`<em class="rtag ${R.gold<c?'no':'gold'}">🪙 ${rFmt(c)}</em>`}</button>`}).join('')}`,foot:rgBack(R)});RBACK=rgLeaveSub}
function rgTavGo(k){const R=rgR();if((R.up[k]||0)>=RUP[k][3])return;if(!rTav(R,k))return toast('Oro insufficiente');save();tune([523,784,1047]);toast(RUP[k][1]+': grado '+R.up[k]);rgTav(1)}
function rgDaily(){const R=rgR(),g=rDaily(R,Date.now());if(!g)return;save();confetti();tune([659,784,1047]);toast(`🎁 Giorno ${g.s}: +${rFmt(g.g)} 🪙, +2 💠${g.c?' e '+RCI[g.c][0]+' '+RCI[g.c][1]:''}`);rgTown()}
function rgBestGo(){const R=rgR(),n=rBest(R);if(R.run)R.run.hp=Math.min(R.run.hp,rStats(R).hp);save();toast(n?'Indossati '+n+' oggetti migliori':'Hai già addosso il meglio');if(n)beep(700,.07,.1,'triangle');rgBag(1)}
function rgSellAll(){const R=rgR();let g=0,n=0;R.inv.filter(i=>i.r==0&&!Object.values(R.eq).includes(i.id)).forEach(i=>{g+=rSell(R,i.id);n++});if(!n)return;save();tune([1047,784]);toast(`Venduti ${n} oggetti: +${rFmt(g)} 🪙`);rgMarket(null,1)}
function rgGuide(){sheet(`<h2>📖 Guida</h2><div class="rgd">
 <p><b>Attacco.</b> Ogni arma ha la sua prova: più sei preciso, più fai male.</p>
 <p><b>Stili.</b> 🎯 Preciso è più facile ma fa meno danno. 💢 Rischioso è più difficile e fa il 35% in più.</p>
 <p><b>🔗 Combo.</b> I colpi riusciti di fila aumentano il danno. Se sbagli o ti colpiscono in pieno, cala.</p>
 <p><b>Guardia.</b> È la barra azzurra del nemico. Colpi buoni e parate la consumano: quando si spezza lui salta il turno e il tuo colpo dopo fa +50%.</p>
 <p><b>Mosse nemiche.</b> Le vedi prima di agire. 💥 Colpo caricato e 💚 cura si interrompono con un attacco perfetto o uno speciale. Contro la 🛡️ guardia alta usa una tecnica o Difendi.</p>
 <p><b>⚡ Energia.</b> Si carica colpendo. A 50 puoi usare la tecnica dell'arma, a 100 il colpo speciale.</p>
 <p><b>Parata.</b> Tocca quando i due cerchi coincidono.</p>
 <p><b>Debolezze.</b> L'arma giusta fa ×1,4, quella sbagliata ×0,75. Porta sempre un'arma di riserva.</p>
 <p><b>Crescita.</b> Metti i punti nella statistica della tua arma, scegli una vocazione al livello 10, potenzia dal fabbro e compra le migliorie della taverna.</p></div><button class="btn sec" onclick="closeSheets()">Chiudi</button>`)}
