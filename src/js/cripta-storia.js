/* =====================================================================
   🗡️ SOTTERRANEI — la storia di fondo
   Tu sei morto. Tano il becchino ti disseppellisce ogni volta che cadi.
   Nora, tua moglie, è scesa a riprenderti: a ogni guardiano ha pagato un
   pedaggio (nome, calore, voce, volto, ricordo). Lei è la creatura degli
   incubi: il patto vieta di guardarsi, perciò si ferma quando la guardi.
   15 pagine (3 per ambiente), 5 cose restituite, un finale con scelta.
   M.lore: {p:{chiave:1}, b:{0..4:1}, i:1, f:'avanti'|'voltato'}
   ===================================================================== */
const DLORE=[
 [['Registro di Tano, becchino','Oggi ho scavato una fossa e ho trovato la bara vuota. Il morto era seduto accanto, che si puliva la terra dai vestiti. Mi ha chiesto da che parte fosse la scala. Gliel\'ho indicata. Che dovevo fare?'],
  ['Registro di Tano, becchino','È tornato giù anche oggi. Lo ritrovo sempre qui la mattina dopo, morto e pulito, come se qualcuno me lo riportasse. Io lo seppellisco. Lui si rialza. Ormai non gli chiedo più il perché.'],
  ['Biglietto nella tasca della tua giacca','«Se mi succede qualcosa non venire a cercarmi. Tanto lo so che verresti.» È la tua calligrafia. Sotto, un\'altra mano ha scritto: «Infatti.»']],
 [['Lettera bagnata, prima parte','Tano dice che i morti di Fossabianca non vanno lontano: scendono. Dice che chi scende da vivo paga a ogni piano. Gli ho chiesto quanto. Ha guardato il mio anello, poi me, e ha detto: «Non in monete.»'],
  ['Lettera bagnata, seconda parte','All\'orco ho dato il mio nome. Credevo di sentire dolore, invece è stato come posare una borsa. Adesso quando provo a firmare la mano si ferma. Tua, '],
  ['Inciso nel ghiaccio','Qui sotto non sento più freddo. L\'ho lasciato al mostro nell\'acqua, insieme al caldo. Ho provato a piangere e sono caduti sassolini.']],
 [['Quaderno coperto di muffa','Una donna attraversa il giardino di notte. Le piante si scansano. Il drago le ha chiesto la voce e lei gliel\'ha data ridendo: è l\'ultima cosa che le ho sentito fare.'],
  ['Quaderno coperto di muffa','Accende candele lungo la strada, una ogni cento passi. Non le servono per vedere. Credo che servano a qualcuno per tornare indietro.'],
  ['Quaderno coperto di muffa','Oggi si è fermata davanti a me. L\'ho guardata e non si è più mossa, come una statua. Ho chiuso gli occhi un secondo. Quando li ho riaperti era più vicina.']],
 [['Libro dei conti del Conte','Voce del giorno: un volto di donna, ottimo stato, appena usato. In cambio: il passaggio per l\'ultimo piano. Le ho fatto notare che senza volto lui non l\'avrebbe riconosciuta. Ha annuito lo stesso.'],
  ['Clausola del patto','«Chi scende potrà riportare su chi ha perduto. Camminerà dietro di lui. Se lui si volta a guardarla, lei si ferma. Se lei lo tocca, lui muore. Le parti firmino.» Una sola firma: una croce.'],
  ['Retro della clausola','Nota del Conte: nessuno dei due conosce la clausola dell\'altro. È questo che rende l\'affare divertente.']],
 [['Pagina senza inchiostro, si legge col dito','L\'ultimo guardiano non voleva niente che avessi ancora. Allora ha preso te. Il tuo ricordo, tutto. So che cerco qualcuno. Non so più chi.'],
  ['Pagina senza inchiostro, si legge col dito','C\'è un uomo che scende e muore, scende e muore. Lo riporto su ogni volta, dal vecchio con la pala. Non so perché lo faccio. So che non deve restare quaggiù.'],
  ['Registro di Tano, ultima pagina','Li ho visti stanotte. Lui davanti, lei tre passi indietro. Se per una volta lui non si voltasse e lei non corresse, arriverebbero alla scala. Ho lasciato il cancello aperto. Lo lascio aperto sempre.']]];
const DBACK=[['Un nome','L\'Orco crolla e dalla bocca gli cade una parola sola, piccola, che non è sua. <b>Nora.</b> La conosci. Non ricordi da dove, ma ti fanno male le mani.'],
 ['Il calore','Nell\'acqua nera si apre una bolla tiepida, come un letto appena lasciato. Qualcuno, in cima alle scale, smette di tremare.'],
 ['Una voce','Il Drago tossisce una risata di donna. Tu quella risata la conosci: la sentivi dalla cucina, tutte le mattine.'],
 ['Un volto','Dal mantello del Conte scivola una maschera bianca che maschera non è. Ha una cicatrice sul sopracciglio. Gliel\'hai baciata mille volte.'],
 ['Un ricordo','Il guardiano si spegne e ti torna tutto insieme. La malattia. Il funerale. Il tuo. E Nora che scende la scala con una candela in mano.']];
const DBECCO=['«Ti ho rimesso la terra come piace a te.» — Tano, becchino','«Di nuovo? Ho appena posato la pala.» — Tano','«Ti ha riportato su lei, anche stavolta. Non ti dico chi.» — Tano','«Le scarpe te le ho lasciate vicino alla fossa.» — Tano','«Chi muore spesso impara a morire bene.» — Tano','«C\'erano tre candele accese accanto a te. Non sono mie.» — Tano','«Un consiglio: quando senti i passi, non voltarti. Anzi, voltati. Non lo so più.» — Tano','«Il cancello è aperto. È sempre aperto.» — Tano'];
const DINTRO=['Fossabianca','Ti svegli con la terra in bocca. Un vecchio con la pala ti guarda senza stupirsi. «La scala è di là» dice. Non sai chi sei né chi cerchi. Sai solo che devi scendere, e che qualcuno, laggiù, accende candele.'];
const dLo=M=>{const L=M.lore=M.lore||{};L.p=L.p||{};L.b=L.b||{};return L};
const dLoN=M=>Object.keys(dLo(M).p).length;
/* a inizio stanza: una pagina per piano, finché l'ambiente ne ha di nuove */
function dunPage(D){const M=D.meta;if(!M||!D.p)return;const f=Math.floor((D.n-1)/5),r=(D.n-1)%5,Z=f%5,L=dLo(M),i=DLORE[Z].findIndex((_,i)=>!L.p[Z+'-'+i]);if(i<0||D.n<2||D.pgf===f||r==4||/prova|incubo/.test(D.kind)||Math.random()>(r==3||!dLoN(M)?1:.4))return;
  const P=D.p,{F}=dunFlow(D,P.x,Math.min(P.y,D.H-WB-70)),C=Math.ceil(DW/20);for(let j=0;j<80;j++){const a=Math.random()*6.28,q=dR(100,300),x=P.x+Math.cos(a)*q,y=P.y+Math.sin(a)*q;if(x<36||x>DW-36||y<WT+44||y>D.H-WB-40||dunIn(x,y,D.obs,20)||dunIn(x,y,D.pit,18)||dunOn(D,x,y)||!(F[Math.floor(y/20)*C+Math.floor(x/20)]>=0)||D.it.some(o=>Math.hypot(o.x-x,o.y-y)<50))continue;D.pgf=f;D.it.push({k:'pag',id:Z+'-'+i,x,y});return}}
function dunTell(D,c){(D.sto=D.sto||[]).push(c)}
function dunPageGet(D,it){it.used=1;it.gone=1;const [z,i]=it.id.split('-').map(Number),L=dLo(D.meta);L.p[it.id]=1;const p=DLORE[z][i];dunTell(D,{e:'📜',t:p[0],b:p[1],s:`Pagina ${dLoN(D.meta)} di 15 · la ritrovi nel Diario`,pg:1});if(!DMUTE&&typeof ac=='function')dunNoise(.22,2200,4200,.1,1.5)}
/* guardiano battuto: Nora riprende qualcosa. All'ultimo, il finale */
function dunBossTale(D){if(!D.boss||!D.clear||D.stb===D.n||!D.meta||D.fx.some(f=>f.k=='dd'))return;D.stb=D.n;const L=dLo(D.meta),z=(D.n/5-1)%5;if(!L.b[z]){L.b[z]=1;dunTell(D,{e:['🏷️','🔥','🎵','🎭','🕯️'][z],t:DBACK[z][0],b:DBACK[z][1],s:'Restituito a Nora: '+Object.keys(L.b).length+' di 5'})}
  if(z==4&&!L.f&&Object.keys(L.b).length>=5)dunTell(D,{e:'🚪',t:'La scala',b:'Il cancello è aperto e la scala sale. Dietro di te, tre passi esatti, qualcuno respira. Adesso sai chi è. Sai anche che, se ti volti, si ferma.',ch:[['Cammina senza voltarti','avanti'],['Voltati','voltato']]})}
const DEND={avanti:['Avanti','Sali contando i gradini. Al quarantesimo una mano ti sfiora la schiena, e non muori. «Sei tu» dice Nora, con la voce di tutte le mattine. Poi il cancello cigola, e Tano, senza alzare gli occhi: «Domani si riscende. Laggiù ce ne sono altri da riportare.»','Nora ti riconosce: negli incubi ti ferisce la metà.'],
 voltato:['Ti volti','Volevi vederla. Solo un secondo. Lei ha il suo volto, il suo nome, e ti sorride mentre si ferma per sempre a tre passi da te. La candela resta accesa. La raccogli, e ricominci a scendere: finché arde, lei sa dove trovarti.','La sua candela ti segue: negli incubi trovi un forziere in più.']};
function dunEndPick(c){const D=DN;if(!D||Date.now()-($('#dp')._t||0)<380)return;const L=dLo(D.meta);L.f=c;D.meta.coins+=800;save();$('#dp').hidden=true;tune(c=='avanti'?[392,494,587,784]:[587,494,392,294]);dunTell(D,{e:c=='avanti'?'🌅':'🕯️',t:DEND[c][0],b:DEND[c][1],s:DEND[c][2]+' +800 🪙'})}
function dunTaleUI(D){const el=$('#dp'),c=D.sto&&D.sto[0];if(!el||!c)return;D.sto.shift();D.pause=true;D.joy=null;D.jx=D.jy=0;el.innerHTML=`<div class="tale"><i>${c.e}</i><h2>${c.t}</h2><p>${c.b}</p>${c.s?`<small>${c.s}</small>`:''}</div>${c.ch?c.ch.map((q,i)=>`<button class="btn ${i?'sec':''}" onclick="dunEndPick('${q[1]}')">${q[0]}</button>`).join(''):'<button class="btn" onclick="dunTaleOff()">Continua</button>'}`;el._t=Date.now();el.hidden=false;save()}
function dunTaleOff(){const D=DN,el=$('#dp');if(!D||Date.now()-(el._t||0)<380)return;el.hidden=true;if(!D.pick&&!D.loot.length&&!(D.sto||[]).length)D.pause=false}
/* foglio a terra */
function dunSheetDraw(x,it,T){if(it.used)return;const y=it.y-9+Math.sin(T*2.4+it.x)*2.5;dLit(x,'#ffe9b0',it.x,y,44,.55);x.save();x.translate(it.x,y);x.rotate(-.16+Math.sin(T*1.6)*.05);dunRR(x,-9,-11,18,22,2);dFS(x,'#f3e4bd',1.6);x.fillStyle='#8a7550';for(let i=0;i<5;i++)x.fillRect(-6,-7+i*3.6,i==4?6:12,1.4);x.fillStyle='#8e1226';dCi(x,4.6,7.4,2.4);x.restore()}
/* ---------- Diario nel menu ---------- */
let DDZ=-1;
function dunDiary(M){const L=dLo(M),n=dLoN(M),nb=Object.keys(L.b).length;return `<section class="pn"><div class="ph"><h3>Diario</h3><em>${n}/15 pagine</em></div>${n||nb||L.i?'':'<p class="nt">Le pagine si trovano nelle stanze: brillano a terra. Ce n\'è una per piano.</p>'}
  <details><summary>Prologo</summary><p class="dpg">${DINTRO[1]}</p></details>${DLORE.map((A,z)=>{const k=A.filter((_,i)=>L.p[z+'-'+i]).length;return `<details ${DDZ==z?'open':''} ontoggle="if(this.open)DDZ=${z}"><summary>${DBN[z]} <small>${k}/3</small></summary>${A.map((p,i)=>L.p[z+'-'+i]?`<p class="dpg"><b>${p[0]}</b>${p[1]}</p>`:'<p class="dpg no">Pagina non ancora trovata</p>').join('')}${L.b[z]?`<p class="dpg bk"><b>Restituito a Nora: ${DBACK[z][0].toLowerCase()}</b>${DBACK[z][1]}</p>`:''}</details>`}).join('')}${L.f?`<details><summary>${DEND[L.f][0]}</summary><p class="dpg bk">${DEND[L.f][1]}</p></details>`:''}</section>`}
