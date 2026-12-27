/* =====================================================================
   🍷 CANTINA MALEDETTA — schermate: eroe, paese, zaino, mercato, fabbro,
   discesa (stanze ed eventi). Il combattimento è in js/gdr-lotta.js.
   ===================================================================== */
const rgR=()=>S.rpg;
const rTag=(k,x)=>`<em class="rtag">${k}${x?' '+x:''}</em>`;
const rAff=i=>i.a.map(x=>`<span title="${RA[x].d}">${RA[x].e}</span>`).join('');
const rBar=(v,m,c,t)=>`<div class="rbar"><i style="width:${Math.max(0,Math.min(100,v/m*100))}%;background:${c}"></i><b>${t||rFmt(Math.max(0,v))+' / '+rFmt(m)}</b></div>`;

/* L'eroe disegnato: cambia con armatura, livello e arma */
function rHeroSvg(R,wk){
  const q=rEq(R),ar=q.a?RR[q.a.r].c:'#7a6a5a',L=R.lv,t=q.a?Math.min(4,Math.floor((q.a.l-1)/5)):0;
  return `<div class="rhero"><svg viewBox="0 0 100 120" aria-hidden="true">
   ${L>=10?`<path d="M30 50 Q14 90 22 112 L78 112 Q86 90 70 50Z" fill="${L>=25?'#8b1e3f':'#4a2a7a'}"/>`:''}
   <rect x="36" y="88" width="11" height="24" rx="4" fill="#3a3158"/><rect x="53" y="88" width="11" height="24" rx="4" fill="#3a3158"/>
   <rect x="20" y="56" width="13" height="30" rx="6" fill="${ar}"/><rect x="67" y="56" width="13" height="30" rx="6" fill="${ar}"/>
   <rect x="30" y="50" width="40" height="44" rx="11" fill="${ar}"/><rect x="30" y="80" width="40" height="6" fill="#2b2146"/><rect x="46" y="78" width="8" height="10" rx="2" fill="#ffc933"/>
   ${t>0?'<path d="M36 60h28M36 68h28" stroke="rgba(0,0,0,.25)" stroke-width="3"/>':''}${t>1?`<circle cx="28" cy="55" r="9" fill="${ar}" stroke="rgba(255,255,255,.4)" stroke-width="2"/><circle cx="72" cy="55" r="9" fill="${ar}" stroke="rgba(255,255,255,.4)" stroke-width="2"/>`:''}
   <circle cx="50" cy="31" r="19" fill="#f2c9a0"/><path d="M31 29a19 19 0 0 1 38 0q-19-9-38 0Z" fill="#5a3420"/>
   <circle cx="43" cy="33" r="2.6" fill="#1b1430"/><circle cx="57" cy="33" r="2.6" fill="#1b1430"/><path d="M43 41q7 5 14 0" stroke="#1b1430" stroke-width="2.4" fill="none" stroke-linecap="round"/>
   ${L>=20?'<path d="M33 16l5-12 7 8 5-11 5 11 7-8 5 12Z" fill="#ffc933"/>':q.h?`<path d="M30 27a20 20 0 0 1 40 0Z" fill="${ar}" stroke="rgba(255,255,255,.35)" stroke-width="2"/>`:''}
  </svg><span class="rwp">${RKE(wk||q.w.k)}</span></div>`;
}

/* ---------- Ingresso e creazione ---------- */
function rgStart(){stopAll();CUR=null;INGAME=false;SER=null;closeSheets();if(!S.rpg)return rgNew();rMig(S.rpg);rgTown()}
let RNW='spada';
function rgNew(k){
  const nm=$('#rn')?$('#rn').value:(S.players[0]||'');if(k)RNW=k;
  screen({keep:!!k,top:{title:''},body:`<div class="hero sm"><div class="logo">🍷</div><h1>Cantina Maledetta</h1><p class="sub">Sotto la taverna c'è una cantina che non finisce mai. In fondo, dicono, la bottiglia perfetta. Nessuno è tornato sobrio.</p></div>
   <section class="card"><h3 class="cap">Il tuo eroe</h3><input id="rn" class="rin" maxlength="14" placeholder="Nome" value="${esc(nm)}" aria-label="Nome dell'eroe"></section>
   <section class="card"><h3 class="cap">Prima arma</h3><div class="rwsel">${RK.map(x=>`<button class="${x==RNW?'on':''}" onclick="rgNew('${x}')"><b>${RT[x].e}</b>${RT[x].t}</button>`).join('')}</div><p style="margin:12px 0 0">${RT[RNW].how}</p><p class="muted" style="margin:6px 0 0">Potrai trovarle e usarle tutte.</p></section>`,
   foot:`<button class="btn big" onclick="rgCreate()">Entra nella taverna</button>`});
}
function rgCreate(){S.rpg=rHero0(($('#rn').value||'').trim()||'Eroe',RNW);save();rgTown()}

/* ---------- Paese ---------- */
function rgHead(R){const st=rStats(R);return `<section class="card rcard">${rHeroSvg(R)}<div class="rinf"><h2>${esc(R.name)} <small>${R.cls?RCL[R.cls][0]+' ':''}Liv. ${R.lv}${R.asc?' · 🔄'+R.asc:''}</small></h2>${rBar(R.xp,rNeed(R.lv),'#7c5cff',`Esperienza ${Math.floor(R.xp/rNeed(R.lv)*100)}%`)}
   <p>⚔️ <b>${rFmt(st.atk)}</b> ❤️ <b>${rFmt(st.hp)}</b> 🛡️ <b>${Math.round((1-st.red)*100)}%</b></p><p>🪙 <b>${rFmt(R.gold)}</b> 🧪 <b>${R.pot}</b> 💠 <b>${R.ess}</b> 🕯️ <b>${R.max}</b></p></div></section>`}
function rgTown(){
  stopAll();const R=rgR(),run=R.run;R.chain=null;const tr=rTroCheck(R);if(tr.length){save();toast('🏆 Trofeo: '+tr.map(t=>t[0]).join(', '))}const fm=RFM[rFmod(R.max)],mi=Math.ceil(R.max/5)*5,qd=R.qs.filter(q=>q.p>=q.n).length,sp=R.pts+R.tp+(R.lv>=10&&!R.cls?1:0),rk=rRiskT(R,R.max);
  screen({top:{title:'🍷 Cantina Maledetta'},body:`${rgHead(R)}
   ${R.day.d!==rDay(Date.now())?`<button class="rit rbv" style="--rc:#ffc933" onclick="rgDaily()"><b class="re">🎁</b><span><strong>Regalo del giorno</strong><small>Oro, essenze e ogni 3 giorni un oggetto. Torna ogni giorno: cresce.</small></span></button>`:''}<div class="rmenu"><button onclick="rgBag()"><b>🎒</b>Zaino<small>${R.inv.length}/${rInvMax(R)}</small></button><button onclick="rgMarket()"><b>🏪</b>Mercato<small>Compra e vendi</small></button>
   <button onclick="rgForge()"><b>⚒️</b>Fabbro<small>Potenzia</small></button><button onclick="rgSkills()" class="${sp?'hot':''}"><b>📈</b>Abilità<small>${sp?sp+' punti':'A posto'}</small></button>
   <button onclick="rgQuests()" class="${qd?'hot':''}"><b>📜</b>Missioni<small>${qd?qd+' da ritirare':'3 attive'}</small></button><button onclick="rgPets()"><b>🐾</b>Compagni<small>${Object.keys(R.pets).length}/${Object.keys(RPT).length}</small></button>
   <button onclick="rgTrophies()"><b>🏆</b>Trofei<small>${Object.keys(R.tro).length}/${RTR.length}</small></button><button onclick="rgAsc()" class="${R.max>=ASCF?'hot':''}"><b>🔄</b>Rinascita<small>${R.max>=ASCF?'Pronta':'Piano '+ASCF}</small></button><button onclick="rgTav()"><b>🏠</b>Taverna<small>Migliorie</small></button></div>
   <section class="card"><h3 class="cap">Prossimo obiettivo</h3><p style="margin:0">Batti il boss del piano ${R.max}: <b>${rBoss(R.max).e} ${rBoss(R.max).t}</b>. Teme ${RT[rBoss(R.max).w].e} ${RT[rBoss(R.max).w].t.toLowerCase()}, resiste a ${RT[rBoss(R.max).r].e} ${RT[rBoss(R.max).r].t.toLowerCase()}.</p><p style="margin:8px 0 0">Per te adesso è: <b>${rk[2]} ${rk[1]}</b></p>${fm?`<p style="margin:8px 0 0">Regola del piano: <b>${fm[0]} ${fm[1]}</b>. ${fm[2]}.</p>`:''}</section>
   <section class="card"><h3 class="cap">La scalata · ${rBio(R.max).t}</h3>${rBar(R.max-1-(mi-5),5,'#ffc933','Piano '+R.max+' · forziere al '+mi)}<p style="margin:8px 0 0">Batti il boss del piano ${mi}: forziere con un oggetto <b>${mi%10?'epico':'unico ✦'}</b> e 10 💠.</p></section>
   ${run?'':`<button class="link" onclick="rgPick()">Scegli un piano più facile per allenarti</button>`}<p class="center"><button class="link sm" style="display:inline-block;margin:0 10px" onclick="rgGuide()">📖 Guida</button><button class="link sm" style="display:inline-block;margin:0 10px" onclick="rgCode()">💾 Backup</button></p><p class="center muted">Si salva da solo a ogni passo.</p>`,
   foot:run?`<button class="btn big" onclick="rgRoom()">🕯️ Riprendi: piano ${run.f}, stanza ${run.r}</button>`:`<button class="btn big" onclick="rgDive(${R.max})">🕯️ Scendi al piano ${R.max}</button>`});
}
function rgPick(){const R=rgR();sheet(`<h2>Quale piano?</h2><div class="rfl">${Array.from({length:Math.min(12,R.max)},(_,i)=>R.max-i).map(f=>`<button onclick="closeSheets();rgDive(${f})">${f}</button>`).join('')}</div><button class="btn sec" onclick="closeSheets()">Chiudi</button>`)}

/* ---------- Oggetti ---------- */
function rItem(R,i,act,extra){const on=Object.values(R.eq).includes(i.id),cur=rById(R,R.eq[RT[i.k]?'w':RSL[i.k]]),bet=!on&&(!cur||rSc(i)>rSc(cur)*1.02);
  return `<button class="rit" style="--rc:${RR[i.r].c}" onclick="${act}"><b class="re">${RKE(i.k)}</b><span><strong>${bet?'<i class="rup">▲</i> ':''}${rName(i)}</strong><small>${i.u?'✦ Unico':RR[i.r].t} · liv. ${i.l} · ${[rAtk(i)?'⚔️ '+rFmt(rAtk(i)):'',rHp(i)?'❤️ '+rFmt(rHp(i)):''].filter(Boolean).join(' ')} ${rAff(i)}</small></span>${extra||(on?rTag(i.id==R.eq.w2?'riserva':'in uso'):'')}</button>`}
const rOrd=R=>R.inv.slice().sort((a,b)=>(Object.values(R.eq).includes(b.id)-Object.values(R.eq).includes(a.id))||b.l*2+b.r*3-a.l*2-a.r*3);
function rgBag(keep){const R=rgR();
  screen({keep,top:{title:'🎒 Zaino'},body:`${rgHead(R)}<p class="muted">Tocca un oggetto per usarlo, venderlo o smontarlo in essenze 💠. Puoi portare un'arma in uso e una di riserva: in battaglia le cambi in base al nemico.</p><button class="btn sec" style="margin-bottom:12px" onclick="rgBestGo()">✨ Indossa il meglio</button><p class="muted">▲ segna gli oggetti migliori di quello che usi.</p><div class="rbox">${rOrd(R).map(i=>rItem(R,i,`rgItem(${i.id})`)).join('')}</div>`,foot:rgBack(R)});RBACK=rgLeaveSub}
const rgBack=R=>`<button class="btn sec" onclick="rgLeaveSub()">${R.run&&RSUB?'Torna alla discesa':'Torna in paese'}</button>`;
let RSUB=false;function rgLeaveSub(){if(RSUB&&rgR().run){RSUB=false;return rgRoom()}RSUB=false;rgTown()}
function rgItem(id){const R=rgR(),i=rById(R,id),on=Object.values(R.eq).includes(id),w=!!RT[i.k];
  const cur=w?rEq(R).w:rEq(R)[RSL[i.k]];
  const df=(n,v,c)=>v||c?`<p>${n} <b>${rFmt(v)}</b>${cur&&cur!==i?` <span class="${v>=c?'up':'dn'}">(${v>=c?'+':'−'}${rFmt(Math.abs(v-c))})</span>`:''}</p>`:'';
  sheet(`<div class="center"><div class="logo">${RKE(i.k)}</div><h2 style="color:${RR[i.r].c}">${rName(i)}</h2><p class="muted">${i.u?'✦ Unico':RR[i.r].t} · ${RT[i.k]?RT[i.k].t:RGT[i.k]} · livello ${i.l}</p>${df('⚔️ Attacco',rAtk(i),cur?rAtk(cur):0)}${df('❤️ Vita',rHp(i),cur?rHp(cur):0)}${i.a.map(x=>`<p>${RA[x].e} ${RA[x].t}: ${RA[x].d}</p>`).join('')}${i.u?`<p style="color:#ffb02e">✦ ${RUQ[i.u].d}</p>`:''}${w?`<p class="muted">${RT[i.k].how}</p>`:''}</div>
   ${(w?i.id!=R.eq.w:!on)?`<button class="btn" onclick="rgEquip(${id},0)">Usa</button>`:''}${w&&!on?`<button class="btn sec" onclick="rgEquip(${id},1)">Metti di riserva</button>`:''}
   ${!on&&!R.run?`<button class="btn sec" onclick="rgSellGo(${id},'bag')">Vendi per 🪙 ${rFmt(rSellP(R,i))}</button>`:''}${!on&&!R.run?`<button class="btn sec" onclick="rgScrap(${id})">Smonta: +${rEss(i)} 💠</button>`:''}<button class="link" onclick="closeSheets()">Chiudi</button>`)}
function rgEquip(id,two){const R=rgR(),i=rById(R,id);
  if(RT[i.k]){if(two)R.eq.w2=id;else{const o=R.eq.w;if(R.eq.w2===id||!R.eq.w2)R.eq.w2=o;R.eq.w=id}}else R.eq[RSL[i.k]]=id;
  if(R.run)R.run.hp=Math.min(R.run.hp,rStats(R).hp);save();closeSheets();beep(700,.07,.1,'triangle');rgBag(1)}

/* ---------- Mercato ---------- */
let RMT='buy';
function rgMarket(t,keep){const R=rgR();if(t)RMT=t;if(!R.mkt.stock.length&&!R.mkt.sold)rStock(R);
  const tr=k=>{const d=Math.round((rIdx(R,k)-1)*100);return `<span class="${d>0?'dn':d<0?'up':''}">${RKE(k)} ${d>0?'+':''}${d}%</span>`};
  const buy=R.mkt.stock.map(i=>{const p=rBuyP(R,i);return rItem(R,i,`rgBuyAsk(${i.id})`,`<em class="rtag ${R.gold<p?'no':'gold'}">🪙 ${rFmt(p)}</em>`)}).join('')||'<p class="muted">Banco vuoto: chiedi merce nuova.</p>';
  const sl=rOrd(R).filter(i=>!Object.values(R.eq).includes(i.id)),sell=sl.map(i=>rItem(R,i,`rgSellGo(${i.id},'m')`,`<em class="rtag gold">+${rFmt(rSellP(R,i))}</em>`)).join('')||'<p class="muted">Non hai niente da vendere. Gli oggetti in uso non si vendono.</p>';
  screen({keep,top:{title:'🏪 Mercato'},body:`<div class="rgold">🪙 <b>${rFmt(R.gold)}</b></div><section class="card"><h3 class="cap">Prezzi di oggi</h3><div class="rtr">${RK.concat(RGK).map(tr).join('')}</div><p class="muted" style="margin:8px 0 0">Se compri sale, se vendi scende. Vendi quando un tipo è caro.</p></section>
   <div class="rtabs"><button class="${RMT=='buy'?'on':''}" onclick="rgMarket('buy')">Compra</button><button class="${RMT=='sell'?'on':''}" onclick="rgMarket('sell')">Vendi</button></div>
   ${RMT=='buy'?`<button class="rit" style="--rc:#4ff0a8" onclick="rgPot()"><b class="re">🧪</b><span><strong>Pozione</strong><small>Recupera il ${Math.round(rStats(R).pot*100)}% della vita · ne hai ${R.pot}/${rPotMax(R)}</small></span><em class="rtag ${R.gold<rPotP(R)||R.pot>=rPotMax(R)?'no':'gold'}">🪙 ${rFmt(rPotP(R))}</em></button>${Object.keys(RCI).map(k=>`<button class="rit" style="--rc:#4ff0a8" onclick="rgBuyC('${k}')"><b class="re">${RCI[k][0]}</b><span><strong>${RCI[k][1]}</strong><small>${RCI[k][2]} · ne hai ${R.bag[k]||0}/3</small></span><em class="rtag ${R.gold<rCiP(R,k)||R.bag[k]>=3?'no':'gold'}">🪙 ${rFmt(rCiP(R,k))}</em></button>`).join('')}${buy}<button class="link" onclick="rgRef()">🔄 Merce nuova (🪙 ${rFmt(rRefP(R))})</button><p class="center muted">Gratis dopo ogni boss.</p>`:(sl.some(i=>i.r==0)?`<button class="btn sec" style="margin-bottom:12px" onclick="rgSellAll()">Vendi tutti i comuni (${sl.filter(i=>i.r==0).length})</button>`:'')+sell}`,foot:rgBack(R)});RBACK=rgLeaveSub}
function rgBuyAsk(id){const R=rgR(),i=R.mkt.stock.find(x=>x.id===id),w=!!RT[i.k],same=R.inv.filter(x=>x.k==i.k).sort((a,b)=>rVal(b)-rVal(a))[0],at=w||i.k=='anello',v=x=>at?rAtk(x):rHp(x),p=rBuyP(R,i);
  sheet(`<div class="center"><div class="logo">${RKE(i.k)}</div><h2 style="color:${RR[i.r].c}">${rName(i)}</h2><p>${at?'⚔️ Attacco':'❤️ Vita'} <b>${rFmt(v(i))}</b></p><p class="muted">${same?`Il tuo migliore dello stesso tipo: ${rFmt(v(same))}`:'Non ne hai ancora uno di questo tipo'}</p>${i.a.map(x=>`<p>${RA[x].e} ${RA[x].t}: ${RA[x].d}</p>`).join('')}</div><button class="btn gold" ${R.gold<p?'disabled':''} onclick="rgBuyGo(${id})">Compra per 🪙 ${rFmt(p)}</button><button class="link" onclick="closeSheets()">Lascia stare</button>`)}
function rgBuyGo(id){const R=rgR(),e=rBuy(R,id);R.mkt.sold=1;closeSheets();if(e)return toast(e);save();tune([784,1047]);toast('Comprato! Lo trovi nello zaino');rgMarket(null,1)}
function rgSellGo(id,from){const R=rgR(),p=rSell(R,id);closeSheets();if(!p)return;save();tune([1047,784]);toast('Venduto: +'+rFmt(p)+' 🪙');from=='bag'?rgBag(1):rgMarket(null,1)}
function rgPot(){const R=rgR(),p=rPotP(R);if(R.pot>=rPotMax(R))return toast('Ne porti già il massimo');if(R.gold<p)return toast('Oro insufficiente');R.gold-=p;R.pot++;save();beep(600,.1,.1,'sine');rgMarket(null,1)}
function rgBuyC(k){const R=rgR(),p=rCiP(R,k);if(R.bag[k]>=3)return toast('Ne porti già 3');if(R.gold<p)return toast('Oro insufficiente');R.gold-=p;R.bag[k]=(R.bag[k]||0)+1;save();beep(600,.1,.1,'sine');rgMarket(null,1)}
function rgRef(){const R=rgR(),p=rRefP(R);if(R.gold<p)return toast('Oro insufficiente');R.gold-=p;rStock(R);save();rgMarket(null,1)}

/* ---------- Fabbro e abilità ---------- */
function rgForge(keep){const R=rgR();
  screen({keep,top:{title:'⚒️ Fabbro'},body:`<div class="rgold">🪙 <b>${rFmt(R.gold)}</b> &nbsp; 💠 <b>${R.ess}</b></div><div class="rtabs"><button class="on">Potenzia</button><button onclick="rgEnch()">Incanta</button></div><p class="muted">Ogni potenziamento dà +6% del valore base, fino a +${PMAX}. Riesce sempre, ma costa sempre di più: a volte conviene un oggetto nuovo.</p><div class="rbox">${rOrd(R).map(i=>{const c=rForgeP(i);return rItem(R,i,`rgForgeGo(${i.id})`,i.p>=PMAX?rTag('al massimo'):`<em class="rtag ${R.gold<c?'no':'gold'}">🪙 ${rFmt(c)}</em>`)}).join('')}</div>`,foot:rgBack(R)});RBACK=rgLeaveSub}
function rgForgeGo(id){const R=rgR();if(rById(R,id).p>=PMAX)return toast('È già al massimo');if(!rForge(R,id))return toast('Oro insufficiente');save();beep(180,.12,.2,'square');setTimeout(()=>beep(900,.15,.1,'triangle'),110);vib(30);toast(rName(rById(R,id))+'!');rgForge(1)}
const rPc=(x,n)=>(x*100).toFixed(n||0).replace('.',',')+'%';
function rgSkills(keep){const R=rgR(),st=rStats(R),k0=st.w.k,row=k=>{const N=Object.assign({},R);N[k]++;const n=rStats(N),df=[];if(n.atk>st.atk)df.push('⚔️ '+rFmt(st.atk)+' → '+rFmt(n.atk));if(n.hp>st.hp)df.push('❤️ '+rFmt(st.hp)+' → '+rFmt(n.hp));if(n.crit>st.crit)df.push('🎯 '+rPc(st.crit,1)+' → '+rPc(n.crit,1));if(n.en>st.en)df.push('⚡ '+rPc(st.en)+' → '+rPc(n.en));if(n.red<st.red)df.push('🛡️ '+rPc(1-st.red,1)+' → '+rPc(1-n.red,1));
   return `<div class="rsk"><b>${RST[k][0]}</b><span><strong>${RST[k][1]} ${R[k]}${RSC[k0]==k?' <em class="rtag gold">la tua arma</em>':''}</strong><small>${RST[k][2]}</small><small class="up">${df.join(' · ')}</small></span><button ${R.pts?'':'disabled'} onclick="rgPt('${k}')" aria-label="Aumenta ${RST[k][1]}">+</button></div>`},sp=R.f+R.v+R.d+R.s+R.g,cr=rCr(R),nx=RCLV.find(l=>R.lv<l);
  const cell=(e,t,v)=>`<div><small>${e} ${t}</small><b>${v}</b></div>`;
  screen({keep,top:{title:'📈 Abilità'},body:`${rgHead(R)}${R.news?'<section class="card rlv"><b>Statistiche nuove</b><p>I punti che avevi speso sono tornati: ridistribuiscili come vuoi.</p></section>':''}
   <section class="card"><h3 class="cap">Scheda</h3><div class="rst">${cell('⚔️','Attacco',rFmt(st.atk))}${cell('❤️','Vita',rFmt(st.hp))}${cell('🛡️','Difesa',rPc(1-st.red))}${cell('🎯','Critico',rPc(st.crit))}${cell('💥','Danno critico','×'+st.cd.toFixed(2).replace('.',','))}${cell('⚡','Energia',rPc(st.en))}${cell('🟢','Zone verdi',rPc(st.win))}${cell('🩸','Furto vita',rPc(st.vamp))}${cell('💚','Vita a turno',rPc(st.reg))}</div></section>
   <section class="card"><div class="ch"><h2>Punti da usare: ${R.pts}</h2></div><p class="muted" style="margin:0">Ogni arma cresce con la sua statistica: ${RT[k0].e} ${RT[k0].t} usa ${RST[RSC[k0]][1]}.</p>${Object.keys(RST).map(row).join('')}${sp?`<button class="link sm" onclick="rgResp()">Ridistribuisci tutto (5 💠)</button>`:''}</section>
   <section class="card"><h3 class="cap">Vocazione</h3>${R.lv<10?'<p style="margin:0">Dal livello 10 scegli una vocazione. Si rafforza ai livelli 25 e 40.</p>':R.cls?`<p style="margin:0"><b>${RCL[R.cls][0]} ${RCL[R.cls][1]}</b> · forza ${rPc(cr)}<br>${RCL[R.cls][2]}</p><p class="muted" style="margin:6px 0 0">${nx?'Si rafforza al livello '+nx+'.':'Al massimo.'}</p><button class="link sm" onclick="rgCls()">Cambia (15 💠)</button>`:'<button class="btn gold" onclick="rgCls()">Scegli la tua vocazione</button>'}</section>
   <section class="card"><div class="ch"><h2>Talenti: ${R.tp} punti</h2></div><p class="muted" style="margin:0 0 6px">Uno ogni 3 livelli, fino al grado 5.</p>${Object.keys(RTA).map(k=>{const g=R.tal[k]||0;return `<div class="rsk"><b>${RTA[k][0]}</b><span><strong>${RTA[k][1]} ${'●'.repeat(g)+'○'.repeat(5-g)}</strong><small>${RTA[k][2]}</small></span><button ${R.tp&&g<5?'':'disabled'} onclick="rgTal('${k}')" aria-label="Aumenta ${RTA[k][1]}">+</button></div>`}).join('')}</section>
   <section class="card"><h3 class="cap">Maestria: cresce usando l'arma</h3><p class="muted" style="margin:0 0 6px">Grado 2: tecnica. Grado 5: tecnica più economica. Grado 10: speciali +20%.</p>${RK.map(k=>{const m=rMLv(R.mast[k]);return `<div class="rma"><span>${RT[k].e} ${RT[k].t}</span>${rBar(m,20,'#ffc933','Grado '+m+' · +'+(m*1.5).toFixed(1).replace('.',',')+'% danni')}</div>`}).join('')}</section>
   <section class="card"><h3 class="cap">Tecniche e colpi speciali</h3>${RK.map(k=>`<p style="margin:6px 0">${RT[k].e} <b>${RTC[k].t}</b>: ${RTC[k].d}<br><b>${RT[k].sp}</b>: ${RT[k].sd}</p>`).join('')}</section>
   <p class="center muted">Nemici battuti: ${R.kills} · Sconfitte: ${R.deaths}</p><button class="link" onclick="rgResetAsk()">Ricomincia con un nuovo eroe</button>`,foot:rgBack(R)});RBACK=rgLeaveSub}
function rgPt(k){const R=rgR();if(!R.pts)return;R.pts--;R[k]++;R.news=0;save();beep(880,.08,.1,'triangle');rgSkills(1)}
function rgResetAsk(){sheet(`<h2>Nuovo eroe?</h2><p class="muted center">${esc(rgR().name)}, livello ${rgR().lv}, andrà perso per sempre.</p><button class="btn" onclick="S.rpg=null;save();closeSheets();rgNew()">Sì, ricomincia</button><button class="btn sec" onclick="closeSheets()">No, lo tengo</button>`)}

/* ---------- Discesa ---------- */
function rgDive(f,c){const R=rgR();R.run={f,r:1,hp:1,doors:rDoors(),en:null,b:c?c.b:{},ch:c?c.ch:0,pick:rDrinks(),p2:rFmod(f)=='doppia'};const m=rStats(R).hp;R.run.hp=c?Math.min(m,c.hp+m*.3):m;R.chain=null;save();
  const z=Math.floor((f-1)/5);if(!R.seen['z'+z]){R.seen['z'+z]=1;save();const b=rBio(f);screen({top:{title:`🕯️ Piano ${f}`},body:`<div class="rzone" style="--bc:${b.c}"><p class="kicker">Zona ${z+1}</p><h1>${b.t}</h1><p class="sub">${b.s}</p></div>`,foot:'<button class="btn big" onclick="rgRoom()">Avanti</button>'});RBACK=rgTown;return}rgRoom()}
function rgDeep(){const c=rgR().chain;if(!c)return rgTown();rgDive(c.f,c)}
/* Bevanda: una all'inizio di ogni piano e una dopo ogni élite */
function rgDrinkPick(){const R=rgR(),u=R.run;screen({top:{title:`🍹 Piano ${u.f}`},body:`<div class="center"><div class="logo">🍹</div><h1>Cosa bevi?</h1><p class="sub">L'effetto dura finché non risali in paese. Si sommano.</p></div>${u.pick.map(k=>`<button class="rit rbv" style="--rc:#ffc933" onclick="rgSip('${k}')"><b class="re">${RBV[k][0]}</b><span><strong>${RBV[k][1]}${u.b[k]?' ×'+(u.b[k]+1):''}</strong><small>${RBV[k][2]}</small></span></button>`).join('')}`});RBACK=rgTown}
function rgSip(k){const R=rgR(),u=R.run,m=rStats(R).hp;u.b[k]=(u.b[k]||0)+1;u.pick=u.p2?rDrinks():null;u.p2=false;const n=rStats(R).hp;u.hp=Math.max(1,Math.min(n,u.hp+Math.max(0,n-m)));if(Object.values(u.b).reduce((a,b)=>a+b,0)>=5)R.cnt.bev5=1;save();beep(500,.15,.1,'sine');rgRoom()}
const rgBevs=u=>Object.keys(u.b||{}).length?`<div class="rtr" style="margin-top:8px">${Object.entries(u.b).map(([k,n])=>`<span title="${RBV[k][2]}">${RBV[k][0]}${n>1?'×'+n:''}</span>`).join('')}</div>`:'';
const RDO={lotta:['⚔️','Rumori sospetti','Un nemico'],elite:['👑','Una presenza forte','Nemico élite, bottino doppio'],tesoro:['🎁','Qualcosa luccica','Un tesoro'],evento:['❓','Una voce nel buio','Può andare bene o male'],riposo:['🔥','Un fuoco acceso','Recupera il 40% della vita']};
function rgRoom(){
  stopAll();const R=rgR(),u=R.run;if(!u)return rgTown();if(!u.b)u.b={};if(u.pick)return rgDrinkPick();if(u.en)return rgPre();
  const st=rStats(R),b=rBio(u.f),boss=u.r==ROOMS,riv=u.r==3&&rRivF(u.f)&&!R.seen['rv'+u.f];
  screen({top:{title:`🕯️ Piano ${u.f} · ${b.t}`},body:`<div class="rpath">${Array.from({length:ROOMS},(_,i)=>`<i class="${i+1<u.r?'ok':i+1==u.r?'cur':''}">${i+1==ROOMS?'💀':i+1<u.r?'✓':i+1}</i>`).join('')}</div>
   <section class="card rcard">${rHeroSvg(R)}<div class="rinf"><h2>${esc(R.name)}</h2>${rBar(u.hp,st.hp,'#ff3d68')}<p>🪙 <b>${rFmt(R.gold)}</b> 🧪 <b>${R.pot}</b></p>${R.pot&&u.hp<st.hp*.99?'<button class="rmini" onclick="rgDrink()">🧪 Bevi una pozione</button>':''}${rgBevs(u)}</div></section>
   ${RFM[rFmod(u.f)]?`<p class="center" style="margin:0 0 10px">${RFM[rFmod(u.f)][0]} <b>${RFM[rFmod(u.f)][1]}</b>: ${RFM[rFmod(u.f)][2]}</p>`:''}<h3 class="cap">${riv?'Qualcuno ti sbarra la strada':boss?'In fondo al corridoio':'Scegli una porta'}</h3>
   ${riv?`<button class="rdoor boss" style="--bc:#5b4a1a" onclick="rgEnter('rivale')"><b>🧐</b><span><strong>Gino, il rivale</strong><small>Cerca la tua stessa bottiglia. Se lo batti lascia un oggetto epico.</small></span></button>`:boss?`<button class="rdoor boss" style="--bc:${b.c}" onclick="rgEnter('boss')"><b>${rBoss(u.f).e}</b><span><strong>${rBoss(u.f).t}</strong><small>Il boss del piano. Teme ${RT[rBoss(u.f).w].e}</small></span></button>`:`<div class="rdoors">${u.doors.map(d=>`<button class="rdoor" style="--bc:${b.c}" onclick="rgEnter('${d}')"><b>${RDO[d][0]}</b><strong>${RDO[d][1]}</strong><small>${RDO[d][2]}</small></button>`).join('')}</div>`}`,
   foot:`<div class="row2"><button class="btn sec" onclick="RSUB=true;rgBag()">🎒 Zaino</button><button class="btn sec" onclick="rgQuit()">🏠 Risali</button></div>`});RBACK=rgTown;
}
function rgDrink(){const R=rgR(),u=R.run,m=rStats(R).hp;if(!R.pot||!u)return;R.pot--;u.hp=Math.min(m,u.hp+m*rStats(R).pot);save();beep(600,.12,.1,'sine');rgRoom()}
function rgQuit(){sheet(`<h2>Risalire in paese?</h2><p class="muted center">Tieni oro e oggetti, ma il piano ricomincia dalla prima stanza.</p><button class="btn" onclick="closeSheets();rgR().run=null;save();rgTown()">Risali</button><button class="btn sec" onclick="closeSheets()">Resto qui</button>`)}
function rgNext(){const R=rgR(),u=R.run;if(!u)return rgTown();u.r++;u.en=null;u.doors=rDoors();rDrift(R);save();rgRoom()}
function rgAdd(R,i){if(R.inv.length<rInvMax(R)){R.inv.push(i);return ''}const g=rSellP(R,i);R.gold+=g;return `Zaino pieno: venduto per 🪙 ${rFmt(g)}`}
function rgMsg(e,t,d,extra){save();screen({top:{title:`🕯️ Piano ${rgR().run?rgR().run.f:''}`},body:`<div class="center"><div class="logo xl">${e}</div><h1>${t}</h1><p class="sub">${d}</p></div>${extra||''}`,foot:`<button class="btn big" onclick="rgRoom()">Avanti</button>`});RBACK=rgTown}
function rgStep(){const u=rgR().run;u.r++;u.doors=rDoors();rDrift(rgR())} // la stanza è fatta prima di mostrare l'esito: ricaricare non la ripete
function rgEnter(d){
  const R=rgR(),u=R.run,m=rStats(R).hp;
  if(d=='rivale'){u.en=rRival(R,u.f);save();return rgPre()}
  if(d=='lotta'||d=='elite'||d=='boss'){u.en=rEnemy(u.f,d);save();return rgPre()}
  if(d=='riposo'){u.hp=Math.min(m,u.hp+m*.4);rgStep();tune([392,494,587]);return rgMsg('🔥','Ti riposi','Ti scaldi accanto al fuoco e recuperi il 40% della vita.',`<section class="card">${rBar(u.hp,m,'#ff3d68')}</section>`)}
  if(d=='tesoro'){const i=rDrop(R,u.f,.05),g=Math.round(12*rG(u.f)*(.8+Math.random()*.4));R.gold+=g;const n=rgAdd(R,i),c=pick(Object.keys(RCI)),cg=(R.bag[c]||0)<3;if(cg)R.bag[c]=(R.bag[c]||0)+1;rgStep();tune([659,784,1047]);return rgMsg('🎁','Tesoro!',`Trovi 🪙 ${rFmt(g)}, un oggetto${cg?' e '+RCI[c][0]+' '+RCI[c][1].toLowerCase():''}. ${n}`,rItem(R,i,'void 0'))}
  if(u.ev==null)u.ev=Math.floor(Math.random()*REV.length);save();const E=REV[u.ev%REV.length];
  screen({top:{title:`🕯️ Piano ${u.f}`},body:`<div class="center"><div class="logo xl">${E.e}</div><h1>${E.t}</h1><p class="sub">${E.d(R)}</p></div>`,foot:E.o.map((o,i)=>`<button class="btn ${i?'sec':'big'}" ${o.c&&!o.c(R)?'disabled':''} onclick="rgEv(${i})">${typeof o.t=='function'?o.t(R):o.t}</button>`).join('')});RBACK=rgTown;
}
function rgEv(i){const R=rgR(),u=R.run,o=REV[u.ev%REV.length].o[i],m=rStats(R).hp;delete u.ev;rCount(R,'evento');const r=o.f(R,u,m);if(r=='lotta'){u.en=rEnemy(u.f,'elite');save();toast('Era una trappola!');return rgPre()}
  u.hp=Math.max(1,Math.min(rStats(R).hp,u.hp));rgStep();rgMsg(r[0],r[1],r[2],r[3])}
const rMendP=R=>Math.round(15*rG(R.run.f));
const REV=[
 {e:'⛲',t:'La fontana di vino',d:()=>'Zampilla vino rosso. Ha un buon profumo. Forse troppo buono.',o:[{t:'Bevi un sorso',f:(R,u,m)=>Math.random()<.65?(u.hp+=m*.5,['😌','Ottima annata','Recuperi metà della vita.']):(u.hp-=m*.2,['🤢','Sapeva di tappo','Perdi il 20% della vita.'])},{t:'Tira dritto',f:()=>['🚶','Prudente','Non succede niente.']}]},
 {e:'🧙‍♂️',t:'Il mendicante',d:R=>`«Una monetina? Diciamo ${rFmt(rMendP(R))}. In cambio ti do una cosa mia.»`,o:[{t:R=>`Paga 🪙 ${rFmt(rMendP(R))}`,c:R=>R.gold>=rMendP(R),f:(R,u)=>{R.gold-=rMendP(R);const i=rDrop(R,u.f,.08),n=rgAdd(R,i);return ['🎁','Era sincero','Ti consegna un oggetto. '+n,rItem(R,i,'void 0')]}},{t:'Rifiuta',f:()=>['🙄','«Spilorcio.»','Se ne va brontolando.']}]},
 {e:'🎲',t:'I giocatori di dadi',d:R=>`Tre scheletri giocano a dadi. Posta: 🪙 ${rFmt(Math.min(R.gold,20*rG(R.run.f)))}.`,o:[{t:'Gioca (50%)',c:R=>R.gold>0,f:(R,u)=>{const p=Math.round(Math.min(R.gold,20*rG(u.f)));if(Math.random()<.5){R.gold+=p;return ['🤑','Hai vinto!','+'+rFmt(p)+' 🪙']}R.gold-=p;return ['💸','Hai perso','−'+rFmt(p)+' 🪙. I dadi erano truccati, ovviamente.']}},{t:'Non gioco',f:()=>['🚶','Saggio','Loro ridono, tu hai ancora i soldi.']}]},
 {e:'🩸',t:'L\'altare dell\'oste',d:()=>'Una scritta: «Il sangue insegna».',o:[{t:'Offri il 25% della vita',f:(R,u,m)=>{u.hp-=m*.25;const x=Math.round(30*rG(u.f)),up=rXp(R,x);return ['📖','Hai imparato qualcosa','+'+rFmt(x)+' esperienza.'+(up?' Sei salito di livello!':'')]}},{t:'Lascia perdere',f:()=>['🚶','Meglio di no','L\'altare sembra deluso.']}]},
 {e:'🧳',t:'Un baule che respira',d:()=>'Il baule è socchiuso. Dentro luccica qualcosa. Il baule, però, respira.',o:[{t:'Aprilo',f:(R,u)=>{if(Math.random()<.45)return 'lotta';const i=rDrop(R,u.f,.15),n=rgAdd(R,i);return ['🎁','Dormiva!','Prendi l\'oggetto in punta di piedi. '+n,rItem(R,i,'void 0')]}},{t:'Allontanati piano',f:()=>['🤫','Via libera','Lo senti russare alle tue spalle.']}]},
 {e:'🥴',t:'Il cliente smarrito',d:()=>'«Cerco il bagno dal 1987.»',o:[{t:'Accompagnalo',f:R=>{if(R.pot<rPotMax(R)){R.pot++;return ['🧪','Riconoscente','Ti regala una pozione.']}const g=Math.round(10*rG(R.run.f));R.gold+=g;return ['🪙','Riconoscente','Ti lascia '+rFmt(g)+' monete di mancia.']}},{t:'Chiedigli consigli di lotta',f:R=>{const k=rEq(R).w.k;R.mast[k]=(R.mast[k]||0)+3;return ['🎓','Era un maestro d\'armi','La tua maestria con '+RT[k].t.toLowerCase()+' cresce.']}}]},
 {e:'🍾',t:'Il barista fantasma',d:()=>'«Offre la casa. O la casa offre te, dipende.»',o:[{t:'Fatti servire a sorpresa',f:(R,u)=>{const k=pick(Object.keys(RBV));u.b[k]=(u.b[k]||0)+1;return [RBV[k][0],RBV[k][1],RBV[k][2]+' finché non risali.']}},{t:'Chiedi da scegliere (−15% vita)',f:(R,u,m)=>{u.hp-=m*.15;u.pick=rDrinks();return ['😏','«Esigente.»','Ti pizzica il braccio e apre il menu.']}}]},
 {e:'🪞',t:'Lo specchio',d:()=>'Il tuo riflesso è più bello, più forte e ti sta facendo un gestaccio.',o:[{t:'Rompilo',f:(R,u,m)=>{R.ess+=4;u.hp-=m*.12;return ['💠','Sette anni di guai','Ti tagli, ma tra i cocci trovi 4 essenze.']}},{t:'Sfidalo',f:()=>'lotta'}]},
 {e:'🧑‍🍳',t:'La cuoca della cripta',d:()=>'«Assaggia lo stufato. Non chiedere cosa c\'è dentro.»',o:[{t:'Assaggia',f:(R,u,m)=>{if(Math.random()<.7){R.v++;return ['💪','Buonissimo','+1 Vigore per sempre. Meglio non sapere.']}u.hp-=m*.3;return ['🤮','C\'era un dito','Perdi il 30% della vita.']}},{t:'«Sono a dieta»',f:()=>['🙃','Offesa','Ti segue con lo sguardo fino alla porta.']}]},
 {e:'🏦',t:'La slot infernale',d:R=>`Tre rulli, un teschio che ride. Un giro costa 🪙 ${rFmt(rMendP(R))}.`,o:[{t:'Tira la leva',c:R=>R.gold>=rMendP(R),f:(R,u)=>{const c=rMendP(R);R.gold-=c;const x=Math.random();if(x<.08){R.gold+=c*6;return ['🎰','JACKPOT!','+'+rFmt(c*6)+' 🪙']}if(x<.3){R.gold+=c*2;return ['🍒','Tris di ciliegie','+'+rFmt(c*2)+' 🪙']}return ['💀','Niente','Il teschio ride più forte.']}},{t:'Il banco vince sempre',f:()=>['🚶','Verissimo','E infatti ci resta male.']}]},
 {e:'🧔',t:'Il fabbro errante',d:()=>'«Due essenze e te la sistemo io, quell\'arma. Lavoro pulito.»',o:[{t:'Paga 2 💠',c:R=>R.ess>=2&&rEq(R).w.p<PMAX,f:R=>{R.ess-=2;const w=rEq(R).w;w.p++;return ['⚒️','Lavoro pulito',rName(w)+': un potenziamento in più.']}},{t:'No grazie',f:()=>['🚶','«Come vuoi.»','Si rimette lo zaino in spalla.']}]},
 {e:'🪙',t:'Il pozzo dei desideri',d:R=>`In fondo brilla qualcosa. Un desiderio costa 🪙 ${rFmt(rMendP(R))}.`,o:[{t:'Getta le monete',c:R=>R.gold>=rMendP(R),f:R=>{R.gold-=rMendP(R);const x=Math.random();if(x<.5){R.ess+=3;return ['💠','Esaudito','Dal pozzo risalgono 3 essenze.']}if(x<.8&&R.pot<rPotMax(R)){R.pot++;return ['🧪','Quasi esaudito','Volevi la gloria, arriva una pozione.']}return ['🐸','Plof','Una rana ti guarda. Nient\'altro.']}},{t:'I desideri non esistono',f:()=>['🚶','Cinico','Il pozzo fa un\'eco offesa.']}]},
 {e:'🗺️',t:'Il venditore di mappe',d:R=>`«Scorciatoia per il boss, garantita. 🪙 ${rFmt(rMendP(R))} e ti ci porto riposato.»`,o:[{t:'Compra la scorciatoia',c:R=>R.gold>=rMendP(R),f:(R,u,m)=>{R.gold-=rMendP(R);u.r=ROOMS-1;u.hp+=m*.3;return ['🚪','Era vera!','Sbuchi davanti alla porta del boss e recuperi il 30% della vita.']}},{t:'Preferisco il giro lungo',f:()=>['🚶','Turista','Più stanze, più bottino.']}]}
];
