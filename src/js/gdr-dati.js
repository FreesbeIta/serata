/* =====================================================================
   🍷 CANTINA MALEDETTA (GDR da solo) — dati, formule ed economia
   Solo logica, niente schermate: così l'equilibrio si può simulare con
   tools/bilancia_gdr.js. Salvataggio in S.rpg.
   ===================================================================== */
const RT={ // tipi di arma: m = moltiplicatore danno
 spada:{e:'⚔️',t:'Spada',m:1.07,how:'Due fendenti: tocca quando il cursore è nella zona verde. Una parata perfetta contrattacca.',sp:'Turbine',sd:'2 volte il danno'},
 martello:{e:'🔨',t:'Martello',m:1.14,how:'Tieni premuto per caricare e lascia nella zona verde. Se esageri ti sbilanci. Un colpo perfetto può stordire.',sp:'Terremoto',sd:'1,5 volte il danno e stordisce'},
 pugnali:{e:'🗡️',t:'Pugnali',m:1.05,how:'Sei punti deboli compaiono in fretta: toccali prima che spariscano. Critici più frequenti.',sp:'Lama avvelenata',sd:'danno pieno e veleno per 3 turni'},
 arco:{e:'🏹',t:'Arco',m:.96,how:'Tre frecce: il mirino si muove, tocca quando è al centro. Il primo turno il nemico non risponde.',sp:'Pioggia di frecce',sd:'1,3 volte il danno, critico sicuro'},
 bastone:{e:'🪄',t:'Bastone',m:1.0,how:'Memorizza le rune e ripetile nell\'ordine giusto. Chi le azzecca tutte colpisce più forte.',sp:'Drenaggio',sd:'1,5 volte il danno e recuperi vita'},
 ascia:{e:'🪓',t:'Ascia',m:1.1,how:'Due lanci: la ruota gira, fermala quando lo spicchio dorato è sotto la freccia.',sp:'Decapitazione',sd:'1,6 volte il danno, 2,4 se il nemico è sotto metà vita'},
 guanti:{e:'🥊',t:'Guanti',m:1.07,how:'Hai due secondi: tocca il pulsante più volte che puoi.',sp:'Raffica di pugni',sd:'1,7 volte il danno e combo al massimo'},
 catena:{e:'⛓️',t:'Catena',m:1.04,how:'Compare una freccia: tocca subito quella uguale. Sei colpi di fila.',sp:'Strangolamento',sd:'1,4 volte il danno e stordisce'},
 liuto:{e:'🪕',t:'Liuto',m:1.0,how:'Le note scendono: tocca la corsia quando arrivano alla linea.',sp:'Ninna nanna',sd:'1,3 volte il danno, addormenta e cura un po\''}
};
const RK=Object.keys(RT);
const RTN={
 spada:['Spada arrugginita','Sciabola del bottaio','Lama del doganiere','Spada reale','Spada dei caduti','Lama d\'ossidiana','Spada dell\'alba'],
 martello:['Martello da botti','Mazza chiodata','Maglio del fabbro','Martello runico','Spaccamontagne','Maglio del tuono','Martello dei giganti'],
 pugnali:['Cavatappi gemelli','Coltelli da oste','Lame del ladro','Pugnali d\'ombra','Zanne del buio','Stiletti di cristallo','Artigli della notte'],
 arco:['Arco storto','Arco da caccia','Arco lungo','Arco elfico','Arco della luna','Arco del falco','Arco delle stelle'],
 bastone:['Mestolo magico','Bastone nodoso','Verga di quercia','Scettro antico','Bastone del vuoto','Verga del tempo','Scettro del creato'],
 ascia:['Accetta da legna','Ascia del macellaio','Ascia bipenne','Mannaia runica','Ascia del boia','Ascia vulcanica','Falce del raccolto'],
 liuto:['Ukulele scordato','Liuto da osteria','Mandolino d\'argento','Liuto stregato','Cetra degli abissi','Arpa del vento','Lira degli dei'],
 guanti:['Guanti da forno','Tirapugni','Guantoni da ring','Pugni di ferro','Nocche del titano','Guanti di lava','Pugni del destino'],
 catena:['Catena del cane','Catena da cantina','Frusta chiodata','Catena runica','Catena dell\'abisso','Catena di fulmini','Catena del giudizio'],
 armatura:['Grembiule di cuoio','Giubba imbottita','Cotta di maglia','Corazza di piastre','Armatura del re','Corazza di drago','Armatura celeste'],
 elmo:['Scolapasta','Berretto di cuoio','Elmo di ferro','Elmo cornuto','Corona di spine','Elmo del drago','Aureola storta'],
 stivali:['Ciabatte','Scarponi','Stivali ferrati','Stivali del messo','Gambali d\'acciaio','Stivali alati','Passi del vento'],
 amuleto:['Tappo portafortuna','Ciondolo d\'ottone','Medaglione','Occhio di vetro','Cuore di drago','Lacrima di luna','Stella caduta'],
 anello:['Anello di latta','Fede di rame','Anello col sigillo','Anello del mago','Anello del serpente','Anello del sole','Anello senza fine']
};
const RGK=['armatura','elmo','stivali','amuleto','anello'],RSL={armatura:'a',elmo:'h',stivali:'b',amuleto:'m',anello:'r'};
const RGE={armatura:'🛡️',elmo:'⛑️',stivali:'🥾',amuleto:'📿',anello:'💍'},RGA={amuleto:1.5,anello:2.2},RGH={armatura:40,elmo:16,stivali:12,amuleto:8},RGP={armatura:.9,elmo:.6,stivali:.6,amuleto:.9,anello:.8},RGT={armatura:'Armatura',elmo:'Elmo',stivali:'Stivali',amuleto:'Amuleto',anello:'Anello'};
const RKE=k=>RT[k]?RT[k].e:RGE[k];
/* Oggetti unici: sempre leggendari, con un effetto che hanno solo loro */
const RUQ={
 excalibeer:{k:'spada',n:'Excalibeer',d:'Danno critico +40%',f:s=>s.cd+=.4},spaccabotti:{k:'martello',n:'Lo Spaccabotti',d:'Spezzi la guardia il 50% più in fretta',f:s=>s.ps*=1.5},cavatappi:{k:'pugnali',n:'Cavatappi del Diavolo',d:'Critico +15%',f:s=>s.crit=Math.min(.75,s.crit+.15)},
 bacco:{k:'arco',n:'Arco di Bacco',d:'Energia +30%',f:s=>s.en*=1.3},mestolo:{k:'bastone',n:'Mestolo Cosmico',d:'Colpi speciali +25%',f:s=>s.spec*=1.25},tagliaconti:{k:'ascia',n:'La Tagliaconti',d:'Oro +30% e danni +5%',f:s=>{s.gold+=.3;s.atk*=1.05}},
 stradivino:{k:'liuto',n:'Stradivino',d:'+4% vita a ogni turno',f:s=>s.reg+=.04},bud:{k:'guanti',n:'Pugni di Bud',d:'Ogni punto combo vale il 3% in più',f:s=>s.cmb+=.03},sbronza:{k:'catena',n:'Catena della Sbronza',d:'Recuperi il 6% del danno che fai',f:s=>s.vamp+=.06},
 botte:{k:'armatura',n:'Botte Corazzata',d:'−15% danni subiti',f:s=>s.red*=.85},secchiello:{k:'elmo',n:'Secchiello del Re',d:'Vita +12%',f:s=>s.hp*=1.12},zoccoli:{k:'stivali',n:'Zoccoli del Cameriere',d:'Zone verdi +15%',f:s=>s.win*=1.15},
 tappo:{k:'amuleto',n:'Tappo d\'Oro',d:'Le pozioni curano il 15% in più',f:s=>s.pot+=.15},oste:{k:'anello',n:'Anello dell\'Oste',d:'Danni +10%',f:s=>s.atk*=1.1}
};
const RR=[{t:'Comune',c:'#b9b4d6',m:1,p:1},{t:'Raro',c:'#4fc3f7',m:1.12,p:1.8},{t:'Epico',c:'#c77dff',m:1.25,p:3.2},{t:'Leggendario',c:'#ffb02e',m:1.4,p:6}];
const RA={
 fuoco:{e:'🔥',t:'Fuoco',d:'+15% danno come bruciatura'},vampiro:{e:'🩸',t:'Vampiro',d:'recuperi il 6% del danno fatto'},
 critico:{e:'🎯',t:'Critico',d:'+12% probabilità di critico'},gelo:{e:'❄️',t:'Gelo',d:'attacchi nemici più lenti del 15%'},
 spine:{e:'🌵',t:'Spine',d:'riflette il 25% dei danni subiti'},fortuna:{e:'🍀',t:'Fortuna',d:'+20% oro trovato'},
 energia:{e:'⚡',t:'Energia',d:'colpo speciale più rapido del 30%'},rigenera:{e:'💚',t:'Rigenera',d:'+3% vita a ogni turno'}
};
const RAK={w:['fuoco','vampiro','critico','energia'],armatura:['spine','gelo','rigenera'],elmo:['spine','rigenera','fortuna'],stivali:['gelo','energia','critico'],amuleto:['fortuna','critico','gelo','energia','rigenera'],anello:['fuoco','vampiro','critico','fortuna']};
/* nemici: w = debole a, r = resiste a, sp = durata dell'attacco in ms, h = colpi */
const RE=[
 {e:'🐀',t:'Topo ubriaco',w:'spada',r:'bastone',hp:.85,at:.9,sp:1150,h:1,mv:['furto']},
 {e:'🦇',t:'Pipistrello',w:'arco',r:'martello',hp:.8,at:.55,sp:900,h:2,mv:['veleno']},
 {e:'💀',t:'Scheletro sommelier',w:'martello',r:'pugnali',hp:1,at:1,sp:1200,h:1,mv:['scudo']},
 {e:'🦠',t:'Muffa vivente',w:'bastone',r:'spada',hp:1.15,at:.85,sp:1500,h:1,mv:['cura','veleno']},
 {e:'🕷️',t:'Ragno delle botti',w:'martello',r:'arco',hp:.9,at:.55,sp:1000,h:2,mv:['veleno']},
 {e:'🥷',t:'Ladro di bottiglie',w:'spada',r:'pugnali',hp:.9,at:1.05,sp:850,h:1,mv:['furto']},
 {e:'👻',t:'Fantasma del cliente',w:'bastone',r:'martello',hp:.95,at:1,sp:1650,h:1,mv:['scudo','cura']},
 {e:'👹',t:'Buttafuori',w:'pugnali',r:'spada',hp:1.25,at:1.2,sp:1400,h:1,mv:['forte']},
 {e:'🐍',t:'Serpente',w:'pugnali',r:'arco',hp:.85,at:1.05,sp:800,h:1,mv:['veleno','forte']},
 {e:'👁️',t:'Occhio curioso',w:'arco',r:'bastone',hp:1,at:.6,sp:1250,h:2,mv:['forte','scudo']},
 {e:'🐺',t:'Cane da guardia',w:'liuto',r:'ascia',hp:.95,at:1.1,sp:900,h:1,mv:['forte']},
 {e:'🍄',t:'Fungo allegro',w:'ascia',r:'liuto',hp:1.1,at:.8,sp:1350,h:1,mv:['cura','veleno']},
 {e:'🗿',t:'Statua dell\'antenato',w:'martello',r:'liuto',hp:1.35,at:1,sp:1700,h:1,mv:['scudo','forte']},
 {e:'🧜‍♀️',t:'Sirena stonata',w:'liuto',r:'spada',hp:.9,at:1,sp:1100,h:1,mv:['cura']},
 {e:'🤡',t:'Giullare triste',w:'ascia',r:'arco',hp:.95,at:.6,sp:950,h:2,mv:['furto','forte']},
 {e:'😈',t:'Diavoletto in ferie',w:'bastone',r:'ascia',hp:1,at:1.1,sp:1000,h:1,mv:['forte','veleno']},
 {e:'🦀',t:'Granchio di cantina',w:'guanti',r:'catena',hp:1.2,at:.9,sp:1250,h:1,mv:['scudo']},
 {e:'🧌',t:'Troll del barile',w:'catena',r:'guanti',hp:1.3,at:1.15,sp:1500,h:1,mv:['forte','cura']},
 {e:'🪳',t:'Scarafaggio reale',w:'guanti',r:'spada',hp:.85,at:.6,sp:850,h:2,mv:['furto']},
 {e:'🦑',t:'Calamaro ubriaco',w:'catena',r:'liuto',hp:1,at:.55,sp:1000,h:2,mv:['veleno','scudo']}
];
const RB_=[
 {e:'🧟',t:'L\'Oste Dannato',w:'spada',r:'bastone',sp:1200,h:2,mv:['forte'],q:'«Il conto. Adesso.»'},{e:'🛢️',t:'La Botte Vivente',w:'martello',r:'arco',sp:1450,h:1,mv:['scudo','cura'],q:'«Glu glu glu.»'},
 {e:'🦂',t:'La Regina Scorpione',w:'pugnali',r:'martello',sp:950,h:2,mv:['veleno'],q:'«Un goccio del mio, tesoro?»'},{e:'🧛',t:'Il Conte Sbornia',w:'bastone',r:'pugnali',sp:1050,h:2,mv:['cura','forte'],q:'«Zero negativo, annata ottima.»'},
 {e:'🐉',t:'Il Drago Distillato',w:'arco',r:'spada',sp:1300,h:3,mv:['forte'],q:'«Attento, sono infiammabile.»'},{e:'🧞',t:'Il Genio della Bottiglia',w:'liuto',r:'ascia',sp:1000,h:2,mv:['scudo','furto'],q:'«Tre desideri? Ne esaudisco zero.»'},
 {e:'🌳',t:'La Vite Millenaria',w:'ascia',r:'liuto',sp:1500,h:1,mv:['cura','veleno'],q:'«Mi hanno vendemmiata abbastanza.»'},{e:'🐙',t:'Il Kraken del Tino',w:'spada',r:'martello',sp:1100,h:3,mv:['forte','scudo'],q:'«Otto braccia, otto bicchieri.»'},
 {e:'👺',t:'Il Doganiere Infernale',w:'pugnali',r:'arco',sp:850,h:2,mv:['furto','forte'],q:'«Qualcosa da dichiarare?»'},{e:'🌑',t:'Il Sommelier del Vuoto',w:'bastone',r:'spada',sp:950,h:2,mv:['scudo','veleno','forte'],q:'«Note di cenere e rimpianto.»'},
 {e:'🦍',t:'Il Gorilla Buttadentro',w:'catena',r:'guanti',sp:1150,h:2,mv:['forte','scudo'],q:'«Lista. Nome. Non c\'è.»'},{e:'🕸️',t:'La Tessitrice',w:'guanti',r:'catena',sp:900,h:2,mv:['veleno','cura'],q:'«Resta. Ho appena fatto il letto.»'}
];
const rBoss=f=>RB_[(f-1)%RB_.length];
const RBIO=[{t:'Le botti',c:'#7a3b1d',s:'Odore di legno e vino vecchio. L\'oste giura di aver sentito russare, qui sotto.'},{t:'Le cripte',c:'#3c4470',s:'Clienti che non hanno mai pagato il conto. Ora riposano qui. Più o meno.'},{t:'La muffa',c:'#2c5a3a',s:'La muffa ha imparato a camminare. E a portare rancore.'},{t:'Le fiamme',c:'#7a1f1f',s:'Qualcuno distilla da mille anni senza spegnere il fuoco.'},{t:'Il vuoto',c:'#4a1f6e',s:'Le pareti finiscono. Le scale no.'},{t:'Il mare di vino',c:'#6b1238',s:'Un oceano rosso, con le onde e le maree. Qualcuno ci nuota.'},{t:'Il giardino',c:'#4d6b1a',s:'Viti alte come torri, sotto un sole che non esiste.'},{t:'Il palazzo',c:'#8a6a1c',s:'Oro, specchi e un tavolo apparecchiato per te. Sembra una trappola. Lo è.'}];
const rBio=f=>RBIO[Math.floor((f-1)/5)%RBIO.length];
const GROW=1.23,HP0=50,AT0=16.5; // crescita e base dei nemici: tarate con tools/bilancia_gdr.js
const ROOMS=5,INVMAX=26,PMAX=8,POTMAX=5;

/* ---------- Formule ---------- */
const rG=l=>Math.pow(1.12,l-1);
const rNeed=l=>Math.round(38*Math.pow(1.125,l-1));
const rMLv=x=>Math.min(20,Math.floor(Math.sqrt((x||0)/3)));
function rFmt(n){n=Math.round(n);return n<10000?String(n):n<1e6?(n/1e3).toFixed(1).replace('.',',')+'k':n<1e9?(n/1e6).toFixed(1).replace('.',',')+'M':(n/1e9).toFixed(1).replace('.',',')+'Mrd'}
const rVal=i=>rG(i.l)*RR[i.r].m*(1+.06*i.p);
const rAtk=i=>(RT[i.k]?10:RGA[i.k]||0)*rVal(i);
const rHp=i=>(RGH[i.k]||0)*rVal(i);
function rNew(R,k,l,r){
  l=Math.max(1,l);const pool=RAK[RT[k]?'w':k].slice(),n=k=='amuleto'||k=='anello'?(r>=2?2:1):r==0?0:r==3?2:1,a=[];
  for(let i=0;i<n;i++)a.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
  return {id:R.nid++,k,l,r,p:0,a};
}
const rName=i=>(i.u?RUQ[i.u].n:RTN[i.k][Math.min(RTN[i.k].length-1,Math.floor((i.l-1)/5))])+(i.p?' +'+i.p:'');
function rRar(b){const x=Math.random()-(b||0);return x<.03?3:x<.13?2:x<.42?1:0}
function rDrop(R,f,b){const x=Math.random(),k=x<.5?pick(RK):x<.66?'armatura':x<.76?'elmo':x<.86?'stivali':x<.93?'amuleto':'anello';
  return rNew(R,k,f+(Math.random()<.35?1:0),rRar((b||0)+.01*(R.tal.fortuna||0)+(R.run&&rFmod(R.run.f)=='tesori'?.06:0)+.02*(R.run&&R.run.heat||0)))}
function rUni(R,u,l){const i=rNew(R,RUQ[u].k,l,3);i.u=u;return i}
const rBossDrop=(R,f)=>Math.random()<.07?rUni(R,pick(Object.keys(RUQ)),f+1):rDrop(R,f,.12);
/* Forziere ogni 5 piani, la prima volta: epico, e unico ogni 10 */
function rMile(R,f){if(f%5)return null;R.ess+=10;return f%10==0?rUni(R,pick(Object.keys(RUQ)),f+1):rNew(R,Math.random()<.5?pick(RK):pick(RGK),f+1,2)}
/* Ogni piano può avere una regola speciale, sempre la stessa per quel piano */
const RFM={festa:['🎉','Festa in cantina','Oro +50%',e=>e.gold=Math.round(e.gold*1.5)],furia:['😤','Rissa','Nemici +15% danni, esperienza +40%',e=>{e.at*=1.15;e.xp=Math.round(e.xp*1.4)}],fretta:['⏩','Ultimo giro','Nemici più veloci, oro +30%',e=>{e.sp*=.88;e.gold=Math.round(e.gold*1.3)}],nebbia:['🌫️','Fumo di sigaro','Zone verdi più strette, esperienza +30%',e=>e.xp=Math.round(e.xp*1.3)],tesori:['💎','Annata d\'oro','Oggetti rari più frequenti'],doppia:['🍻','Happy hour','Due bevande all\'inizio']};
const rFmod=f=>f<3?null:[null,'festa','furia',null,'fretta','nebbia','tesori',null,'doppia'][(f*5+(f>>2))%9];
/* Consumabili: massimo 3 per tipo */
const RCI={bomba:['💣','Bomba','Tanti danni e intacca la guardia. Usa il turno.',20],tonico:['⚡','Tonico','+60 energia subito',15],fumo:['💨','Fumogeno','Il nemico salta il prossimo turno',18]};
const rCiP=(R,k)=>Math.round(RCI[k][3]*rG(R.max)),rBagN=R=>Object.values(R.bag).reduce((a,b)=>a+b,0);
const rById=(R,id)=>R.inv.find(i=>i.id===id);
const rEq=R=>({w:rById(R,R.eq.w),w2:rById(R,R.eq.w2),a:rById(R,R.eq.a),m:rById(R,R.eq.m),h:rById(R,R.eq.h),b:rById(R,R.eq.b),r:rById(R,R.eq.r)});
function rStats(R,useW2){
  const q=rEq(R),w=useW2&&q.w2?q.w2:q.w,af={},gear=[q.a,q.m,q.h,q.b,q.r].filter(Boolean);[w].concat(gear).forEach(i=>i.a.forEach(x=>af[x]=(af[x]||0)+1));
  const ma=rMLv(R.mast[w.k]),b=R.run&&R.run.b||{},B=k=>b[k]||0,T=k=>R.tal[k]||0,C=k=>R.cls==k?rCr(R):0,pw=(1+.12*R.asc)*(1+.01*Object.keys(R.tro).length);
  const st={w,af,ma,atk:(rAtk(w)+gear.reduce((s,i)=>s+rAtk(i),0))*(1+rScale(R,w.k)+.015*ma)*(1+.03*T('guerriero'))*(1+.18*B('whisky')+.35*B('grappa'))*pw,
    hp:Math.round((60+gear.reduce((s,i)=>s+rHp(i),0))*(1+.04*R.v)*(1+.03*T('colosso'))*Math.max(.4,1+.18*B('vino')-.15*B('grappa'))*pw),
    crit:Math.min(.7,.05+.006*R.d+.12*(af.critico||0)+(w.k=='pugnali'?.08:0)+.12*B('gin')+.08*C('ladro')),cd:1.6+.008*R.d+.25*C('duellante'),win:Math.min(1.7,(1+.015*R.d)*(1+.18*B('caffe'))),
    vamp:.06*(af.vampiro||0)+.05*B('amaro'),reg:.03*(af.rigenera||0)+.03*B('sidro'),en:(1+.3*(af.energia||0)+.06*T('maestro')+.02*R.g)*(1+.2*C('sciamano')),gold:1+.2*(af.fortuna||0)+.35*B('spritz')+.1*R.asc+.2*C('ladro'),
    red:Math.pow(.86,B('mirto'))/(1+.03*R.s)*(1-.08*C('guardiano')),pot:.45+.04*T('alchimista')+.2*B('acqua')+.12*C('oste'),spec:(1+.4*B('tequila')+.01*R.g+.12*C('sciamano'))*(ma>=10?1.2:1),e0:Math.min(100,45*B('rum')),hunt:1+.05*T('cacciatore'),def:Math.max(.15,.4-.04*T('scudiero')),pet:1+.1*T('domatore')+.02*R.g,ps:1+.15*C('guardiano'),bers:.35*C('berserker'),cmb:.05+.02*C('duellante'),tech:ma>=2,tcost:ma>=5?40:50,poi:1+.35*C('oste')};
  st.atk*=1+.03*(R.up.armi||0);st.hp*=1+.03*(R.up.cucina||0);
  [w].concat(gear).forEach(i=>i.u&&RUQ[i.u].f(st));if(R.run&&R.run.rl&&typeof RRL!='undefined')R.run.rl.forEach(k=>RRL[k]&&RRL[k][3](st));if(R.run&&rFmod(R.run.f)=='nebbia')st.win*=.88;st.hp=Math.round(st.hp);return st;
}
const REL=[{t:'feroce',at:1.25},{t:'corazzato',hp:1.35},{t:'fulmineo',sp:.82},{t:'velenoso',mv:'veleno'},{t:'furioso',mv:'forte'},{t:'gigante',hp:1.6,sp:1.12},{t:'manolesta',mv:'furto'}];
/* h = piccante (0-3): nemici più forti, premi più ricchi */
const rEnemy=(f,k,h)=>{const e=rEnemy0(f,k),m=RFM[rFmod(f)];if(m&&m[3])m[3](e);if(h){e.hp=e.max=Math.round(e.hp*(1+.15*h));e.at*=1+.1*h;e.xp=Math.round(e.xp*(1+.2*h));e.gold=Math.round(e.gold*(1+.2*h))}return e};
function rEnemy0(f,kind){
  const boss=kind=='boss',T=boss?rBoss(f):pick(RE.slice(0,Math.min(RE.length,3+f))),B=boss?{hp:2.5,at:T.h>1?1.35/T.h+.12:1.25}:T,el=kind=='elite',M=el?pick(REL):{};
  const g=Math.pow(GROW,f-1),hp=Math.round(HP0*g*B.hp*(el?1.4*(M.hp||1):1)),mv=(T.mv||[]).slice();if(M.mv&&!mv.includes(M.mv))mv.push(M.mv);
  return {e:T.e,t:(el?'👑 ':'')+T.t+(el?' '+M.t:''),n:T.t,w:T.w,r:T.r,sp:T.sp*(M.sp||1),h:T.h,f,kind,hp,max:hp,at:AT0*g*B.at*(el?1.15*(M.at||1):1),mv,
    xp:Math.round(10*rG(f)*(el?2:boss?4:1)),gold:Math.round(9*rG(f)*(.85+Math.random()*.3)*(el?2:boss?4:1))};
}
/* Mosse nemiche annunciate prima del tuo turno */
const RINT={att:['⚔️','Attacco'],forte:['💥','Colpo caricato: un attacco perfetto lo interrompe'],scudo:['🛡️','Guardia alta: i colpi normali fanno metà danno'],cura:['💚','Si cura: un attacco perfetto lo interrompe'],veleno:['☠️','Morso velenoso: para o ti avveleni'],furto:['🪙','Punta alla tua borsa: parata perfetta o perdi oro']};
const rIntent=(en,turn)=>turn<2||!en.mv||!en.mv.length||Math.random()>(en.kind=='boss'?.55:en.kind=='elite'?.5:.38)?'att':pick(en.mv);
const rMul=(k,en)=>en.w==k?1.4:en.r==k?.75:1;
function rHit(st,en,q,crit){
  const c=crit||Math.random()<st.crit;
  return {c,d:Math.max(1,Math.round(st.atk*RT[st.w.k].m*q*rMul(st.w.k,en)*(en.kind!='lotta'?st.hunt:1)*(c?st.cd:1)*(st.af.fuoco?1.15:1)*(.94+Math.random()*.12)))};
}

/* ---------- Mercato: domanda e offerta per categoria ----------
   Comprare alza il prezzo, vendere lo abbassa, ogni stanza lo riporta verso 1.
   Vendita massima .4×1.3×1.1 < acquisto minimo .7×.9: non si guadagna rivendendo. */
const rBase=i=>46*rG(i.l)*RR[i.r].p*(1+.14*i.p)*(RT[i.k]?1:RGP[i.k])*(i.u?1.5:1);
const rIdx=(R,k)=>R.mkt.idx[k]||1;
const rBuyP=(R,i)=>Math.round(rBase(i)*rIdx(R,i.k)*(1-.02*(R.tal.mercante||0)));
const rSellP=(R,i)=>Math.max(1,Math.round(rBase(i)*.4*rIdx(R,i.k)*(1+.02*(R.tal.mercante||0))));
const rPotP=R=>Math.round(13*rG(R.max)*(1+.2*R.pot));
const rForgeP=i=>Math.round(15*rG(i.l)*(1+.25*i.r)*Math.pow(1.4,i.p));
const rRefP=R=>Math.round(14*rG(R.max));
const rShift=(R,k,d)=>R.mkt.idx[k]=Math.max(.7,Math.min(1.3,rIdx(R,k)+d));
function rDrift(R){for(const k in R.mkt.idx)R.mkt.idx[k]+=(1-R.mkt.idx[k])*.1}
function rStock(R){R.mkt.stock=shuf(RK).slice(0,3).concat(shuf(RGK).slice(0,4)).map(k=>rNew(R,k,R.max+pick([-1,0,0,1]),rRar(-.02)))}
function rBuy(R,id){const i=R.mkt.stock.find(x=>x.id===id),p=i&&rBuyP(R,i);if(!i)return 'Non c\'è più';if(R.gold<p)return 'Oro insufficiente';if(R.inv.length>=rInvMax(R))return 'Zaino pieno: vendi qualcosa';
  R.gold-=p;R.inv.push(i);R.mkt.stock=R.mkt.stock.filter(x=>x!==i);rShift(R,i.k,.08);return null}
function rSell(R,id){const i=rById(R,id);if(!i||Object.values(R.eq).includes(id))return 0;const p=rSellP(R,i);R.gold+=p;R.inv=R.inv.filter(x=>x!==i);rShift(R,i.k,-.07);return p}
function rForge(R,id){const i=rById(R,id),c=rForgeP(i);if(i.p>=PMAX||R.gold<c)return false;R.gold-=c;i.p++;return true}

/* ---------- Eroe ---------- */
function rHero0(name,k){const R={name,lv:1,xp:0,pts:0,f:0,v:0,d:0,s:0,g:0,ver:3,gold:30,inv:[],eq:{},pot:2,mast:{},max:1,run:null,mkt:{idx:{},stock:[]},kills:0,deaths:0,nid:1};rMig(R);
  const w=rNew(R,k,1,0),a=rNew(R,'armatura',1,0);R.inv.push(w,a);R.eq={w:w.id,w2:null,a:a.id,m:null};rStock(R);return R}
function rXp(R,x){R.xp+=x;let up=0;while(R.xp>=rNeed(R.lv)){R.xp-=rNeed(R.lv);R.lv++;R.pts+=2;if(R.lv%3==0)R.tp++;up++}return up}
function rDoors(){const W=[['lotta',43],['elite',16],['tesoro',10],['evento',16],['riposo',10],['bottega',7],['scasso',8]],tot=W.reduce((s,x)=>s+x[1],0);
  const one=()=>{let x=Math.random()*tot;for(const [k,p] of W){if((x-=p)<0)return k}return 'lotta'};
  const a=Math.random()<.75?'lotta':'elite';let b=one();if(b==a)b=a=='lotta'?'elite':'lotta';return shuf([a,b])}

/* ---------- Salvataggi vecchi: aggiunge i campi nuovi senza perdere niente ---------- */
function rMig(R){
  if(R.tp==null)R.tp=Math.floor(R.lv/3);const D={tal:{},ess:0,pets:{},pet:null,qs:[],tro:{},bes:{},asc:0,cnt:{},seen:{},bag:{},up:{},day:{d:'',s:0},heat:0};
  for(const k in D)if(R[k]==null)R[k]=D[k];if(R.cls===undefined)R.cls=null;
  if(R.ver!==3){R.s=0;R.g=0;rRespec(R);R.ver=3;R.news=1} // statistiche nuove: i punti già spesi tornano da distribuire
while(R.qs.length<3)R.qs.push(rQuest(R));rPetCheck(R);return R}

/* ---------- Talenti: un punto ogni 3 livelli, 5 gradi ciascuno ---------- */
const RTA={guerriero:['⚔️','Guerriero','+3% danni'],colosso:['🗿','Colosso','+3% vita'],maestro:['⚡','Maestro d\'armi','+6% energia per il colpo speciale'],cacciatore:['👑','Cacciatore','+5% danni a élite e boss'],scudiero:['🛡️','Scudiero','«Difendi» ferma più danni'],alchimista:['🧪','Alchimista','+4% vita da ogni pozione'],mercante:['🏪','Mercante','prezzi migliori del 2%'],fortuna:['🍀','Fortunato','+1% oggetti rari'],domatore:['🐾','Domatore','compagni più forti del 10%']};

/* ---------- Bevande: potenziamenti che durano finché non risali ---------- */
const RBV={whisky:['🥃','Whisky','+18% danni'],vino:['🍷','Vino rosso','+18% vita massima'],caffe:['☕','Caffè corretto','Riflessi pronti: zone verdi più larghe'],amaro:['🍹','Amaro','Recuperi il 5% del danno che fai'],grappa:['🔥','Grappa','+35% danni, ma −15% vita'],acqua:['💧','Acqua','Le pozioni curano il 20% in più'],gin:['🍸','Gin','+12% critico'],spritz:['🧡','Spritz','+35% oro trovato'],tequila:['🌵','Tequila','Colpi speciali +40%'],rum:['🏴‍☠️','Rum','Inizi ogni lotta con il 45% di energia'],sidro:['🍏','Sidro','+3% vita a ogni turno'],mirto:['🫐','Mirto','−14% danni subiti']};
const rDrinks=()=>shuf(Object.keys(RBV)).slice(0,3);

/* ---------- Compagni ---------- */
const RPT={gatto:['🐈','Gatto della taverna',2,'Graffia: danno extra a ogni turno'],cane:['🐕','Cane fedele',5,'A volte blocca un colpo al posto tuo'],gufo:['🦉','Gufo infermiere',9,'Ti cura un po\' a ogni turno'],scimmia:['🐒','Scimmia ladra',14,'Ruba oro extra dopo ogni lotta'],rana:['🐸','Rana allucinogena',20,'A volte confonde il nemico, che salta il turno'],drago:['🐲','Draghetto',28,'Sputa fuoco: tanto danno a ogni turno']};
const rPLv=x=>Math.min(20,1+Math.floor(Math.sqrt((x||0)/4)));
const rPPow=(R,st)=>(1+.05*(rPLv(R.pets[R.pet])-1))*st.pet;
function rPetCheck(R){let n=null;for(const k in RPT)if(R.pets[k]==null&&R.max>=RPT[k][2]){R.pets[k]=0;n=k;if(!R.pet)R.pet=k}return n}

/* ---------- Missioni ---------- */
const RQ={kill:['⚔️',n=>`Batti ${n} nemici`,8],arma:['🎯',(n,a)=>`Vinci ${n} lotte con ${RT[a].e} ${RT[a].t}`,4],parry:['✨',n=>`Fai ${n} parate perfette`,8],elite:['👑',n=>`Batti ${n} élite`,3],boss:['💀',n=>`Batti ${n} boss`,2],crit:['💥',n=>`Fai ${n} colpi critici`,6],stop:['✋',n=>`Interrompi ${n} mosse nemiche`,3],spec:['⚡',n=>`Usa ${n} colpi speciali`,5],brk:['💫',n=>`Spezza la guardia ${n} volte`,3],evento:['❓',n=>`Affronta ${n} eventi`,2]};
function rQuest(R){const u=R.qs.map(q=>q.k),k=pick(Object.keys(RQ).filter(x=>!u.includes(x))),n=RQ[k][2]+Math.floor(Math.random()*3);return {k,a:k=='arma'?pick(RK):null,n,p:0,g:Math.round(38*rG(R.max)*(.9+Math.random()*.3)),e:3+Math.floor(Math.random()*3)}}
function rCount(R,k,a){R.cnt[k]=(R.cnt[k]||0)+1;R.qs.forEach(q=>{if(q.k==k&&(k!='arma'||q.a==a)&&q.p<q.n)q.p++})}
function rClaim(R,i){const q=R.qs[i];if(!q||q.p<q.n)return null;R.gold+=q.g;R.ess+=q.e;R.qs.splice(i,1);R.qs.splice(i,0,rQuest(R));R.cnt.miss=(R.cnt.miss||0)+1;return q}

/* ---------- Essenze: smontare e incantare ---------- */
const rEss=i=>[1,3,8,20][i.r];
const rLvP=i=>4*(i.r+1),rReP=i=>3*(i.r+1),rUpP=i=>[10,30,90][i.r];
function rScrap(R,id){const i=rById(R,id);if(!i||Object.values(R.eq).includes(id))return 0;R.inv=R.inv.filter(x=>x!==i);R.ess+=rEss(i);return rEss(i)}
function rEnch(R,id,w){const i=rById(R,id),c=w=='l'?rLvP(i):w=='a'?rReP(i):rUpP(i);
  if(w=='l'&&i.l>=R.max||w=='a'&&!i.a.length||w=='r'&&i.r>2||R.ess<c)return false;R.ess-=c;
  if(w=='l')i.l=R.max;else if(w=='a')i.a=rNew(R,i.k,i.l,i.r).a;else{const o=i.a;i.r++;const n=rNew(R,i.k,i.l,i.r).a;i.a=o.concat(n.filter(x=>!o.includes(x))).slice(0,Math.max(o.length,n.length))}return true}

/* ---------- Trofei: ognuno dà +1% danni e vita, per sempre ---------- */
const RTR=[['Primo sangue','🩸','Batti un nemico',R=>R.kills>=1],['Buttafuori','🚪','Batti 50 nemici',R=>R.kills>=50],['Sterminatore','☠️','Batti 300 nemici',R=>R.kills>=300],['In discesa','🕯️','Raggiungi il piano 5',R=>R.max>=5],['Speleologo','⛏️','Raggiungi il piano 10',R=>R.max>=10],['Senza fondo','🕳️','Raggiungi il piano 20',R=>R.max>=20],['Leggenda','🌌','Raggiungi il piano 35',R=>R.max>=35],['Mani d\'oro','🪙','Possiedi 1.000 monete',R=>R.gold>=1000],['Riccone','💰','Possiedi 20.000 monete',R=>R.gold>=20000],['Intoccabile','✨','Fai 50 parate perfette',R=>R.cnt.parry>=50],['Fulmine','⚡','Usa 40 colpi speciali',R=>R.cnt.spec>=40],['Guastafeste','✋','Interrompi 20 mosse nemiche',R=>R.cnt.stop>=20],['Spaccamuri','💫','Spezza la guardia 25 volte',R=>R.cnt.brk>=25],['Gladiatore','🏟️','Supera 10 ondate nell\'arena',R=>R.cnt.arena>=10],['Lingua di fuoco','🌶️','Batti un boss con il piccante al massimo',R=>R.cnt.hot3>=1],['Nemesi','🧐','Batti Gino il rivale 5 volte',R=>R.cnt.riv>=5],['Di casa','🏠','Compra 8 migliorie della taverna',R=>Object.values(R.up).reduce((a,b)=>a+b,0)>=8],['Specialista','🎯','Porta un\'arma al grado 5',R=>RK.some(k=>rMLv(R.mast[k])>=5)],['Tuttofare','🧰','Vinci almeno una volta con ogni arma',R=>RK.every(k=>R.mast[k]>0)],['Pezzo unico','✦','Possiedi un oggetto unico',R=>R.inv.some(i=>i.u)],['Bardato','🧥','Indossa tutti e 5 i pezzi',R=>RGK.every(k=>R.eq[RSL[k]])],['Collezionista','🟠','Possiedi un oggetto leggendario',R=>R.inv.some(i=>i.r==3)],['Zoo','🐾','Sblocca 3 compagni',R=>Object.keys(R.pets).length>=3],['Fattorino','📜','Completa 10 missioni',R=>R.cnt.miss>=10],['Sbronza epica','🥴','Tieni 5 bevande in una discesa',R=>R.cnt.bev5>=1],['Zoologo','📖','Incontra 20 nemici diversi',R=>Object.keys(R.bes).length>=20],['Di nuovo qui','🔄','Rinasci una volta',R=>R.asc>=1]];
function rTroCheck(R){const n=[];RTR.forEach(t=>{if(!R.tro[t[0]]&&t[3](R)){R.tro[t[0]]=1;R.ess+=3;n.push(t)}});return n}

/* ---------- Rinascita: si ricomincia più forti ---------- */
const ASCF=20;
function rAscend(R){if(R.max<ASCF)return null;const k=rEq(R).w.k,N=rHero0(R.name,k);['mast','pets','pet','tro','bes','cnt','kills','deaths','ess','seen'].forEach(x=>N[x]=R[x]);N.asc=R.asc+1;return N}

/* ---------- Statistiche: ogni arma usa la sua al 4% per punto, le altre due d'attacco all'1,5% ---------- */
const RST={f:['💪','Forza','Danni con spada, martello, ascia e guanti'],d:['🦶','Destrezza','Danni con pugnali, arco e catena, critico, zone verdi più larghe'],g:['🔮','Ingegno','Danni con bastone e liuto, energia, speciali e compagni'],v:['❤️','Vigore','+4% vita'],s:['🪨','Resistenza','Meno danni subiti']};
const RSC={spada:'f',martello:'f',ascia:'f',guanti:'f',pugnali:'d',arco:'d',catena:'d',bastone:'g',liuto:'g'};
const rScale=(R,k)=>['f','d','g'].reduce((a,x)=>a+R[x]*(x==RSC[k]?.04:.015),0);
function rRespec(R){for(const k in RST){R.pts+=R[k]||0;R[k]=0}}
/* ---------- Vocazioni: dal livello 10, crescono al 25 e al 40 ---------- */
const RCL={berserker:['🪓','Berserker','Più sei ferito, più fai male: fino a +35% danni'],duellante:['🤺','Duellante','Critici +25% di danno, le combo valgono di più'],guardiano:['🏰','Guardiano','−8% danni subiti, spezzi la guardia più in fretta'],oste:['🍺','Oste','Pozioni +12%, veleni e sanguinamento +35%'],ladro:['🎭','Ladro','+8% critico, +20% oro, primo colpo sempre critico'],sciamano:['🌙','Sciamano','+20% energia, speciali +12%']};
const RCLV=[10,25,40];
const rCr=R=>R.lv>=40?2:R.lv>=25?1.5:1;
/* ---------- Tecniche: si sbloccano con la maestria al grado 2 ---------- */
const RTC={spada:{t:'Affondo',m:1.6,ps:25,d:'colpo forte che intacca la guardia'},martello:{t:'Spaccaguardia',m:1.2,ps:60,d:'quasi spezza la guardia da solo'},pugnali:{t:'Raffica',m:1.3,ps:10,poi:2,d:'fa sanguinare per 2 turni'},arco:{t:'Freccia azzoppante',m:1.35,ps:15,def:.5,d:'dimezza i danni del turno'},bastone:{t:'Scudo arcano',m:1.1,ps:10,def:.2,d:'ti protegge per il turno'},ascia:{t:'Falciata',m:1.7,ps:15,d:'colpo pesante e sicuro'},guanti:{t:'Uno-due',m:1.3,ps:20,cmb:2,d:'alza la combo di 2'},catena:{t:'Sgambetto',m:1.2,ps:35,def:.6,d:'intacca la guardia e ti copre'},liuto:{t:'Assolo',m:1.25,ps:10,cmb:2,heal:.05,d:'alza la combo di 2 e ti cura'}};
/* ---------- Stili d'attacco: w = zone verdi, m = danno, e = energia, ps = guardia ---------- */
const RSY={preciso:['🎯','Preciso',{w:1.3,m:.82,e:1.25,ps:1}],normale:['⚔️','Normale',{w:1,m:1,e:1,ps:1}],rischio:['💢','Rischioso',{w:.7,m:1.35,e:.9,ps:1.3}]};
const CMAX=6,rPsMax=(en,n)=>(en.kind=='boss'?150:en.kind=='elite'?115:90)+30*n;
const rPsHit=(st,q)=>(q*16+(q>=1.05?12:0))*(st.w.k=='martello'?1.35:1)*st.ps;
/* Quanto è dura: vita contro danni previsti nella lotta col boss */
function rRisk(R,f){const st=rStats(R),B=rBoss(f),g=Math.pow(GROW,f-1),hp=HP0*g*2.5*(1+.15*(R.heat||0)),at=AT0*g*(B.h>1?1.35/B.h+.12:1.25)*B.h*(1+.1*(R.heat||0)),m=Math.max(rMul(st.w.k,{w:B.w,r:B.r}),rEq(R).w2?rMul(rEq(R).w2.k,{w:B.w,r:B.r})*.9:0);
  return st.hp/(hp/(st.atk*m*(1+st.crit*(st.cd-1)))*at*st.red)}
const RRK=[[.45,'Facile','🟢'],[.3,'Alla pari','🟡'],[.18,'Dura','🟠'],[0,'Quasi impossibile','🔴']];
const rRiskT=(R,f)=>RRK.find(x=>rRisk(R,f)>=x[0]);

/* ---------- Migliorie della taverna: dove finisce l'oro in più ---------- */
const RUP={armi:['⚔️','Sala d\'armi','+3% danni',5],cucina:['🍲','Cucina','+3% vita',5],cantina:['🧪','Cantina privata','+1 pozione trasportabile',3],scrigno:['🧳','Scrigno','+4 posti nello zaino',3],altare:['💠','Altarino','+2 essenze a ogni boss',3]};
const rInvMax=R=>INVMAX+4*(R.up.scrigno||0),rPotMax=R=>POTMAX+(R.up.cantina||0);
const rTavP=(R,k)=>Math.round(55*rG(R.max)*Math.pow(1.7,R.up[k]||0)*(k=='armi'||k=='cucina'?1:1.3));
function rTav(R,k){const l=R.up[k]||0,c=rTavP(R,k);if(l>=RUP[k][3]||R.gold<c)return false;R.gold-=c;R.up[k]=l+1;return true}
/* ---------- Regalo del giorno: cresce se torni ogni giorno, fino a 7 ---------- */
const rDay=t=>{const d=new Date(t);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
function rDaily(R,now){const today=rDay(now);if(R.day.d===today)return null;R.day.s=R.day.d===rDay(now-864e5)?R.day.s+1:1;R.day.d=today;
  const s=Math.min(7,R.day.s),g=Math.round(25*rG(R.max)*(1+.15*(s-1)));R.gold+=g;R.ess+=2;let c=null;if(R.day.s%3==0){c=pick(Object.keys(RCI));R.bag[c]=Math.min(3,(R.bag[c]||0)+1)}return {g,s:R.day.s,c}}
/* ---------- Gino, il rivale: ti aspetta alla stanza 3 di certi piani ---------- */
const RIV=['«Ancora tu? La bottiglia perfetta è MIA.»','«Ho studiato le tue mosse. Più o meno.»','«Stavolta ho messo le scarpe buone.»','«Mia madre dice che sono più bravo di te.»','«Chi perde paga da bere. Cioè tu.»','«Ho un piano. È lo stesso di prima, ma più convinto.»'];
const rRivF=f=>f>=2&&f%3==2;
function rRival(R,f){const g=Math.pow(GROW,f-1),hp=Math.round(HP0*g*1.6),k=pick(RK);return {e:'🧐',t:'Gino, il rivale',n:'Gino il rivale',w:k,r:pick(RK.filter(x=>x!=k)),sp:1050,h:1,f,kind:'elite',hp,max:hp,at:AT0*g*1.2,mv:['forte','scudo','furto'],rv:1,xp:Math.round(25*rG(f)),gold:Math.round(22*rG(f))}}
/* ---------- Indossa il meglio: i 5 pezzi, e le armi solo dello stesso tipo che già usi ---------- */
const rSc=x=>rAtk(x)*4+rHp(x);
function rBest(R){let n=0;for(const k of RGK){const b=R.inv.filter(i=>i.k==k).sort((a,b)=>rSc(b)-rSc(a))[0];if(b&&R.eq[RSL[k]]!==b.id){R.eq[RSL[k]]=b.id;n++}}
  for(const s of ['w','w2']){const c=rById(R,R.eq[s]);if(!c)continue;const o=R.eq[s=='w'?'w2':'w'],b=R.inv.filter(i=>i.k==c.k&&i.id!==o).sort((a,b)=>rAtk(b)-rAtk(a))[0];if(b&&b.id!==c.id&&rAtk(b)>rAtk(c)){R.eq[s]=b.id;n++}}return n}

const rArEss=n=>Math.floor(n/2)+(n>=10?5:0)+(n>=20?10:0); // essenze dell'arena per ondate superate
