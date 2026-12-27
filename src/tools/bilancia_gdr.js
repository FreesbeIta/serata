/* Simula partite del GDR per controllare difficoltà, armi ed economia.
   Uso: node tools/bilancia_gdr.js   (la bravura è un modello, non una persona vera) */
const fs=require('fs'),vm=require('vm'),path=require('path');
const c={Math,console};vm.createContext(c);
vm.runInContext("const pick=a=>a[Math.floor(Math.random()*a.length)];function shuf(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}"+fs.readFileSync(path.join(__dirname,'../js/gdr-dati.js'),'utf8')+`
function fight(R,hp,en,sk){let e=en.max,sw=false,en0=0,tn=0,free=0,poison=0;const max=rStats(R).hp;
 const q2=rEq(R).w2;if(q2&&rStats(R,true).atk*rMul(q2.k,en)>rStats(R).atk*rMul(rEq(R).w.k,en))sw=true;
 const st=rStats(R,sw),k=st.w.k;if(k=='arco')free=1;
 while(tn<80){tn++;if(st.af.rigenera)hp=Math.min(max,hp+max*.03);
  if(hp<max*.35&&R.pot>0){R.pot--;hp=Math.min(max,hp+max*.45)}
  let stun=false,d;
  if(en0>=100){en0=0;const m={spada:2,martello:1.5,pugnali:1.1,arco:1.3,bastone:1.5}[k];d=rHit(st,en,m,k=='arco').d;if(k=='martello')stun=true;if(k=='pugnali')poison=3;if(k=='bastone')hp=Math.min(max,hp+max*.2)}
  else{const q=Math.max(.1,Math.min(1.22,sk+(Math.random()+Math.random()-1)*.45));d=rHit(st,en,q).d;en0+=30*q*(st.af.energia?1.3:1);if(k=='martello'&&q>1&&Math.random()<.35)stun=true}
  e-=d;if(poison){poison--;e-=st.atk*.4}if(st.af.vampiro)hp=Math.min(max,hp+d*.06);if(e<=0)return {hp,tn};
  if(stun||free-->0)continue;
  for(let i=0;i<en.h;i++){const x=Math.random(),pf=.28*sk/.8,gd=.75*sk/.8+.0;const m=x<pf?0:x<gd?.4:1;if(m==0&&k=='spada')e-=st.atk*.35;const dm=en.at*m*(.9+Math.random()*.2);hp-=dm;if(st.af.spine)e-=dm*.25}
  if(hp<=0)return {hp:0,tn};if(e<=0)return {hp,tn}}return {hp:0,tn}}
function score(i){return RT[i.k]?rAtk(i)*(1+.08*i.a.length):rHp(i)+rAtk(i)*3+i.a.length*.08*rHp(i)}
function town(R,main){while(R.pts>0){R.pts--;if(R.f<=R.v)R.f++;else R.v++}
 const best=k=>R.inv.filter(i=>i.k==k).sort((a,b)=>score(b)-score(a))[0];
 const eq=()=>{const w=best(main);R.eq.w=w.id;const o=R.inv.filter(i=>RT[i.k]&&i.k!=main).sort((a,b)=>score(b)-score(a))[0];R.eq.w2=o?o.id:null;R.eq.a=(best('armatura')||{}).id;const m=best('amuleto');R.eq.m=m?m.id:null};
 eq();R.inv.slice().forEach(i=>rSell(R,i.id));
 while(R.pot<3&&R.gold>rPotP(R)*2){R.gold-=rPotP(R);R.pot++}
 for(const s of R.mkt.stock.slice()){const cur=best(s.k);if((s.k==main||!RT[s.k])&&(!cur||score(s)>score(cur)*1.12))rBuy(R,s.id)}eq();
 for(let g=0;g<6;g++){const o=[rById(R,R.eq.w),rById(R,R.eq.a)].filter(i=>i&&i.p<PMAX).sort((a,b)=>rForgeP(a)-rForgeP(b))[0];if(!o||!rForge(R,o.id))break}}
function run(R,f,sk,main){let hp=rStats(R).hp,T=0,F=0;for(let r=1;r<=ROOMS;r++){let t;if(r==ROOMS)t='boss';else{const d=rDoors();t=hp<rStats(R).hp*.5&&d.includes('riposo')?'riposo':d.includes('tesoro')?'tesoro':d.includes('lotta')?'lotta':'elite'}
  if(t=='riposo'){hp=Math.min(rStats(R).hp,hp+rStats(R).hp*.4)}else if(t=='tesoro'){if(R.inv.length<INVMAX)R.inv.push(rDrop(R,f,.05));}
  else{const en=rEnemy(f,t),o=fight(R,hp,en,sk);T+=o.tn;F++;hp=o.hp;if(hp<=0){R.gold=Math.round(R.gold*.8);R.deaths++;return {ok:false,T,F}}
   R.gold+=en.gold;if(rXp(R,en.xp))hp=rStats(R).hp;R.mast[main]=(R.mast[main]||0)+1;if(R.inv.length<INVMAX&&(t!='lotta'||Math.random()<.35))R.inv.push(rDrop(R,f,t=='boss'?.12:t=='elite'?.05:0))}
  rDrift(R)}R.max=Math.max(R.max,f+1);rStock(R);return {ok:true,T,F}}
function game(main,sk,runs){const R=rHero0('x',main);let T=0,F=0;const log={};for(let i=0;i<runs;i++){town(R,main);const f=R.max,o=run(R,f,sk,main);T+=o.T;F+=o.F;log[f]=(log[f]||0)+1}return {max:R.max,lv:R.lv,d:R.deaths,tpf:T/F,gold:R.gold/rG(R.max),log}}
this.game=game;this.RK=RK;`,c);
for(const sk of [.6,.75,.9]){console.log('bravura',sk);for(const k of c.RK){const N=150,a=[];for(let i=0;i<N;i++)a.push(c.game(k,sk,40));const m=f=>(a.reduce((s,x)=>s+f(x),0)/N).toFixed(1);
 const first=m(x=>x.log[1]);console.log(' ',k.padEnd(9),'piano dopo 40 discese',m(x=>x.max),'| livello',m(x=>x.lv),'| morti',m(x=>x.d),'| turni/lotta',m(x=>x.tpf),'| oro residuo',m(x=>x.gold),'| tentativi piano 1',first)}}
