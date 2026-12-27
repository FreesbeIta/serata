/* =====================================================================
   🍷 CANTINA MALEDETTA (GDR da solo) — dati, formule ed economia
   Solo logica, niente schermate: così l'equilibrio si può simulare con
   tools/bilancia_gdr.js. Salvataggio in S.rpg.
   ===================================================================== */
const RT={ // tipi di arma: m = moltiplicatore danno
 spada:{e:'⚔️',t:'Spada',m:1,how:'Due fendenti: tocca quando il cursore è nella zona verde. Una parata perfetta contrattacca.',sp:'Turbine',sd:'2 volte il danno'},
 martello:{e:'🔨',t:'Martello',m:1.12,how:'Tieni premuto per caricare e lascia nella zona verde. Se esageri ti sbilanci. Un colpo perfetto può stordire.',sp:'Terremoto',sd:'1,5 volte il danno e stordisce'},
 pugnali:{e:'🗡️',t:'Pugnali',m:1.05,how:'Sei punti deboli compaiono in fretta: toccali prima che spariscano. Critici più frequenti.',sp:'Lama avvelenata',sd:'danno pieno e veleno per 3 turni'},
 arco:{e:'🏹',t:'Arco',m:1.02,how:'Tre frecce: il mirino si muove, tocca quando è al centro. Il primo turno il nemico non risponde.',sp:'Pioggia di frecce',sd:'1,3 volte il danno, critico sicuro'},
 bastone:{e:'🪄',t:'Bastone',m:1.05,how:'Memorizza le rune e ripetile nell\'ordine giusto. Chi le azzecca tutte colpisce più forte.',sp:'Drenaggio',sd:'1,5 volte il danno e recuperi vita'}
};
const RK=Object.keys(RT);
const RTN={
 spada:['Spada arrugginita','Sciabola del bottaio','Lama del doganiere','Spada reale','Spada dei caduti'],
 martello:['Martello da botti','Mazza chiodata','Maglio del fabbro','Martello runico','Spaccamontagne'],
 pugnali:['Cavatappi gemelli','Coltelli da oste','Lame del ladro','Pugnali d\'ombra','Zanne del buio'],
 arco:['Arco storto','Arco da caccia','Arco lungo','Arco elfico','Arco della luna'],
 bastone:['Mestolo magico','Bastone nodoso','Verga di quercia','Scettro antico','Bastone del vuoto'],
 armatura:['Grembiule di cuoio','Giubba imbottita','Cotta di maglia','Corazza di piastre','Armatura del re'],
 amuleto:['Tappo portafortuna','Anello d\'ottone','Medaglione','Occhio di vetro','Cuore di drago']
};
const RKE=k=>RT[k]?RT[k].e:k=='armatura'?'🛡️':'📿';
const RR=[{t:'Comune',c:'#b9b4d6',m:1,p:1},{t:'Raro',c:'#4fc3f7',m:1.12,p:1.8},{t:'Epico',c:'#c77dff',m:1.25,p:3.2},{t:'Leggendario',c:'#ffb02e',m:1.4,p:6}];
const RA={
 fuoco:{e:'🔥',t:'Fuoco',d:'+15% danno come bruciatura'},vampiro:{e:'🩸',t:'Vampiro',d:'recuperi il 6% del danno fatto'},
 critico:{e:'🎯',t:'Critico',d:'+12% probabilità di critico'},gelo:{e:'❄️',t:'Gelo',d:'attacchi nemici più lenti del 15%'},
 spine:{e:'🌵',t:'Spine',d:'riflette il 25% dei danni subiti'},fortuna:{e:'🍀',t:'Fortuna',d:'+20% oro trovato'},
 energia:{e:'⚡',t:'Energia',d:'colpo speciale più rapido del 30%'},rigenera:{e:'💚',t:'Rigenera',d:'+3% vita a ogni turno'}
};
const RAK={w:['fuoco','vampiro','critico','energia'],armatura:['spine','gelo','rigenera'],amuleto:['fortuna','critico','gelo','energia','rigenera']};
/* nemici: w = debole a, r = resiste a, sp = durata dell'attacco in ms, h = colpi */
const RE=[
 {e:'🐀',t:'Topo ubriaco',w:'spada',r:'bastone',hp:.85,at:.9,sp:1150,h:1},
 {e:'🦇',t:'Pipistrello',w:'arco',r:'martello',hp:.8,at:.55,sp:900,h:2},
 {e:'💀',t:'Scheletro sommelier',w:'martello',r:'pugnali',hp:1,at:1,sp:1200,h:1},
 {e:'🦠',t:'Muffa vivente',w:'bastone',r:'spada',hp:1.15,at:.85,sp:1500,h:1},
 {e:'🕷️',t:'Ragno delle botti',w:'martello',r:'arco',hp:.9,at:.55,sp:1000,h:2},
 {e:'🥷',t:'Ladro di bottiglie',w:'spada',r:'pugnali',hp:.9,at:1.05,sp:850,h:1},
 {e:'👻',t:'Fantasma del cliente',w:'bastone',r:'martello',hp:.95,at:1,sp:1650,h:1},
 {e:'👹',t:'Buttafuori',w:'pugnali',r:'spada',hp:1.25,at:1.2,sp:1400,h:1},
 {e:'🐍',t:'Serpente',w:'pugnali',r:'arco',hp:.85,at:1.05,sp:800,h:1},
 {e:'👁️',t:'Occhio curioso',w:'arco',r:'bastone',hp:1,at:.6,sp:1250,h:2}
];
const RB_=[
 {e:'🧟',t:'L\'Oste Dannato',w:'spada',r:'bastone',sp:1200,h:2},{e:'🛢️',t:'La Botte Vivente',w:'martello',r:'arco',sp:1450,h:1},
 {e:'🦂',t:'La Regina Scorpione',w:'pugnali',r:'martello',sp:950,h:2},{e:'🧛',t:'Il Conte Sbornia',w:'bastone',r:'pugnali',sp:1050,h:2},
 {e:'🐉',t:'Il Drago Distillato',w:'arco',r:'spada',sp:1300,h:3}
];
const RBIO=[{t:'Le botti',c:'#7a3b1d'},{t:'Le cripte',c:'#3c4470'},{t:'La muffa',c:'#2c5a3a'},{t:'Le fiamme',c:'#7a1f1f'},{t:'Il vuoto',c:'#4a1f6e'}];
const rBio=f=>RBIO[Math.floor((f-1)/5)%5];
const ROOMS=5,INVMAX=20,PMAX=8,POTMAX=5;

/* ---------- Formule ---------- */
const rG=l=>Math.pow(1.12,l-1);
const rNeed=l=>Math.round(38*Math.pow(1.125,l-1));
const rMLv=x=>Math.min(20,Math.floor(Math.sqrt((x||0)/3)));
function rFmt(n){n=Math.round(n);return n<10000?String(n):n<1e6?(n/1e3).toFixed(1).replace('.',',')+'k':n<1e9?(n/1e6).toFixed(1).replace('.',',')+'M':(n/1e9).toFixed(1).replace('.',',')+'Mrd'}
const rVal=i=>rG(i.l)*RR[i.r].m*(1+.06*i.p);
const rAtk=i=>RT[i.k]?10*rVal(i):i.k=='amuleto'?1.5*rVal(i):0;
const rHp=i=>i.k=='armatura'?40*rVal(i):i.k=='amuleto'?8*rVal(i):0;
function rNew(R,k,l,r){
  l=Math.max(1,l);const pool=RAK[RT[k]?'w':k].slice(),n=k=='amuleto'?(r>=2?2:1):r==0?0:r==3?2:1,a=[];
  for(let i=0;i<n;i++)a.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
  return {id:R.nid++,k,l,r,p:0,a};
}
const rName=i=>RTN[i.k][Math.min(4,Math.floor((i.l-1)/5))]+(i.p?' +'+i.p:'');
function rRar(b){const x=Math.random()-(b||0);return x<.03?3:x<.13?2:x<.42?1:0}
function rDrop(R,f,b){const x=Math.random(),k=x<.6?pick(RK):x<.83?'armatura':'amuleto';return rNew(R,k,f+(Math.random()<.35?1:0),rRar(b))}
const rById=(R,id)=>R.inv.find(i=>i.id===id);
const rEq=R=>({w:rById(R,R.eq.w),w2:rById(R,R.eq.w2),a:rById(R,R.eq.a),m:rById(R,R.eq.m)});
function rStats(R,useW2){
  const q=rEq(R),w=useW2&&q.w2?q.w2:q.w,af={};[w,q.a,q.m].forEach(i=>i&&i.a.forEach(x=>af[x]=(af[x]||0)+1));
  const ma=rMLv(R.mast[w.k]);
  return {w,af,ma,atk:(rAtk(w)+(q.m?rAtk(q.m):0))*(1+.04*R.f+.015*ma),hp:Math.round((60+(q.a?rHp(q.a):0)+(q.m?rHp(q.m):0))*(1+.04*R.v)),
    crit:Math.min(.6,.05+.006*R.d+.12*(af.critico||0)+(w.k=='pugnali'?.08:0)),win:Math.min(1.5,1+.015*R.d)};
}
function rEnemy(f,kind){
  const T=kind=='boss'?RB_[(f-1)%5]:pick(RE.slice(0,Math.min(RE.length,3+f))),B=kind=='boss'?{hp:2.5,at:T.h>1?1.35/T.h+.12:1.25}:T,el=kind=='elite';
  const g=Math.pow(1.16,f-1),hp=Math.round(42*g*B.hp*(el?1.5:1));
  return {e:T.e,t:(el?'👑 ':'')+T.t,w:T.w,r:T.r,sp:T.sp,h:T.h,f,kind,hp,max:hp,at:15*g*B.at*(el?1.2:1),
    xp:Math.round(10*rG(f)*(el?2:kind=='boss'?4:1)),gold:Math.round(9*rG(f)*(.85+Math.random()*.3)*(el?2:kind=='boss'?4:1))};
}
const rMul=(k,en)=>en.w==k?1.4:en.r==k?.75:1;
function rHit(st,en,q,crit){
  const c=crit||Math.random()<st.crit;
  return {c,d:Math.max(1,Math.round(st.atk*RT[st.w.k].m*q*rMul(st.w.k,en)*(c?1.6:1)*(st.af.fuoco?1.15:1)*(.94+Math.random()*.12)))};
}

/* ---------- Mercato: domanda e offerta per categoria ----------
   Comprare alza il prezzo, vendere lo abbassa, ogni stanza lo riporta verso 1.
   Vendita massima .4×1.3 < acquisto minimo .7: non si guadagna rivendendo. */
const rBase=i=>46*rG(i.l)*RR[i.r].p*(1+.14*i.p)*(RT[i.k]?1:.9);
const rIdx=(R,k)=>R.mkt.idx[k]||1;
const rBuyP=(R,i)=>Math.round(rBase(i)*rIdx(R,i.k));
const rSellP=(R,i)=>Math.max(1,Math.round(rBase(i)*.4*rIdx(R,i.k)));
const rPotP=R=>Math.round(13*rG(R.max)*(1+.2*R.pot));
const rForgeP=i=>Math.round(15*rG(i.l)*(1+.25*i.r)*Math.pow(1.4,i.p));
const rRefP=R=>Math.round(14*rG(R.max));
const rShift=(R,k,d)=>R.mkt.idx[k]=Math.max(.7,Math.min(1.3,rIdx(R,k)+d));
function rDrift(R){for(const k in R.mkt.idx)R.mkt.idx[k]+=(1-R.mkt.idx[k])*.1}
function rStock(R){const ks=shuf(RK).slice(0,3).concat('armatura',Math.random()<.5?'armatura':pick(RK),'amuleto');
  R.mkt.stock=ks.map(k=>rNew(R,k,R.max+pick([-1,0,0,1]),rRar(-.02)))}
function rBuy(R,id){const i=R.mkt.stock.find(x=>x.id===id),p=i&&rBuyP(R,i);if(!i)return 'Non c\'è più';if(R.gold<p)return 'Oro insufficiente';if(R.inv.length>=INVMAX)return 'Zaino pieno: vendi qualcosa';
  R.gold-=p;R.inv.push(i);R.mkt.stock=R.mkt.stock.filter(x=>x!==i);rShift(R,i.k,.08);return null}
function rSell(R,id){const i=rById(R,id);if(!i||Object.values(R.eq).includes(id))return 0;const p=rSellP(R,i);R.gold+=p;R.inv=R.inv.filter(x=>x!==i);rShift(R,i.k,-.07);return p}
function rForge(R,id){const i=rById(R,id),c=rForgeP(i);if(i.p>=PMAX||R.gold<c)return false;R.gold-=c;i.p++;return true}

/* ---------- Eroe ---------- */
function rHero0(name,k){const R={name,lv:1,xp:0,pts:0,f:0,v:0,d:0,gold:30,inv:[],eq:{},pot:2,mast:{},max:1,run:null,mkt:{idx:{},stock:[]},kills:0,deaths:0,nid:1};
  const w=rNew(R,k,1,0),a=rNew(R,'armatura',1,0);R.inv.push(w,a);R.eq={w:w.id,w2:null,a:a.id,m:null};rStock(R);return R}
function rXp(R,x){R.xp+=x;let up=0;while(R.xp>=rNeed(R.lv)){R.xp-=rNeed(R.lv);R.lv++;R.pts+=2;up++}return up}
function rDoors(){const W=[['lotta',46],['elite',16],['tesoro',10],['evento',16],['riposo',12]];
  const one=()=>{let x=Math.random()*100;for(const [k,p] of W){if((x-=p)<0)return k}return 'lotta'};
  const a=Math.random()<.75?'lotta':'elite';let b=one();if(b==a)b=a=='lotta'?'elite':'lotta';return shuf([a,b])}
