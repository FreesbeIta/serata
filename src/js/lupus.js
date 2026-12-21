/* =====================================================================
   Party 18+ — LUPUS IN TABULA (un solo telefono, nessun moderatore)
   Flusso: lupStart → ruoli segreti (lupHand → lupReveal) × giocatori
           → lupNightIntro → notte (lupHand → lupAct → lupDone) × vivi
           → lupDawn (morti + imprevisto) → lupDay (discussione)
           → lupVote (a dita o segreto) → lupLynch → notte successiva…
   Di notte il telefono passa a TUTTI i vivi: chi non ha poteri indica
   comunque un sospetto, così nessuno capisce chi agisce.
   ===================================================================== */

const LROLES={
 lupo:{e:'🐺',t:'Lupo',art:'un',team:'lupi',d:'Di notte, con gli altri lupi, scegli chi sbranare. Di giorno fingi di essere un innocente cittadino.'},
 veggente:{e:'🔮',t:'Veggente',art:'la',team:'villaggio',d:'Ogni notte scopri se una persona è un lupo. Usa l\'informazione con astuzia: se ti scoprono, sei il primo bersaglio.'},
 guardia:{e:'🛡️',t:'Guardia',art:'la',team:'villaggio',d:'Ogni notte proteggi una persona dai lupi. Mai te stesso, mai la stessa persona due notti di fila.'},
 strega:{e:'🧙',t:'Strega',art:'la',team:'villaggio',d:'Hai due pozioni, una sola volta ciascuna: la pozione della vita protegge qualcuno per una notte, il veleno uccide chi vuoi. Usale bene.'},
 medium:{e:'🕯️',t:'Medium',art:'il',team:'villaggio',d:'Ogni notte parli con i morti: scopri il vero ruolo di tutti quelli che sono già morti.'},
 matto:{e:'🤪',t:'Matto',art:'il',team:'matto',d:'Vinci da solo se il villaggio ti manda al rogo. Fatti sospettare, ma non troppo presto.'},
 cittadino:{e:'🧑‍🌾',t:'Cittadino',art:'un',team:'villaggio',d:'Nessun potere: osserva, ascolta, accusa. Il villaggio vince solo se scovate tutti i lupi.'}
};
let L=null;
/* Narratore vocale (offline, voce del telefono) e diario della partita */
function lSay(t){if(!S.luVoce||!window.speechSynthesis)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(String(t).replace(/<[^>]+>/g,'').replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\uFE0F]/gu,'').replace(/\s+/g,' ').trim());u.lang='it-IT';u.rate=.95;u.pitch=.85;
  const v=speechSynthesis.getVoices().find(x=>/^it/i.test(x.lang));if(v)u.voice=v;speechSynthesis.speak(u)}catch(e){}}
function howl(){const a=ac();if(!a)return;try{const t=a.currentTime,o=a.createOscillator(),l=a.createOscillator(),lg=a.createGain(),g=a.createGain(),f=a.createBiquadFilter();
  o.type='sawtooth';f.type='bandpass';f.frequency.value=900;f.Q.value=4;l.frequency.value=5.5;lg.gain.value=14;l.connect(lg);lg.connect(o.frequency);
  o.frequency.setValueAtTime(330,t);o.frequency.linearRampToValueAtTime(620,t+.7);o.frequency.setValueAtTime(620,t+1.6);o.frequency.linearRampToValueAtTime(430,t+2.6);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.16,t+.35);g.gain.setValueAtTime(.16,t+2);g.gain.exponentialRampToValueAtTime(.0001,t+2.8);
  o.connect(f);f.connect(g);g.connect(a.destination);o.start(t);l.start(t);o.stop(t+2.9);l.stop(t+2.9)}catch(e){}}
function lHush(){try{window.speechSynthesis&&speechSynthesis.cancel()}catch(e){}}
function lLog(ph,t){L.log.push({n:L.night,ph,t})}
const NIGHT_SAY=['Cala la notte sul villaggio. Tutti chiudono gli occhi. Il telefono passa di mano in mano, in silenzio.','Il sole tramonta. Le porte si chiudono. Da qualche parte, qualcuno ha fame.','Notte fonda. Il vento ulula tra le case. Chiudete gli occhi, e sperate di riaprirli.','Il villaggio si addormenta. Non tutti, però.'];
const DAWN_SAY=['Il gallo canta. Il villaggio si sveglia.','Sorge il sole. Contate chi è rimasto.','È mattina. Il villaggio apre gli occhi.'];
const lN=i=>L.names[i];
const lupTop=()=>({title:'Lupus in Tabula',help:'lupus'});
const lAlive=()=>L.alive.map((a,i)=>a?i:-1).filter(i=>i>=0);
const lNm=i=>`<b class="nm">${esc(L.names[i])}</b>`;
function lSusp(){const a=lAlive();let best=-1,v=-1;a.forEach(i=>{const s=L.susp[i]||0;if(s>v){v=s;best=i}});return v>0?best:pick(a)}
function lupComp(n){const w=n<=6?1:n<=9?2:3,r=Array(w).fill('lupo');if(n>=5)r.push('veggente');if(n>=6)r.push('guardia');if(S.luMatto&&n>=7)r.push('matto');if(S.luExtra&&n>=8)r.push('strega');if(S.luExtra&&n>=10)r.push('medium');while(r.length<n)r.push('cittadino');return r}
function lupCompTxt(n){if(n<5)return 'Servono almeno 5 giocatori.';const c={};lupComp(n).forEach(r=>c[r]=(c[r]||0)+1);
  const pl={lupo:'Lupi',veggente:'Veggenti',guardia:'Guardie',matto:'Matti',strega:'Streghe',medium:'Medium',cittadino:'Cittadini'};
  return `Con ${n} giocatori: `+Object.entries(c).map(([r,k])=>`${k} ${LROLES[r].e} ${k>1?pl[r]:LROLES[r].t}`).join(' · ')}

/* Imprevisti: c = condizione per uscire, fx = effetto, restituisce il testo da mostrare */
const LIMP=[
 {id:'sangue',e:'🌕',t:'Luna di sangue',c:()=>lAlive().length>=5,fx:()=>{L.mods.sangue=true;return 'Stanotte i lupi hanno doppia fame: moriranno le due persone più votate dai lupi.'}},
 {id:'aglio',e:'🧄',t:'Collana d\'aglio',c:()=>true,fx:()=>{L.mods.aglio=true;return 'Il villaggio si è riempito d\'aglio: stanotte i lupi non potranno uccidere nessuno. Ma devono comunque fingere di scegliere.'}},
 {id:'muto',e:'🤐',t:'Silenzio forzato',c:()=>lAlive().length>=4,fx:()=>{const s=lSusp();L.day.muto=s;return `${lNm(s)} ha russato tutta la notte e ha perso la voce: oggi non può parlare, può solo votare.`}},
 {id:'lampo',e:'⚡',t:'Processo lampo',c:()=>true,fx:()=>{L.day.lampo=true;return 'Il sindaco ha fretta: oggi la discussione dura la metà del tempo.'}},
 {id:'segreto',e:'🗳️',t:'Voto segreto',c:()=>true,fx:()=>{L.day.segreto=true;return 'Oggi si vota in segreto: il telefono passa a tutti i vivi e nessuno vede il voto degli altri.'}},
 {id:'autopsia',e:'🔍',t:'Autopsia',c:()=>L.lastDead.some(d=>!L.rev[d]),fx:()=>{const d=L.lastDead.find(x=>!L.rev[x]);L.rev[d]=1;const r=LROLES[L.roles[d]];return `Il medico legale ha parlato: ${lNm(d)} era ${r.art} ${r.e} ${r.t}.`}},
 {id:'soffiata',e:'🕵️',t:'Soffiata anonima',c:()=>lAlive().some(i=>L.roles[i]=='lupo')&&lAlive().some(i=>L.roles[i]!='lupo'),
  fx:()=>{const w=pick(lAlive().filter(i=>L.roles[i]=='lupo')),o=pick(lAlive().filter(i=>L.roles[i]!='lupo')),p=shuf([w,o]);return `Una lettera anonima sotto la porta del sindaco: «Tra ${lNm(p[0])} e ${lNm(p[1])} c'è almeno un lupo.»`}},
 {id:'parole',e:'👻',t:'Ultime parole',c:()=>L.lastDead.length>0,fx:()=>`Lo spirito di ${lNm(L.lastDead[0])} torna per un momento: ha 20 secondi per un'ultima accusa ad alta voce. Poi silenzio eterno.`},
 {id:'brindisi',e:'🍺',t:'Brindisi del villaggio',c:()=>true,fx:()=>{const s=lSusp();lAlive().forEach(i=>drink(L.names[i],i===s?2:1));return `Tutti i vivi bevono un sorso. ${lNm(s)}, il più sospettato di stanotte, ne beve due.`}},
 {id:'fulmine',e:'💘',t:'Colpo di fulmine',c:()=>lAlive().length>=4,fx:()=>{const [a,b]=shuf(lAlive());L.day.amanti=[a,b];return `Cupido ha colpito: ${lNm(a)} e ${lNm(b)} sono innamorati per tutta la giornata. Non possono votarsi a vicenda e devono difendersi a vicenda.`}},
 {id:'confessione',e:'🎭',t:'Confessione pubblica',c:()=>true,fx:()=>`${lNm(pick(lAlive()))} deve dichiarare ad alta voce il proprio ruolo. Può mentire, ma se a fine partita si scopre la bugia beve due sorsi.`},
 {id:'morso',e:'🦷',t:'Il Morso',c:()=>lAlive().filter(i=>L.roles[i]!='lupo').length>=3,fx:()=>{L.mods.morso=true;return 'Stanotte i lupi non uccidono: mordono. La loro vittima diventerà un lupo in segreto… e lo scoprirà solo la notte dopo. Da domani non fidatevi di nessuno, nemmeno di chi avete già verificato.'}},
 {id:'nebbia',e:'🌫️',t:'Nebbia',c:()=>lAlive().some(i=>L.roles[i]=='veggente'),fx:()=>{L.mods.nebbia=true;return 'Una nebbia fittissima scende sul villaggio: stanotte la Veggente non vedrà niente.'}},
 {id:'sindaco',e:'🎖️',t:'Elezione del sindaco',c:()=>lAlive().length>=4,fx:()=>{L.day.sindaco=true;return 'Prima di discutere eleggete un sindaco per alzata di mano. Oggi il suo voto vale doppio e decide i pareggi.'}},
 {id:'cacciatore',e:'🏹',t:'Il Cacciatore',c:()=>lAlive().length>=4,fx:()=>{L.day.cacciatore=true;return 'Chi oggi finisce al rogo imbraccia il fucile: prima di morire sceglie una persona da portarsi dietro.'}},
 {id:'resurrezione',e:'🪦',t:'Resurrezione',c:()=>L.lastDead.length>0&&!L.resUsed,fx:()=>{const d=L.lastDead[0];L.alive[d]=true;L.resUsed=true;L.lastDead=L.lastDead.filter(x=>x!==d);return `Lo stregone del villaggio ha fatto un rito proibito: ${lNm(d)} torna in vita, con il suo ruolo!`}}
];

/* ---------- Impostazioni nella pagina del gioco ---------- */
function lupSettings(){
  return `<section class="card"><h3 class="cap">Impostazioni</h3>
  ${sw('luImp','🎲 Imprevisti all\'alba')}${sw('luMatto','🤪 Aggiungi il Matto (da 7 giocatori)','openG(\'lupus\',1)')}${sw('luReveal','🔥 Svela il ruolo di chi va al rogo')}${sw('luExtra','🧙 Strega (da 8) e Medium (da 10)','openG(\'lupus\',1)')}${sw('luVoce','🎙️ Narratore vocale')}
  <div class="srow"><div><span>⏱️ Discussione di giorno</span></div><div class="stepper"><button onclick="luStp(-1)" aria-label="Meno">−</button><b>${S.luTime} min</b><button onclick="luStp(1)" aria-label="Più">+</button></div></div>
  <p class="muted" style="margin:10px 0 0">${lupCompTxt(S.players.length)}</p></section>
  ${S.luWin&&Object.keys(S.luWin).length?`<section class="card"><div class="ch"><h2>🏆 Albo d'oro</h2><button class="link sm" onclick="S.luWin={};save();openG('lupus',1)">Azzera</button></div>${board(S.luWin,'vittorie')}</section>`:''}`;
}
function luStp(d){S.luTime=Math.max(1,Math.min(10,S.luTime+d));save();openG('lupus',1)}

/* ---------- Passaggio del telefono e carta nascosta ---------- */
function lupHand(i,kicker,next){
  L.cb=next;const nm=L.names[i];
  screen({top:lupTop(),body:`<div class="center"><p class="kicker">${kicker}</p><p class="muted" style="margin-top:18px">Passa il telefono a</p>${av(nm,'xl')}<div class="name">${esc(nm)}</div><p class="muted">Gli altri guardano altrove.</p></div>`,
   foot:`<button class="btn big" onclick="L.cb()">Sono ${esc(nm)}</button>`});
}
function lupRoleFace(i){
  const r=LROLES[L.roles[i]],mates=L.roles[i]=='lupo'?L.names.filter((_,k)=>k!==i&&L.roles[k]=='lupo'):[];
  if(L.bitten[i])L.told[i]=1;
  return `<div class="face secret"><div class="emoji">${r.e}</div><div class="imp">${L.bitten[i]?'Sei stato morso: ':''}${r.t}</div><p class="note">${r.d}</p>
   ${L.roles[i]=='lupo'?`<div class="clue"><small>Il tuo branco</small>${mates.length?mates.map(esc).join(', '):'Sei l\'unico lupo'}</div>`:''}</div>`;
}
function holdBind(onSeen){
  const hb=$('#hb');let seen=false;
  const on=e=>{e.preventDefault();hb.classList.add('show');seen=true};
  const off=()=>{hb.classList.remove('show');if(seen)onSeen()};
  hb.addEventListener('pointerdown',on);['pointerup','pointercancel','pointerleave'].forEach(t=>hb.addEventListener(t,off));
  hb.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});hb.addEventListener('contextmenu',e=>e.preventDefault());
}
function lupHoldScreen(i,kicker,btn,next){
  L.cb=next;
  screen({top:lupTop(),body:`<p class="center kicker">${kicker}</p><div class="hold" id="hb">${lupRoleFace(i)}<div class="face cover"><div class="fing">👆</div><b>Tieni premuto qui</b><span>Il tuo ruolo si vede solo finché tieni il dito sullo schermo</span></div></div>
   <p class="center muted" id="hm">Quando hai letto, togli il dito.</p>`,foot:`<button class="btn" id="nx" disabled onclick="L.cb()">${btn}</button>`});
  holdBind(()=>{$('#nx').disabled=false;$('#hm').textContent='Fatto. Ora tocca il pulsante qui sotto.'});
}

/* ---------- Inizio e ruoli ---------- */
function lupStart(){
  const names=S.players.slice(),n=names.length;
  L={names,roles:shuf(lupComp(n)),alive:Array(n).fill(true),night:1,lastProt:null,mods:{},day:{},rev:{},lastDead:[],resUsed:false,usedImp:new Set(),susp:{},orig:{},bitten:{},told:{},log:[],potions:{vita:true,veleno:true}};G=L;
  lupRoleNext(0);
}
function lupRoleNext(i){
  if(i>=L.names.length)return lupNightIntro();
  lupHand(i,`🎭 Ruoli segreti · ${i+1} di ${L.names.length}`,()=>lupHoldScreen(i,esc(L.names[i]),i==L.names.length-1?'Ho visto ✓ Inizia la prima notte':'Ho visto ✓ Passa al prossimo',()=>lupRoleNext(i+1)));
}

/* ---------- Notte ---------- */
function lupNightIntro(){
  stopAll();L.wv={};L.susp={};L.prot=null;L.wprot=null;L.poison=null;L.order=lAlive();L.k=0;L.phase='night';
  const notes=[];if(L.mods.sangue)notes.push('🌕 <b>Luna di sangue</b>: stanotte i lupi colpiscono due volte.');if(L.mods.aglio)notes.push('🧄 <b>Collana d\'aglio</b>: stanotte i lupi non possono uccidere.');if(L.mods.morso)notes.push('🦷 <b>Il Morso</b>: stanotte la vittima dei lupi diventerà un lupo.');if(L.mods.nebbia)notes.push('🌫️ <b>Nebbia</b>: stanotte la Veggente non vede niente.');
  screen({top:lupTop(),body:`<div class="center"><div class="logo xl">🌙</div><h1>Notte <span>${L.night}</span></h1><p class="sub">Il villaggio si addormenta.</p></div>
   <section class="card"><ol class="how">
    <li><span class="n">📱</span><p>Il telefono passa a <b>tutti i vivi</b>, uno alla volta. Gli altri chiudono gli occhi o guardano altrove.</p></li>
    <li><span class="n">🤫</span><p>Chi ha un potere lo usa. Chi non ce l'ha indica comunque <b>il suo sospettato</b>, con calma: così nessuno capisce chi agisce.</p></li></ol>
    ${notes.length?`<div class="ex"><b>Questa notte</b>${notes.map(x=>`<p>${x}</p>`).join('')}</div>`:''}</section>`,
   foot:`<button class="btn big" onclick="lHush();lupNightNext()">🌙 Inizia la notte</button>`});
  howl();const say=pick(NIGHT_SAY)+(notes.length?' '+notes.join(' '):''),nt=L.night;setTimeout(()=>{if(L&&L.phase=='night'&&L.night===nt&&L.k===0&&!L.inAct)lSay(say)},1800);
}
function lupNightNext(){
  if(L.k>=L.order.length)return lupDawn();
  const i=L.order[L.k];lupHand(i,`🌙 Notte ${L.night} · ${L.k+1} di ${L.order.length}`,()=>lupAct(i));
}
function lupAct(i){
  const role=L.roles[i],r=LROLES[role];let title,instr,targets=lAlive().filter(j=>j!==i),extra='';
  if(role=='lupo'){
    targets=targets.filter(j=>L.roles[j]!='lupo');title='🐺 Sei un Lupo';instr=L.mods.morso?'🦷 Stanotte si morde: chi scegliete diventerà uno di voi.':'Scegli chi sbranare stanotte. Vince la vittima più votata dal branco.';
    if(L.bitten[i]&&!L.told[i]){L.told[i]=1;title='🦷 Sei stato morso!';instr=`Ieri notte i lupi ti hanno morso: ora sei un lupo${L.orig[i]?' (prima eri '+LROLES[L.orig[i]].art+' '+LROLES[L.orig[i]].t+')':''}. Vinci con il branco. Scegli chi sbranare.`}
    const mates=L.names.map((_,k)=>k).filter(k=>k!==i&&L.roles[k]=='lupo');
    const votes=Object.entries(L.wv).flatMap(([t,vs])=>vs.map(v=>`${esc(L.names[v])} → <b>${esc(L.names[t])}</b>`));
    const prev=L.log.filter(e=>e.ph=='notte'&&e.n<L.night&&/^(🐺 Il branco|🦷|✨)/u.test(e.t)).map(e=>`N${e.n}: ${esc(e.t.replace(/^\S+ /u,''))}`);
    extra=`<div class="ex"><b>Il branco</b>${prev.length?`<p class="muted">${prev.join(' · ')}</p>`:''}<p>${mates.length?mates.map(k=>esc(L.names[k])+(L.alive[k]?'':' 💀')).join(', '):'Sei l\'unico lupo'}</p>${votes.length?`<p>Voti di stanotte: ${votes.join(' · ')}</p>`:''}${L.mods.aglio?'<p>🧄 Stanotte c\'è l\'aglio: il tuo voto non ucciderà nessuno.</p>':''}</div>`;
  }else if(role=='veggente'){title='🔮 Sei la Veggente';instr='Scegli una persona: scoprirai se è un lupo.';
    const vis=(L.seen||[]).filter(v=>v.by===i);if(vis.length)extra=`<div class="ex"><b>Le tue visioni</b>${vis.map(v=>`<p>N${v.n}: ${esc(L.names[v.t])} ${v.w?'🐺 lupo':'😇 innocente'}${L.alive[v.t]?'':' 💀'}</p>`).join('')}</div>`}
  else if(role=='strega'){title='🧙 Sei la Strega';L.wmode='niente';
    const pv=L.potions;instr=(pv.vita||pv.veleno)?'Scegli cosa fare, poi tocca una persona. Con «Niente» la persona conta come tuo sospettato.':'Hai finito le pozioni. Indica il tuo sospettato.';
    extra=`<p class="center muted" style="margin:6px 0 0">Pozioni rimaste: ${pv.vita?'🧪 vita ':''}${pv.veleno?'☠️ veleno':''}${!pv.vita&&!pv.veleno?'nessuna':''}</p>`+((pv.vita||pv.veleno)?`<div class="lmode"><button class="on" id="wm-niente" onclick="lupMode('niente')">😴 Niente</button>${pv.vita?`<button id="wm-vita" onclick="lupMode('vita')">🧪 Vita</button>`:''}${pv.veleno?`<button id="wm-veleno" onclick="lupMode('veleno')">☠️ Veleno</button>`:''}</div>`:'')}
  else if(role=='medium'){title='🕯️ Sei il Medium';instr='I morti ti sussurrano chi erano davvero. Poi indica il tuo sospettato.';
    const dead=L.names.map((_,k)=>k).filter(k=>!L.alive[k]);
    extra=`<div class="ex"><b>Gli spiriti</b>${dead.length?dead.map(k=>`<p>💀 ${esc(L.names[k])}: ${LROLES[L.roles[k]].e} ${LROLES[L.roles[k]].t}${L.orig[k]?' (morso, prima era '+LROLES[L.orig[k]].t+')':''}</p>`).join(''):'<p>Ancora nessun morto. Stanotte gli spiriti tacciono.</p>'}</div>`}
  else if(role=='guardia'){targets=targets.filter(j=>j!==L.lastProt);if(!targets.length)targets=lAlive().filter(j=>j!==i);title='🛡️ Sei la Guardia';instr='Scegli chi proteggere stanotte.'+(L.lastProt!=null&&L.alive[L.lastProt]?` Non puoi proteggere di nuovo ${esc(L.names[L.lastProt])}.`:'')}
  else{title=`${r.e} Sei ${r.art} ${r.t}`;instr='Non hai poteri notturni. Indica la persona di cui ti fidi di meno: all\'alba si saprà chi è il più sospettato.'}
  L.sel=null;L.actor=i;
  screen({top:lupTop(),body:`<div class="center"><p class="kicker">${esc(L.names[i])}</p><h1 style="font-size:28px">${title}</h1><p class="sub">${instr}</p></div>${extra}
   <div class="vote">${targets.map(j=>`<button id="lp${j}" onclick="lupSel(${j})">${av(L.names[j],'sm')}<span>${esc(L.names[j])}</span></button>`).join('')}</div>`,
   foot:`<button class="btn big" id="lok" disabled onclick="lupConfirm()">Scegli una persona</button>`});
  /* Anti-sgamo: tutti restano sullo schermo almeno qualche secondo, con o senza poteri */
  L.inAct=true;L.wait=5+Math.floor(Math.random()*3);clearInterval(TK);
  TK=setInterval(()=>{L.wait--;if(L.wait<=0){clearInterval(TK);if(L.sel!=null&&$('#lok'))lupSel(L.sel);return}if(L.sel!=null)lupSel(L.sel)},1000);
}
function lupMode(m){L.wmode=m;document.querySelectorAll('.lmode button').forEach(b=>b.classList.toggle('on',b.id=='wm-'+m));if(L.sel!=null)lupSel(L.sel)}
function lupSel(j){document.querySelectorAll('.vote button').forEach(b=>b.classList.remove('on'));$('#lp'+j).classList.add('on');L.sel=j;const b=$('#lok');if(!b)return;if(L.inAct&&L.wait>0){b.disabled=true;b.textContent=`⏳ ${L.wait}… prenditi il tuo tempo`;return}b.disabled=false;b.textContent=(L.actor!=null&&L.roles[L.actor]=='strega'&&L.wmode&&L.wmode!='niente'&&INGAME_LUP()?(L.wmode=='vita'?'🧪 Proteggo: ':'☠️ Avveleno: '):'Confermo: ')+L.names[j]}
const INGAME_LUP=()=>L&&L.phase=='night';
function lupConfirm(){
  const i=L.actor,j=L.sel,role=L.roles[i];if(j==null||(L.inAct&&L.wait>0))return;L.inAct=false;clearInterval(TK);let res='';
  if(role=='lupo'){(L.wv[j]=L.wv[j]||[]).push(i);lLog('notte',`🐺 ${lN(i)} vota di sbranare ${lN(j)}`)}
  else if(role=='strega'&&L.wmode=='vita'){L.wprot=j;L.potions.vita=false;res=`<div class="tcard"><p>🧪 ${esc(L.names[j])} stanotte è protetto dalla tua pozione.</p></div>`;lLog('notte',`🧙 La Strega ${lN(i)} usa la pozione della vita su ${lN(j)}`)}
  else if(role=='strega'&&L.wmode=='veleno'){L.poison=j;L.potions.veleno=false;res=`<div class="tcard bad"><p>☠️ Hai avvelenato ${esc(L.names[j])}. All'alba non si sveglierà.</p></div>`;lLog('notte',`🧙 La Strega ${lN(i)} avvelena ${lN(j)}`)}
  else if(role=='veggente'&&L.mods.nebbia){res=`<div class="tcard"><p>🌫️ La nebbia copre tutto. Stanotte non vedi niente.</p></div>`}
  else if(role=='veggente'){const w=L.roles[j]=='lupo';lLog('notte',`🔮 La Veggente ${lN(i)} indaga su ${lN(j)}: ${w?'è un lupo':'innocente'}`);(L.seen=L.seen||[]).push({by:i,t:j,w,n:L.night});res=`<div class="tcard ${w?'bad':''}"><p>${esc(L.names[j])} ${w?'<br>🐺 È un lupo!':'<br>😇 Non è un lupo'}</p></div>`}
  else if(role=='guardia'){L.prot=j;lLog('notte',`🛡️ La Guardia ${lN(i)} protegge ${lN(j)}`)}
  else L.susp[j]=(L.susp[j]||0)+1;
  screen({top:lupTop(),body:`<div class="center"><div class="logo">${res?LROLES[role].e:'✓'}</div><h1 style="font-size:28px">${res?(role=='veggente'?'La visione':'Fatto'):'Scelta registrata'}</h1></div>${res}
   <p class="center muted">Ora nascondi lo schermo e passa il telefono.</p>`,foot:`<button class="btn big" onclick="L.k++;lupNightNext()">Nascondi e passa →</button>`});
}

/* ---------- Alba ---------- */
function lupDawn(){
  let victims=[];
  if(!L.mods.aglio){const ent=Object.entries(L.wv).map(([t,v])=>[+t,v.length+Math.random()*.5]).sort((a,b)=>b[1]-a[1]);victims=ent.slice(0,L.mods.sangue?2:1).map(e=>e[0])}
  L.phase='day';const safe=v=>v===L.prot||v===L.wprot;
  victims.forEach(v=>lLog('notte',`🐺 Il branco ${L.mods.morso?'morde':'attacca'} ${lN(v)}`));if(L.mods.aglio&&Object.keys(L.wv).length)lLog('notte','🧄 L\'aglio ferma i lupi');
  const saved=victims.filter(safe);let killed=victims.filter(v=>!safe(v));saved.forEach(v=>lLog('notte',`✨ ${lN(v)} si salva grazie alla protezione`));
  if(L.mods.morso){killed.forEach(v=>{L.orig[v]=L.orig[v]||L.roles[v];L.roles[v]='lupo';L.bitten[v]=1;lLog('notte',`🦷 ${lN(v)} diventa un lupo`)});killed=[]}
  if(L.poison!=null&&L.alive[L.poison]&&!killed.includes(L.poison))killed.push(L.poison);
  killed.forEach(v=>L.alive[v]=false);L.lastDead=killed;L.lastProt=L.prot;const wasAglio=L.mods.aglio,wasMorso=L.mods.morso;L.mods={};L.day={};
  const lines=[];
  if(killed.length)lines.push(...killed.map(v=>`<div class="tcard bad"><p>💀 Stanotte ci ha lasciato ${esc(L.names[v])}</p></div>`));
  else lines.push(`<div class="tcard"><p>${wasMorso?'🦷 Stanotte non è morto nessuno… ma qualcuno potrebbe essersi svegliato diverso.':wasAglio?'🧄 L\'aglio ha funzionato: nessuno è morto.':saved.length?'🛡️ I lupi hanno attaccato, ma la vittima è stata salvata!':'😮 Stanotte non è morto nessuno.'}</p></div>`);
  if(saved.length&&killed.length)lines.push('<p class="center muted">🛡️ Una delle vittime è stata salvata dalla guardia.</p>');
  killed.forEach(v=>lLog('giorno',`💀 All'alba manca ${lN(v)} (era ${LROLES[L.roles[v]].t})`));
  const s=Object.keys(L.susp).length?lSusp():null;
  if(s!=null&&L.alive[s])lines.push(`<p class="center muted">👀 Il più sospettato della notte: <b>${esc(L.names[s])}</b></p>`);
  const win=lupWin();if(win)return lupEnd(win);
  let imp='';
  if(S.luImp&&Math.random()<.7){let pool=LIMP.filter(x=>!L.usedImp.has(x.id)&&x.c());if(!pool.length){L.usedImp=new Set(['resurrezione']);pool=LIMP.filter(x=>!L.usedImp.has(x.id)&&x.c())}
    if(pool.length){const x=pick(pool);L.usedImp.add(x.id);lLog('giorno',`${x.e} Imprevisto: ${x.t}`);imp=`<div class="jolly"><div class="je">${x.e}</div><b>Imprevisto: ${x.t}</b><p>${x.fx()}</p></div>`;vib([40,40,40]);tune([660,880,1320])}}
  screen({top:lupTop(),body:`<div class="center"><div class="logo xl">☀️</div><h1>Giorno <span>${L.night}</span></h1><p class="sub">Il villaggio si sveglia.</p></div>${lines.join('')}${imp}`,
   foot:`<button class="btn big" onclick="lHush();lupDay()">🗣️ Inizia la discussione</button>`});
  lSay(pick(DAWN_SAY)+' '+(killed.length?(killed.length>1?'Stanotte ci hanno lasciato '+killed.map(v=>L.names[v]).join(' e ')+'.':'Stanotte ci ha lasciato '+L.names[killed[0]]+'.'):wasMorso?'Nessuno è morto. Ma qualcuno potrebbe essersi svegliato diverso.':'Stanotte non è morto nessuno.')+($('.jolly')?' Imprevisto! '+$('.jolly b').textContent.replace('Imprevisto: ','')+'. '+$('.jolly p').textContent:''));
}

/* ---------- Giorno ---------- */
function lupDay(){
  L.t=Math.round(S.luTime*60*(L.day.lampo?.5:1));L.run=true;lupDayView();
  TI=setInterval(()=>{if(!L.run)return;L.t--;const e=$('#tm');if(e){e.textContent=fmt(L.t);e.classList.toggle('low',L.t<=30)}if(L.t<=10&&L.t>0)beep(1200,.05,.08);
    if(L.t<=0){clearInterval(TI);beep(440,.5,.18,'sawtooth');vib([200,100,200]);lupVote();lSay('Il tempo è scaduto. Al rogo!')}},1000);
}
function lupDayView(){
  const notes=[];if(L.day.muto!=null&&L.alive[L.day.muto])notes.push(`🤐 ${lNm(L.day.muto)} non può parlare.`);
  if(L.day.amanti)notes.push(`💘 ${lNm(L.day.amanti[0])} e ${lNm(L.day.amanti[1])} non possono votarsi a vicenda.`);if(L.day.segreto)notes.push('🗳️ Oggi il voto è segreto.');if(L.day.sindaco)notes.push('🎖️ Eleggete un sindaco: il suo voto vale doppio e decide i pareggi.');if(L.day.cacciatore)notes.push('🏹 Chi va al rogo si porta dietro qualcuno.');
  screen({top:lupTop(),body:`<div class="tbar"><span class="pill">☀️ Giorno ${L.night}</span><button class="timer-chip" onclick="L.run=!L.run;$('#te').textContent=L.run?'⏸':'▶'" aria-label="Pausa"><span id="tm">${fmt(L.t)}</span><em id="te">${L.run?'⏸':'▶'}</em></button></div>
   <div class="say">Discutete: chi sono i lupi? Accusate, difendetevi, mentite. Allo scadere del tempo si vota chi mandare <b>al rogo</b>.</div>
   ${notes.length?`<div class="ex"><b>Regole di oggi</b>${notes.map(x=>`<p>${x}</p>`).join('')}</div>`:''}
   <h4 class="lab">Villaggio</h4><div class="chips">${L.names.map((n,i)=>`<span class="pchip lchip${L.alive[i]?'':' dead'}">${L.alive[i]?'':'💀 '}${esc(n)}${!L.alive[i]&&L.rev[i]?' '+LROLES[L.roles[i]].e:''}</span>`).join('')}</div>
   <button class="link" onclick="lupPeek()">🤫 Ho dimenticato il mio ruolo</button>`,
   foot:`<button class="btn big gold" onclick="lupVote()">🔥 Si vota</button>`});
}
function lupPeek(){
  screen({top:lupTop(),body:`<div class="center"><div class="logo">🤫</div><h1 style="font-size:28px">Chi sei?</h1><p class="sub">Tocca il tuo nome. Gli altri guardano altrove.</p></div>
   <div class="vote">${lAlive().map(j=>`<button onclick="lupHoldScreen(${j},'${esc(L.names[j]).replace(/'/g,'&#39;')}','Fatto ✓ Torna alla discussione',lupDayView)">${av(L.names[j],'sm')}<span>${esc(L.names[j])}</span></button>`).join('')}</div>`,
   foot:`<button class="btn sec" onclick="lupDayView()">Annulla</button>`});
}

/* ---------- Voto ---------- */
function lupVote(){
  clearInterval(TI);
  if(L.day.segreto){L.votes={};L.vk=0;L.voters=lAlive();return lupSecretNext()}
  L.sel=null;
  screen({top:lupTop(),body:`<div class="center"><div class="logo">🔥</div><h1>Al <span>rogo</span>!</h1><p class="sub">Contate <b>3, 2, 1</b> e indicate tutti insieme. Poi toccate chi ha preso più dita. I morti non votano.</p></div>
   <div class="vote">${lAlive().map(j=>`<button id="lp${j}" onclick="lupSel(${j})">${av(L.names[j],'sm')}<span>${esc(L.names[j])}</span></button>`).join('')}</div>
   <button class="nobody" onclick="lupLynch(null)">🤝 Pareggio: oggi nessuno va al rogo</button>`,
   foot:`<button class="btn big" id="lok" disabled onclick="lupDefense(L.sel)">Scegli una persona</button>`});
}
/* Ultima difesa: 30 secondi per salvarsi, poi il villaggio conferma o concede la grazia */
function lupDefense(j){
  if(j==null)return lupLynch(null);clearInterval(TI);L.dt=30;L.dj=j;
  screen({top:lupTop(),body:`<div class="center"><div class="logo">🎤</div><p class="kicker">Ultima difesa</p>${av(L.names[j],'xl')}<div class="name">${esc(L.names[j])}</div>
   <p class="sub">Hai <b id="dtm">30</b> secondi per convincere il villaggio. Poi alzata di mano: rogo o grazia.</p></div>`,
   foot:`<button class="btn big" onclick="lupLynch(L.dj)">🔥 Al rogo</button><button class="btn sec" onclick="lupGrace()">🕊️ Grazia: oggi nessuno al rogo</button>`});
  lSay(L.names[j]+', hai trenta secondi per salvarti.');
  TI=setInterval(()=>{L.dt--;const e=$('#dtm');if(e)e.textContent=Math.max(0,L.dt);if(L.dt<=5&&L.dt>0)beep(1200,.05,.08);if(L.dt<=0){clearInterval(TI);beep(440,.5,.18,'sawtooth');vib([200,100,200]);lSay('Tempo scaduto. Alzate la mano: rogo o grazia?')}},1000);
}
function lupGrace(){clearInterval(TI);lHush();lLog('giorno',`🕊️ ${lN(L.dj)} ottiene la grazia`);lSay('Il villaggio concede la grazia. Per oggi.');
  screen({top:lupTop(),body:`<div class="center"><div class="logo xl">🕊️</div><h1>Grazia!</h1><p class="sub">${esc(L.names[L.dj])} si salva. Per oggi.</p></div>`,foot:`<button class="btn big" onclick="L.night++;lupNightIntro()">🌙 Cala la notte</button>`})}
function lupSecretNext(){
  if(L.vk>=L.voters.length){
    const ent=Object.entries(L.votes).map(([t,v])=>[+t,v]).sort((a,b)=>b[1]-a[1]);
    const tie=!ent.length||(ent.length>1&&ent[0][1]===ent[1][1]);
    const recap=ent.map(([t,v])=>`${esc(L.names[t])}: ${v}`).join(' · ')||'nessun voto';
    return screen({top:lupTop(),body:`<div class="center"><div class="logo">🗳️</div><h1>Lo spoglio</h1><p class="sub">${recap}</p></div>`,
      foot:`<button class="btn big" onclick="lupDefense(${tie?'null':ent[0][0]})">${tie?'Pareggio: nessuno al rogo':'🔥 Al rogo: '+esc(L.names[ent[0][0]])}</button>`});
  }
  const i=L.voters[L.vk];
  lupHand(i,`🗳️ Voto segreto · ${L.vk+1} di ${L.voters.length}`,()=>{
    let t=lAlive().filter(j=>j!==i);if(L.day.amanti&&L.day.amanti.includes(i))t=t.filter(j=>!L.day.amanti.includes(j));
    L.sel=null;L.actor=i;
    screen({top:lupTop(),body:`<div class="center"><p class="kicker">${esc(L.names[i])}</p><h1 style="font-size:28px">Chi mandi al rogo?</h1><p class="sub">Nessuno vedrà il tuo voto.</p></div>
     <div class="vote">${t.map(j=>`<button id="lp${j}" onclick="lupSel(${j})">${av(L.names[j],'sm')}<span>${esc(L.names[j])}</span></button>`).join('')}</div>`,
     foot:`<button class="btn big" id="lok" disabled onclick="L.votes[L.sel]=(L.votes[L.sel]||0)+1;L.vk++;lupSecretNext()">Scegli una persona</button>`});
  });
}
function lupLynch(j){
  clearInterval(TI);let body;
  lHush();L.phase='day';
  if(j==null){lLog('giorno','🤝 Pareggio: nessuno al rogo');lSay('Il villaggio non si è deciso. Nessuno va al rogo. I lupi ringraziano.')}
  else{lLog('giorno',`🔥 ${lN(j)} va al rogo (era ${LROLES[L.roles[j]].t})`);lSay(L.names[j]+' va al rogo.'+(S.luReveal&&L.roles[j]!='matto'?' Era '+LROLES[L.roles[j]].art+' '+LROLES[L.roles[j]].t+'.':''))}
  if(j==null)body=`<div class="center"><div class="logo xl">🤝</div><h1>Nessuno al rogo</h1><p class="sub">Il villaggio non si è deciso. I lupi ringraziano.</p></div>`;
  else{
    L.alive[j]=false;L.lastDead=[];
    if(L.roles[j]=='matto')return lupEnd('matto',j);
    if(S.luReveal)L.rev[j]=1;const r=LROLES[L.roles[j]];
    body=`<div class="center"><div class="logo xl">🔥</div><h1>${esc(L.names[j])}</h1><p class="sub">va al rogo.</p></div>
     ${S.luReveal?`<div class="tcard ${L.roles[j]=='lupo'?'bad':''}"><p>Era ${r.art} ${r.e} ${r.t}${L.roles[j]=='lupo'?'! 🎉':'. 😬'}</p></div>`:'<p class="center muted">Il suo ruolo resta un mistero…</p>'}`;
  }
  const win=lupWin();if(win)return lupEnd(win);
  if(j!=null&&L.day.cacciatore){L.day.cacciatore=false;L.hunter=j;L.sel=null;
    return screen({top:lupTop(),body:body+`<div class="jolly"><div class="je">🏹</div><b>Il Cacciatore</b><p>${esc(L.names[j])}, prima di morire scegli chi portarti dietro.</p></div>
     <div class="vote">${lAlive().map(k=>`<button id="lp${k}" onclick="lupSel(${k})">${av(L.names[k],'sm')}<span>${esc(L.names[k])}</span></button>`).join('')}</div>`,
     foot:`<button class="btn big" id="lok" disabled onclick="lupHunt(L.sel)">Scegli una persona</button>`})}
  screen({top:lupTop(),body,foot:`<button class="btn big" onclick="L.night++;lupNightIntro()">🌙 Cala la notte</button>`});
}

function lupHunt(k){
  L.alive[k]=false;if(S.luReveal)L.rev[k]=1;const r=LROLES[L.roles[k]];vib([80,40,80]);boom();lLog('giorno',`🏹 Il Cacciatore ${lN(L.hunter)} si porta dietro ${lN(k)} (era ${r.t})`);lSay('Il cacciatore spara. '+L.names[k]+' cade a terra.');
  if(L.roles[k]=='matto')return lupEnd('matto',k);
  const win=lupWin();if(win)return lupEnd(win);
  screen({top:lupTop(),body:`<div class="center"><div class="logo xl">🏹</div><h1>${esc(L.names[k])}</h1><p class="sub">viene trascinato via dal Cacciatore.</p></div>
   ${S.luReveal?`<div class="tcard ${L.roles[k]=='lupo'?'bad':''}"><p>Era ${r.art} ${r.e} ${r.t}${L.roles[k]=='lupo'?'! 🎉':'. 😬'}</p></div>`:''}`,
   foot:`<button class="btn big" onclick="L.night++;lupNightIntro()">🌙 Cala la notte</button>`});
}
/* ---------- Fine ---------- */
function lupWin(){const a=lAlive(),w=a.filter(i=>L.roles[i]=='lupo').length;return w==0?'villaggio':w>=a.length-w?'lupi':null}
function lupEnd(win,matto){
  stopAll();INGAME=false;
  const T={villaggio:['🏡','Vince il villaggio!','Tutti i lupi sono stati scovati.'],lupi:['🐺','Vincono i lupi!','Il branco ha preso il controllo del villaggio.'],matto:['🤪','Vince il Matto!',`${esc(L.names[matto])} voleva finire al rogo, e ci siete cascati.`]}[win];
  const winners=L.names.map((_,i)=>i).filter(i=>win=='matto'?i===matto:LROLES[L.roles[i]].team===win);
  L.names.forEach((n,i)=>{if(!winners.includes(i))drink(n,1)});S.luWin=S.luWin||{};winners.forEach(i=>S.luWin[L.names[i]]=(S.luWin[L.names[i]]||0)+1);save();
  confetti();tune([523,659,784,1047]);setTimeout(()=>lSay(T[1].replace(/<[^>]+>/g,'')+' '+T[2].replace(/<[^>]+>/g,'')),300);
  const days={};L.log.forEach(e=>{const k=(e.ph=='notte'?'🌙 Notte ':'☀️ Giorno ')+e.n;(days[k]=days[k]||[]).push(e.t)});
  const diary=Object.entries(days).map(([k,v])=>`<div class="ldiary"><b>${k}</b>${v.map(t=>`<p>${esc(t)}</p>`).join('')}</div>`).join('');
  screen({top:{title:'Lupus in Tabula'},body:`<div class="center"><div class="logo xl">${T[0]}</div><h1 class="win">${T[1]}</h1><p class="sub">${T[2]}</p></div>
   <section class="card"><h3 class="cap">Tutti i ruoli</h3><ol class="board">${L.names.map((n,i)=>`<li><i>${LROLES[L.roles[i]].e}</i><span>${esc(n)}${L.orig[i]?' <small class="muted">🦷 morso, era '+LROLES[L.orig[i]].t+'</small>':''}${winners.includes(i)?' 🏆':''}</span><b>${L.alive[i]?'vivo':'💀'}</b></li>`).join('')}</ol>
   <p class="muted" style="margin:10px 0 0">🍺 Chi ha perso beve un sorso (già segnato nella classifica).</p></section>
   ${diary?`<section class="card"><h3 class="cap">📜 Cosa è successo davvero</h3>${diary}</section>`:''}`,
   foot:`<button class="btn big" onclick="INGAME=true;lupStart()">🔁 Nuova partita</button><button class="btn sec" onclick="openG('lupus')">Impostazioni</button>`});
}
