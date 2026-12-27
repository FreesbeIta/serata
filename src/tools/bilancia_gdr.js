/* Simula partite del GDR per controllare difficoltà, armi ed economia.
   Uso: node tools/bilancia_gdr.js   (la bravura è un modello, non una persona vera) */
const fs=require('fs'),vm=require('vm'),path=require('path');
const c={Math,console};vm.createContext(c);
vm.runInContext("const pick=a=>a[Math.floor(Math.random()*a.length)];function shuf(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}"+fs.readFileSync(path.join(__dirname,'../js/gdr-dati.js'),'utf8')+`
function fight(R,hp,en,sk){let e=en.max,sw=false,tn=0,free=0,poison=0,pv=0,rage=false;const max=rStats(R).hp;
 const q2=rEq(R).w2;if(q2&&rStats(R,true).atk*rMul(q2.k,en)>rStats(R).atk*rMul(rEq(R).w.k,en))sw=true;
 const st=rStats(R,sw),k=st.w.k;let cmb=0,ps=0,nb=0,vuln=false,first=R.cls=='ladro';const Y=RSY[sk>.8?'rischio':sk<.65?'preciso':'normale'][2],sq=Math.min(1,sk*(.55+.45*Y.w)+(Y.w>1?.03:0));const mod=()=>{const v=vuln;vuln=false;return (1+cmb*st.cmb)*(v?1.5:1)*(1+st.bers*(1-hp/st.hp))};const post=n=>{ps+=n;if(ps>=rPsMax(en,nb)){ps=0;nb++;vuln=true;return true}return false};let en0=st.e0;if(k=='arco')free=1;hp=Math.min(hp,st.hp);
 while(tn<90){tn++;hp=Math.min(max,hp+max*st.reg);if(pv){pv--;hp=Math.max(1,hp-max*.04)}const I=rIntent(en,tn);let stun=false,d,def=1;
  if(hp<max*.35&&R.pot>0){R.pot--;pv=0;hp=Math.min(max,hp+max*st.pot)}
  const brk=I=='forte'||I=='cura';
  if(en0>=100&&(I!='att'||Math.random()<.5)){en0=0;const m=(k=='ascia'?(e<en.max/2?2.4:1.6):{spada:2,martello:1.5,pugnali:1.1,arco:1.3,bastone:1.5,liuto:1.3,guanti:1.7,catena:1.4}[k])*st.spec;d=rHit(st,en,m,k=='arco'||first).d*mod();first=false;cmb=Math.min(CMAX,cmb+1);if(post(30*st.ps))stun=true;if(brk||k=='martello'||k=='liuto'||k=='catena')stun=true;if(k=='guanti')cmb=CMAX;if(k=='pugnali')poison=3;if(k=='bastone')hp=Math.min(max,hp+max*.2);if(k=='liuto')hp=Math.min(max,hp+max*.08)}
  else if(st.tech&&en0>=st.tcost&&(I=='scudo'||vuln)){const T=RTC[k];en0-=st.tcost;d=rHit(st,en,T.m*st.spec,first).d*mod();first=false;if(T.def)def=T.def;if(T.poi)poison=Math.max(poison,T.poi);if(T.heal)hp=Math.min(max,hp+max*T.heal);cmb=Math.min(CMAX,cmb+(T.cmb||1));if(post(T.ps*st.ps))stun=true}
  else if(I=='scudo'&&sk>.7){d=0;def=st.def;en0+=18*st.en}
  else{const q=Math.max(.1,Math.min(1.22,sq+(Math.random()+Math.random()-1)*.45));if(q>=.7)cmb=Math.min(CMAX,cmb+1);else if(q<.4)cmb=0;d=rHit(st,en,q*Y.m,first).d*mod()*(I=='scudo'?.5:1);first=false;en0+=30*q*st.en*Y.e;if(post(rPsHit(st,q)*Y.ps))stun=true;if(q>=1.05&&brk)stun=true;if(k=='martello'&&q>1.1&&Math.random()<.35)stun=true}
  e-=d;if(poison){poison--;e-=st.atk*.4*st.poi}hp=Math.min(max,hp+Math.min(d*st.vamp,max*.12));
  if(R.pet){const w=rPPow(R,st);if(R.pet=='gatto')e-=st.atk*.12*w;if(R.pet=='drago')e-=st.atk*.22*w;if(R.pet=='gufo')hp=Math.min(max,hp+max*.025*w);if(R.pet=='rana'&&Math.random()<.1*w)stun=true}
  if(e<=0)return {hp,tn};if(en.kind=='boss'&&!rage&&e<en.max/2){rage=true;en.at*=1.12}
  if(stun||free-->0)continue;if(I=='cura'){e=Math.min(en.max,e+en.max*.09);continue}
  for(let i=0;i<(I=='forte'?1:en.h);i++){const x=Math.random(),pf=.28*sk/.8,gd=.75*sk/.8;let m=x<pf?0:x<gd?.4:1;if(R.pet=='cane'&&Math.random()<.12*rPPow(R,st))m=0;if(m==1&&def==1)cmb=Math.floor(cmb/2);const bk=m<1&&post((m?5:20)*st.ps);if(m==0&&k=='spada')e-=st.atk*.35;if(m==1&&I=='veleno')pv=3;const dm=en.at*m*def*st.red*(I=='forte'?1.7*Math.max(1,en.h*.9):I=='scudo'?.6:1);hp-=dm;if(st.af.spine)e-=dm*.25;if(bk)break}
  if(hp<=0)return {hp:0,tn};if(e<=0)return {hp,tn}}return {hp:0,tn}}
function score(i){return RT[i.k]?rAtk(i)*(1+.08*i.a.length):rHp(i)+rAtk(i)*3+i.a.length*.08*rHp(i)}
function town(R,main){R.qs.forEach((q,i)=>rClaim(R,i));rTroCheck(R);rPetCheck(R);if(R.lv>=10&&!R.cls)R.cls=CLS||pick(Object.keys(RCL));const pk=Object.keys(R.pets);if(pk.length)R.pet=R.pets.drago!=null?'drago':'gatto';while(R.tp>0){const k=['guerriero','colosso','cacciatore','maestro','alchimista'].find(x=>(R.tal[x]||0)<5);if(!k)break;R.tp--;R.tal[k]=(R.tal[k]||0)+1}while(R.pts>0){R.pts--;const m=RSC[main],i=(R.f+R.d+R.g+R.v+R.s)%5;if(i<3)R[m]++;else if(i==3)R.v++;else R.s++}
 const best=k=>R.inv.filter(i=>i.k==k).sort((a,b)=>score(b)-score(a))[0];
 const eq=()=>{const w=best(main);R.eq.w=w.id;const o=R.inv.filter(i=>RT[i.k]&&i.k!=main).sort((a,b)=>score(b)-score(a))[0];R.eq.w2=o?o.id:null;for(const g of RGK){const b=best(g);R.eq[RSL[g]]=b?b.id:null}};
 for(const k of ['armi','cucina','altare'])if(R.gold>rTavP(R,k)*2.5)rTav(R,k);eq();R.inv.slice().forEach(i=>R.ess<20&&i.r>0?rScrap(R,i.id):rSell(R,i.id));{const w=rById(R,R.eq.w),a=rById(R,R.eq.a);if(w.l<R.max-2)rEnch(R,w.id,'l');if(a&&a.l<R.max-2)rEnch(R,a.id,'l')}
 while(R.pot<3&&R.gold>rPotP(R)*2){R.gold-=rPotP(R);R.pot++}
 for(const s of R.mkt.stock.slice()){const cur=best(s.k);if((s.k==main||!RT[s.k])&&(!cur||score(s)>score(cur)*1.12))rBuy(R,s.id)}eq();
 for(let g=0;g<6;g++){const o=[rById(R,R.eq.w),rById(R,R.eq.a)].filter(i=>i&&i.p<PMAX).sort((a,b)=>rForgeP(a)-rForgeP(b))[0];if(!o||!rForge(R,o.id))break}}
function run(R,f,sk,main){const sip=()=>{const k=pick(rDrinks());R.run.b[k]=(R.run.b[k]||0)+1};R.run={f,b:{}};sip();let hp=rStats(R).hp,T=0,F=0;for(let r=1;r<=ROOMS;r++){let t;if(r==ROOMS)t='boss';else{const d=rDoors();t=hp<rStats(R).hp*.5&&d.includes('riposo')?'riposo':d.includes('tesoro')?'tesoro':d.includes('lotta')?'lotta':'elite'}
  if(t=='riposo'){hp=Math.min(rStats(R).hp,hp+rStats(R).hp*.4)}else if(t=='tesoro'){if(R.inv.length<rInvMax(R))R.inv.push(rDrop(R,f,.05));}
  else{const en=rEnemy(f,t),o=fight(R,hp,en,sk);T+=o.tn;F++;hp=o.hp;if(hp<=0){R.gold=Math.round(R.gold*.8);R.deaths++;R.run=null;return {ok:false,T,F}}
   R.gold+=en.gold*rStats(R).gold;['kill','parry','crit'].forEach(x=>rCount(R,x));rCount(R,'arma',main);if(t=='elite'){rCount(R,'elite');sip()}if(t=='boss')rCount(R,'boss');if(Math.random()<.5)rCount(R,'spec');if(R.pet)R.pets[R.pet]++;R.kills++;if(rXp(R,en.xp))hp=rStats(R).hp;R.mast[main]=(R.mast[main]||0)+1;if(R.inv.length<rInvMax(R)&&(t!='lotta'||Math.random()<.35))R.inv.push(t=='boss'?rBossDrop(R,f):rDrop(R,f,t=='elite'?.05:0))}
  rDrift(R)}R.run=null;if(f>=R.max){const m=rMile(R,f);if(m&&R.inv.length<rInvMax(R))R.inv.push(m)}R.max=Math.max(R.max,f+1);rStock(R);return {ok:true,T,F}}
let CLS=null;const RB=[];function game(main,sk,runs){const R=rHero0('x',main);let T=0,F=0;const log={};for(let i=0;i<runs;i++){town(R,main);const f=R.max,rk=rRisk(R,f),o=run(R,f,sk,main);if(sk==.75){const b=Math.min(20,Math.floor(rk*10));RB[b]=RB[b]||[0,0];RB[b][0]++;RB[b][1]+=o.ok}T+=o.T;F+=o.F;log[f]=(log[f]||0)+1}return {max:R.max,lv:R.lv,d:R.deaths,tpf:T/F,gold:R.gold/rG(R.max),log}}
this.game=game;this.RB=RB;this.setC=x=>CLS=x;this.CK=Object.keys(RCL);this.RK=RK;`,c);
for(const sk of [.6,.75,.9]){console.log('bravura',sk);for(const k of c.RK){const N=30,a=[];for(let i=0;i<N;i++)a.push(c.game(k,sk,40));const m=f=>(a.reduce((s,x)=>s+f(x),0)/N).toFixed(1);
 const first=m(x=>x.log[1]);console.log(' ',k.padEnd(9),'piano dopo 40 discese',m(x=>x.max),'| livello',m(x=>x.lv),'| morti',m(x=>x.d),'| turni/lotta',m(x=>x.tpf),'| oro residuo',m(x=>x.gold),'| tentativi piano 1',first)}}

console.log('riuscita per indice di rischio (bravura .75):',c.RB.map((x,i)=>x?(i/10).toFixed(1)+':'+Math.round(x[1]/x[0]*100)+'%('+x[0]+')':'').filter(Boolean).join(' '));
for(const k of c.CK){c.setC(k);let s=0,n=0;for(const w of c.RK)for(let i=0;i<30;i++){s+=c.game(w,.75,40).max;n++}console.log('vocazione',k.padEnd(10),(s/n).toFixed(1))}
