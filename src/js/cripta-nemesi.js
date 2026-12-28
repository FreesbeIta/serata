/* =====================================================================
   🗡️ SOTTERRANEI — nemesi, armi con una storia, fazioni e commissioni
   M.nem  il mostro che ti ha ucciso, col suo nome · M.tro nemesi abbattute
   M.ws   storia di ogni arma e tratti scelti
   M.rep  reputazione delle quattro fazioni · M.ct commissione in corso · M.cb bacheca
   M.num  numeri di gioco, solo su questo telefono
   ===================================================================== */
/* ---------- Nemesi ---------- */
const DNOM=['Ossobuco','Gratta','Nonno Dente','Lo Storto','Mangiafango','Senzanaso','Cicatrice','Mezzorecchio','Tremarella','Sputacandele','Zoppo','Il Cognato'];
const DUNO={ratto:'Un topo',pipi:'Un pipistrello',schel:'Uno scheletro',fungo:'Un fungo',cing:'Un cinghiale',slime:'Uno slime',ragno:'Un ragno',zombi:'Uno zombi',mago:'Un mago',occhio:'Un occhio',yeti:'Uno yeti',golem:'Un golem',pianta:'Una pianta'};
function dunNemDie(M,D){const r=dunNemDie0(M,D),N=M.nem,l=D.lost||0;if(N&&l>0&&!D.day){N.sac=(N.sac||0)+l;D.lost=0;return r+` Si è preso il tuo sacco: ${N.sac} 💠. Battilo e le riprendi.`}return r}
function dunNemDie0(M,D){if(D.day)return '';let e=D.kby&&!D.kby.dead?D.kby:null;const P=D.p;if(!e||e.k=='boss')e=D.boss?null:D.en.filter(q=>!q.dead&&DCR[q.k]).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0];if(!e||!DCR[e.k])return '';
  const N=M.nem;if(e.nem&&N){N.l=Math.min(9,N.l+1);N.w++;N.n=D.n;return `${N.nm} ti ha ucciso di nuovo, e siamo a ${N.w} volte. Ora è al livello ${N.l}.`}
  if(N)return `${N.nm} ti sta ancora cercando.`;
  M.nem={k:e.k,nm:pick(DNOM.filter(q=>!(M.tro||[]).slice(-4).some(t=>t.nm==q))),l:1,w:1,n:D.n,af:pick(['corazza','fulmine','vampiro','bomba'])};return `${DUNO[e.k]} ti ha ucciso e adesso si vanta. Si fa chiamare ${M.nem.nm}: la prossima volta lo ritrovi.`}
function dunNemRoom(D){const M=D.meta,N=M.nem,P=D.p;if(!N||D.nms||D.day||D.boss||!D.ui&&!D.tst||!/lotta|elite|orda|ladro|totem/.test(D.kind)||D.n<Math.max(2,N.n-2)||!DEN[N.k])return;D.nms=1;if(M.run)M.run.nms=1;
  const q=dunSpot(D,(x,y)=>-Math.abs(Math.hypot(x-P.x,y-P.y)-230)),e=dunMk(D,N.k,q.x,q.y,1);Object.assign(e,{nem:1,nome:N.nm,aw:1,anx:1,af:N.af,ap:N.af=='corazza'?5+N.l:0});e.r*=1.22;e.hp=e.max=Math.round(e.max*(1.5+.35*N.l));e.dmg*=1.1+.05*N.l;if(N.af=='fulmine')e.spd*=1.2;D.en.push(e);
  D.sq.push({t:.9,f:()=>{D.ban={t:3.4,txt:'☠️ '+N.nm+' è tornato'};if(!e.dead)dunSay(D,e.x,e.y-e.r-30,N.w>1?pick(['Ancora tu?','Ti è piaciuto?','Conto io?']):pick(['Ti ricordi?','Bella fossa.','Sei più basso.']),'#ff8fa6')}})}
function dunNemKill(D,e){const M=D.meta,N=M.nem;if(!N)return;(M.tro=M.tro||[]).push({nm:N.nm,k:N.k,l:N.l,w:N.w,arm:D.p.w});if(M.tro.length>30)M.tro.shift();M.nem=null;const c=D.nms;dunRqAdd(D,6+3*N.l,e.x,e.y);if(N.sac){D.rq=(D.rq||0)+N.sac;if(M.run)M.run.rq=D.rq;const v=N.sac;D.sq.push({t:.9,f:()=>dunSay(D,D.p.x,D.p.y-46,'Sacco ripreso: +'+v+' 💠','#8ff0ff')})}D.loot.push(dunGear(D.n+2+N.l,N.l>2?2:1));dunSay(D,e.x,e.y-34,N.nm+' non riderà più','#ffd24a');D.shake=.7;D.sm=.4;const W=dunWst(M,D.p.w);W.nm=(W.nm||0)+1;dunEv(D,'nem');save()}
/* ---------- Armi con una storia ---------- */
const dunWst=(M,w)=>{const s=M.ws||(M.ws={});return s[w]||(s[w]={s:0,b:0,k:0,d:0,t:[]})};
const DWT=[
 ['Uccidi 100 nemici',s=>s.k,100,[['sete','🩸','Sete','Ogni uccisione ridà 1 punto vita'],['primo','🎯','Primo sangue','+60% danni a chi è ancora intero']]],
 ['Batti 3 guardiani',s=>s.b,3,[['tuono','⚡','Tuono','Ogni 7 colpi scoppia un lampo'],['ira','😡','Ira','Sotto metà vita fai il 35% di danni in più']]],
 ['Arriva alla stanza 15',s=>s.d,15,[['eco','🔁','Ricordo','Il colpo caricato si ripete da solo, più debole'],['boia','🪓','Boia','I nemici sotto il 20% di vita muoiono al primo colpo']]]];
const dWtN=(M,w)=>{const s=(M.ws||{})[w];if(!s)return -1;const i=(s.t||[]).length;return i<3&&DWT[i][1](s)>=DWT[i][2]?i:-1};
const dWName=(M,w)=>DWP[w].t+['',' segnata',' che ricorda',' di Nora'][(((M.ws||{})[w]||{}).t||[]).length].replace('segnata',/^(arco|martello|bastone|tomo)$/.test(w)?'segnato':/^(pugnali)$/.test(w)?'segnati':w=='bombe'?'segnate':'segnata').replace('ricorda',/^(pugnali|bombe)$/.test(w)?'ricordano':'ricorda');
function dunWsMul(D,e,src){const T=D.p.wst;if(!T||!T.length||!src)return 1;let m=1;const P=D.p;if(T.includes('primo')&&e.hp>=e.max)m*=1.6;if(T.includes('ira')&&P.hp<P.max*.5)m*=1.35;if(T.includes('boia')&&e.k!='boss'&&!e.nem&&!e.cap&&e.hp<e.max*.2)m*=12;
  if(T.includes('tuono')&&(P.wtc=(P.wtc||0)+1)>=7){P.wtc=0;D.sq.push({t:.03,f:()=>{D.fx.push({k:'lt',x:e.x,y:e.y,t:.22});dunSfx('zap');for(const o of dunNear(D,e.x,e.y,64))dunHit(D,o,dunAD(P,1.3),0)}})}return m}
function dunWsKill(D,e){const M=D.meta,P=D.p;if(!M||D.day)return;const s=dunWst(M,P.w);s.k++;if(e.k=='boss')s.b++;if(P.wst&&P.wst.includes('sete'))P.hp=Math.min(P.max,P.hp+1)}
function dunWsEnd(M,D){if(D.day)return;const s=dunWst(M,D.p.w);s.s++;s.d=Math.max(s.d,D.n)}
function dunWsH(M,w){const s=(M.ws||{})[w]||{s:0,b:0,k:0,d:0,t:[]},r=dWtN(M,w),i=(s.t||[]).length;return `<section class="pn wst"><div class="ph"><h3>${dWName(M,w)}</h3></div><p class="nt">${s.s?`Con te da ${s.s} ${s.s==1?'spedizione':'spedizioni'}. ${s.k} nemici, ${s.b} ${s.b==1?'guardiano':'guardiani'}, fino alla stanza ${s.d}.${s.nm?` Ha chiuso i conti con ${s.nm} ${s.nm==1?'nemesi':'nemesi'}.`:''}`:'Non ha ancora una storia. Portala giù.'}</p>${(s.t||[]).map((t,j)=>{const q=DWT[j][3].find(z=>z[0]==t);return `<div class="rsk"><b>${q[1]}</b><span><strong>${q[2]}</strong><small>${q[3]}</small></span></div>`}).join('')}${i<3?(r>=0?`<p class="nt"><b>L'arma è cambiata. Scegli come:</b></p>${DWT[i][3].map(q=>`<button class="dgi" style="--rc:#ffd24a" onclick="dunWsPick('${w}','${q[0]}')"><b class="re">${q[1]}</b><span><strong>${q[2]}</strong><small>${q[3]}</small></span></button>`).join('')}`:`<div class="stt"><b>🔒</b><div><strong>${DWT[i][0]}</strong><i><u style="width:${Math.min(100,DWT[i][1](s)/DWT[i][2]*100)}%"></u></i><small>${Math.min(DWT[i][2],DWT[i][1](s))} su ${DWT[i][2]}, poi scegli un tratto</small></div></div>`):''}</section>`}
function dunWsPick(w,t){const M=dunMeta(),i=dWtN(M,w);if(i<0||!DWT[i][3].some(q=>q[0]==t))return;M.ws[w].t.push(t);save();tune([392,523,659,784]);dunMenu(1)}

/* ---------- Fazioni ---------- */
const DFZ={
 forgia:['⚒️','La Forgia Profonda','Rispettano chi picchia forte','velato',l=>`+${4*l}% colpi critici`],
 velato:['🕯️','L\'Ordine Velato','Tengono il conto delle candele','forgia',l=>`+${9*l}% danni delle magie`],
 radici:['🌱','I Custodi delle Radici','Parlano più volentieri con le bestie','ombre',l=>`Il tuo compagno fa +${20*l}% danni`],
 ombre:['🌒','La Compagnia delle Ombre','Comprano, vendono, non chiedono','radici',l=>`+${12*l}% monete, e se cadi salvi un ${5*l}% di reliquie in più`]};
const DRPT=[0,3,8,16],dRpL=(M,f)=>{const r=((M&&M.rep)||{})[f]||0;let l=0;while(l<3&&r>=DRPT[l+1])l++;return l};
/* commissioni: id, fazione, testo, quanto, reputazione, evento */
const DCO=[
 ['f1','forgia','Batti un guardiano',1,2,'boss'],['f2','forgia','Abbatti 4 élite',4,1,'elite'],['f3','forgia','Interrompi 8 attacchi col colpo caricato',8,1,'intr'],['f4','forgia','Vinci un duello allo specchio',1,2,'duello'],
 ['v1','velato','Lancia 20 magie',20,1,'cast'],['v2','velato','Fai nascere 5 fusioni di magie',5,1,'comb'],['v3','velato','Completa un rito o accendi i bracieri',1,2,'rito'],['v4','velato','Risali con almeno 20 reliquie',20,2,'sali'],
 ['r1','radici','Supera 5 stanze con un compagno',5,1,'comp'],['r2','radici','Porta via o studia una creatura ferita',1,2,'fer'],['r3','radici','Sfuggi alla lava due volte',2,2,'fuga'],
 ['o1','ombre','Prendi un ladro',1,2,'ladro'],['o2','ombre','Saccheggia un santuario',1,2,'san'],['o3','ombre','Supera 4 stanze senza farti colpire',4,2,'puro'],['o4','ombre','Elimina la tua nemesi',1,3,'nem']];
const dCoOk=(M,c)=>(c[0]=='r1'||c[0]=='r2')?dBoL(M,'serraglio')>0:c[0]=='o4'?!!M.nem:true;
function dunCoB(M){if(!M.cb||M.cb.length<3){const f=shuf(Object.keys(DFZ)),L=[];for(const q of f){const c=pick(DCO.filter(z=>z[1]==q&&dCoOk(M,z)&&z[0]!=M.cl));if(c&&L.length<3)L.push(c[0])}M.cb=L}return M.cb}
const dCo=id=>DCO.find(c=>c[0]==id);
function dunEv(D,ev,n,set){const M=D&&D.meta;if(!M||!M.ct||D.day)return;const c=dCo(M.ct.id);if(!c||c[5]!=ev)return;if(set){if(n>=c[3])M.ct.p=c[3]}else M.ct.p=Math.min(c[3],(M.ct.p||0)+(n||1));if(M.ct.p>=c[3])dunCoWin(D,M,c)}
function dunCoWin(D,M,c){const F=DFZ[c[1]],l0=dRpL(M,c[1]),r=M.rep||(M.rep={});r[c[1]]=(r[c[1]]||0)+c[4];r[F[3]]=Math.max(0,(r[F[3]]||0)-(c[4]>1?1:0));const q=3+c[4]*3;M.rq=(M.rq||0)+q;M.cl=c[0];M.ct=null;M.cb=null;M.nct=(M.nct||0)+1;save();const l=dRpL(M,c[1]);if(typeof toast=='function'&&!DMUTE)toast(`${F[0]} Commissione compiuta: +${q} 💠 al borgo${l>l0?'. '+F[1]+': grado '+l:''}`);if(typeof tune=='function'&&!DMUTE)tune([523,659,784])}
function dunFzP(P,M){if(!M||!M.rep||M.run&&M.run.day)return;P.crit+=.04*dRpL(M,'forgia');P.mg*=1+.09*dRpL(M,'velato');P.coin*=1+.12*dRpL(M,'ombre')}
function dunFzH(M){const B=dunCoB(M),A=M.ct&&dCo(M.ct.id),row=c=>{const F=DFZ[c[1]];return `<button class="dgi" style="--rc:#8f7bd8" onclick="dunCoGo('${c[0]}')"><b class="re">${F[0]}</b><span><strong>${c[2]}</strong><small>${F[1]} · +${c[4]} reputazione, ${3+c[4]*3} 💠</small></span></button>`};
  return `<section class="pn"><div class="ph"><h3>Commissioni</h3></div>${A?`<div class="stt"><b>${DFZ[A[1]][0]}</b><div><strong>${A[2]}</strong><i><u style="width:${(M.ct.p||0)/A[3]*100}%"></u></i><small>${M.ct.p||0} su ${A[3]} · per ${DFZ[A[1]][1]}</small></div></div><button class="link sm" onclick="dunCoNo()">Rinuncia e cambia</button>`:`<p class="nt">Scegline una prima di scendere. La paghi con le azioni, ti pagano in reliquie.</p>${B.map(i=>row(dCo(i))).join('')}`}
   <details class="fzd"><summary>Fazioni</summary>${Object.keys(DFZ).map(k=>{const F=DFZ[k],l=dRpL(M,k),r=(M.rep||{})[k]||0;return `<div class="stt"><b>${F[0]}</b><div><strong>${F[1]}${l?' · grado '+l:''}</strong><i><u style="width:${l>2?100:(r-DRPT[l])/(DRPT[l+1]-DRPT[l])*100}%"></u></i><small>${l?F[4](l):F[2]}${l<3?` · grado ${l+1}: ${F[4](l+1)}`:''}</small></div></div>`}).join('')}<p class="nt">Forgia e Velato non si sopportano, Radici e Ombre nemmeno: le commissioni più grosse per una fanno perdere un punto con l'altra.</p></details></section>`}
function dunCoGo(id){const M=dunMeta();if(!dCo(id))return;M.ct={id,p:0};save();beep(880,.06,.1,'triangle');dunMenu(1)}
function dunCoNo(){const M=dunMeta();M.cl=M.ct&&M.ct.id;M.ct=null;M.cb=null;save();dunMenu(1)}

/* ---------- Passo ---------- */
function dunNemesi(D,dt){const M=D.meta;if(!M)return;if(D.nmr!==D.n){D.nmr=D.n;D.nmc=0;D.hitn=0;if(D.kind)dunNemRoom(D);if(D.kind=='fuga')D.nmc=2}
  if(D.nmc==2&&D.p.y<WT+70){D.nmc=1;dunEv(D,'fuga')}
  if(D.clear&&!D.nmc){D.nmc=1;if(DPEACE[D.kind])return;if(!D.hitn)dunEv(D,'puro');if(D.cmp)dunEv(D,'comp');if(D.ms&&D.ms.win)dunEv(D,{ladro:'ladro',duello:'duello',bracieri:'rito',cerchio:'rito'}[D.ms.k])}}
function dunNmKill(D,e){if(e.nem)dunNemKill(D,e);dunWsKill(D,e);if(e.k=='boss')dunEv(D,'boss');else if(e.el)dunEv(D,'elite')}

/* ---------- Numeri: solo su questo telefono ---------- */
const dNumS=M=>M.num||(M.num={g:0,sub:0,ri:0,st:0,m:{}});
function dunNumGo(M){const N=dNumS(M);N.g++;if(N.e&&Date.now()-N.e<90000)N.sub++;N.e=0}
function dunNumEnd(M,D,win){if(D.day)return;const N=dNumS(M);N.e=Date.now();N.st+=D.n;N.f=(N.f||0)+1;if(win)N.ri++;else{const k=D.boss?'boss':D.kby&&D.kby.k||'altro';N.m[k]=(N.m[k]||0)+1}}
function dunNumH(M){const N=dNumS(M),f=N.f||0;if(!f)return '';const k=Object.keys(N.m).sort((a,b)=>N.m[b]-N.m[a])[0],T=(M.tro||[]).slice(-5).reverse();return `<section class="pn"><div class="ph"><h3>Le tue partite</h3></div><div class="stg">${[['Finite',f],['Ripartito subito',Math.round(N.sub/f*100)+'%'],['Risalite',Math.round(N.ri/f*100)+'%'],['Stanza media',(N.st/f).toFixed(1)],['Commissioni',M.nct||0],['Ti uccide di più',k?(k=='boss'?'I boss':DUNO[k]?DUNO[k].split(' ')[1]:'Trappole'):'—']].map(a=>`<div><small>${a[0]}</small><b>${a[1]}</b></div>`).join('')}</div>${M.nem?`<div class="rsk"><b>☠️</b><span><strong>${M.nem.nm}</strong><small>La tua nemesi, livello ${M.nem.l}. Ti ha ucciso ${M.nem.w} ${M.nem.w==1?'volta':'volte'}.${M.nem.sac?` Ha ${M.nem.sac} 💠 tue.`:''}</small></span></div>`:''}${T.length?`<p class="nt">Nemesi abbattute: ${T.map(t=>`<b>${t.nm}</b> (arma: ${DWP[t.arm].t.toLowerCase()})`).join(', ')}.</p>`:''}</section>`}
