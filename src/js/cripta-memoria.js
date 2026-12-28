/* =====================================================================
   🗡️ SOTTERRANEI — il dungeon che ricorda
   M.mem.el  magie usate: chi usa sempre lo stesso elemento trova nemici abituati
   M.mem.k   specie uccise: quando sono troppe arriva il capobranco
   M.mem.b   guardiani battuti: al loro posto ne arriva un altro
   Più: anomalie dei piani, santuari, abilità del compagno, sfide con codice.
   ===================================================================== */
const dMem=M=>{const m=M.mem||(M.mem={});m.el=m.el||{};m.k=m.k||{};m.b=m.b||{};return m};
/* l'elemento a cui si sono abituati: più del 45% delle ultime magie */
function dMemEl(M){const E=(M&&M.mem||{}).el;if(!E)return null;let t=0,b=null;for(const k in E){t+=E[k];if(!b||E[k]>E[b])b=k}return t>=14&&E[b]/t>.45?b:null}
function dunMemCast(D,K){const M=D.meta;if(!M||D.day)return;dunEv(D,'cast');const E=dMem(M).el;for(const k in E)E[k]*=.955;for(const q of new Set(K.split('+')))E[q]=(E[q]||0)+1/new Set(K.split('+')).size}
function dunMemMul(D,K){if(D.day||!D.res)return 1;const S=[...new Set(K.split('+'))];return S.includes(D.res)?S.length>1?.85:.7:1.2}
const DCAP=35;
function dunMemKill(D,e){const M=D.meta;if(!M||D.day||!DCR[e.k])return;const k=dMem(M).k;if(e.cap){k[e.k]=0;D.capd=1;dunRqAdd(D,6+2*Math.floor((D.n-1)/5),e.x,e.y);dunSay(D,e.x,e.y-34,'Capobranco abbattuto!','#ffd24a');if(M.st)M.st.cap=(M.st.cap||0)+1}else k[e.k]=(k[e.k]||0)+1}
/* il guardiano del piano: finché non l'hai battuto è sempre lui, poi il posto se lo prende un altro */
function dunBossI(D,n){const z=(n/5-1)%DBS.length,M=D.meta;if(!M||D.day||n>25)return z;const b=dMem(M).b[z]||0;return b?(z+b)%DBS.length:z}

/* ---------- Anomalie dei piani ---------- */
const DAN={
 giganti:['🗿','Giganti','Nemici enormi: più vita e più danni, ma lenti'],
 luna:['🌙','Gravità bassa','Ogni tuo colpo può far volare i nemici, e restano su a lungo'],
 fusione:['🧬','Fusione','Due nemici uguali e vicini si fondono in un élite'],
 vetro:['💎','Vetro','Tutti fanno il 50% di danni in più, tu compreso'],
 eco:['💫','Echi','Chi muore lascia quattro proiettili'],
 frenesia:['🥁','Frenesia','Tu attacchi più in fretta, ma anche loro corrono'],
 oro:['🪙','Vena d\'oro','Ogni nemico lascia monete in più, ma gli élite sono tanti']};
const dAnP=x=>pick(Object.keys(DAN).filter(k=>k!=x));
const dAnOn=(D,k)=>D.an==k;
function dunAnSpawn(D,e){if(e.anx||e.k=='boss'&&D.an!='frenesia')return;e.anx=1;if(!D.an)return;
  if(D.an=='giganti'&&e.k!='totem'&&!e.cap){e.r*=1.32;e.hp=Math.round(e.hp*1.45);e.max=Math.round(e.max*1.45);e.dmg*=1.2;e.spd*=.82}
  else if(D.an=='frenesia')e.spd*=1.25;else if(D.an=='oro'&&!e.el&&e.k!='totem'&&!DMS[D.kind]&&Math.random()<.22){e.el=1;e.r*=1.2;e.hp=Math.round(e.hp*2);e.max=Math.round(e.max*2)}}
function dunAnDie(D,e){if(D.an=='eco'&&e.k!='boss'&&!e.fallen)for(let i=0;i<4;i++)dunEb(D,e,i*1.571+.785,105);if(D.an=='oro'){D.coins+=2;D.fx.push({k:'c',x:e.x,y:e.y,vx:dR(-90,90),vy:-150,t:1})}}
function dunAnStep(D,dt){for(const e of D.en)if(!e.anx)dunAnSpawn(D,e);if(D.an!='fusione'||D.clear||DMS[D.kind])return;if((D.fzt=(D.fzt==null?4:D.fzt)-dt)>0)return;D.fzt=3.2;const L=D.en.filter(e=>!e.dead&&!(e.sp>0)&&!e.el&&e.aw&&e.spd&&e.k!='boss'&&!e.cap&&!(e.az>0));for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(a.k!=b.k||Math.hypot(a.x-b.x,a.y-b.y)>110)continue;b.dead=1;D.fx.push({k:'z',x:b.x,y:b.y,x2:a.x,y2:a.y,t:.35,c:'#c77dff'},{k:'nv',x:a.x,y:a.y,r:52,t:.45,c:'#c77dff'});a.el=1;a.r*=1.25;a.max=Math.round((a.max+b.max)*1.1);a.hp=Math.min(a.max,Math.round((a.hp+b.hp)*1.1));a.stn=.7;dunSay(D,a.x,a.y-a.r-14,'Fusione!','#c77dff');dunSfx('zap');return}}
/* piano nuovo: dal secondo c'è sempre un'anomalia */
function dunAnPick(D){const f=Math.floor((D.n-1)/5);if(D.day&&!D.cod){D.an=null;return}if(D.anf===f&&D.an!==undefined)return;D.anf=f;D.an=D.nan||(f>0||((D.meta||{}).best||0)>=8?dAnP(D.an):null);D.nan=null}

/* ---------- Santuari: preghi o saccheggi ---------- */
const DMLD={
 sete:['🏜️','Sete','Per 4 stanze niente fiaschette'],
 piombo:['⛓️','Piombo','Per 4 stanze lo scatto si ricarica più piano'],
 occhi:['👁️','Occhi','Per 4 stanze i nemici ti vedono tutti subito e corrono di più']};
const dMld=(D,k)=>D.mld&&D.mld.k==k&&D.n<=D.mld.n;
function dunSanUI(D){const el=$('#dp'),k=D.san.c,m=DMLD[k],r=Math.round((5+2*Math.floor((D.n-1)/5))*dRqM(D));D.pause=true;D.joy=null;D.jx=D.jy=0;D.hd=0;
  el.innerHTML=`<div class="fer"><span style="font-size:52px">🕯️</span></div><h2>Un santuario</h2><p class="muted">Le candele sono accese da poco</p><button class="btn" onclick="dunSanGo(0)">🙏 Prega<small>Recuperi il 35% della vita${dCor(D)?' e perdi 20% di corruzione':''}</small></button><button class="btn sec mal" onclick="dunSanGo(1)">${m[0]} Saccheggia<small>+${r} 💠 e +15% corruzione. Maledizione ${m[1]}: ${m[2][0].toLowerCase()+m[2].slice(1)}</small></button><button class="btn sec" onclick="dunSanGo(2)">Lascia stare</button>`;el._t=Date.now();el.hidden=false}
function dunSanGo(i,f){const D=DN;if(!D||!D.san||!f&&Date.now()-($('#dp')._t||0)<450)return;const it=D.san,P=D.p;D.san=null;$('#dp').hidden=true;D.pause=false;it.off=1;if(i==0){dunCorAdd(D,-20);P.hp=Math.min(P.max,P.hp+P.max*.35*(P.hl||1)*dCorHl(D));D.fx.push({k:'nv',x:P.x,y:P.y,r:70,t:.5,c:'#4ff0a8'});dunSfx('lv')}else if(i==1){dunRqAdd(D,5+2*Math.floor((D.n-1)/5),it.x,it.y);D.mld={k:it.c,n:D.n+4};dunEv(D,'san');dunCorAdd(D,15);if(D.meta.run)D.meta.run.mld=D.mld;D.shake=.5;dunSfx('boom');dunSay(D,P.x,P.y-60,DMLD[it.c][0]+' Maledizione: '+DMLD[it.c][1],'#ff8fa6')}}
function dunSanDraw(x,it,T){x.fillStyle='rgba(0,0,0,.35)';dEl(x,it.x,it.y+13,24,8);dunRR(x,it.x-19,it.y-2,38,15,3);dFS(x,'#5a5478',1.6);dunRR(x,it.x-14,it.y-12,28,11,3);dFS(x,'#7a7399',1.6);x.fillStyle='#ffd24a';dCi(x,it.x,it.y-18,5);x.strokeStyle='#ffd24a';x.lineWidth=2;x.beginPath();x.arc(it.x,it.y-18,8.5,0,7);x.stroke();for(const u of [-16,16]){x.fillStyle='#f0e6d0';x.fillRect(it.x+u-2,it.y-11,4,9);if(!it.off){x.fillStyle='#ffb02e';dEl(x,it.x+u,it.y-14,2.2,4+Math.sin(T*15+u))}}if(!it.off)dLit(x,'#ffc46a',it.x,it.y-12,62,.45)}

/* ---------- Abilità del compagno ---------- */
const DCAB={m:['🦷','Furia'],r:['🎯','Raffica'],p:['☣️','Nube'],c:['💥','Carica'],s:['🧊','Gelata']},DCAT=13;
function dunCmpAb(D){const c=D.cmp,P=D.p;if(!c||c.ab>0||D.pause||D.dead)return false;const M=D.meta,q=M.cr[c.k]||{l:1},ty=DCR[c.k][1],dm=dunAD(P,(1.5+.16*q.l)*(q.ev?1.4:1)*(1+.25*(dBoL(M,'serraglio')-1))*(1+.2*dRpL(M,'radici')));let L=dunNear(D,P.x,P.y,290).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y));if(!L.length)return false;const t=L[0];c.ab=DCAT;c.at=.25;dunSfx('ult');dunSay(D,c.x,c.y-34,DCAB[ty][1]+'!','#8ff0ff');
  if(ty=='r')for(let i=0;i<10;i++){const a=i*.6283;D.sh.push({x:c.x,y:c.y,vx:Math.cos(a)*250,vy:Math.sin(a)*250,r:6,dmg:dm*.7,pierce:1,bnc:0,life:1.8,hit:[],boom:0,home:1,a,w:'spina'})}
  else if(ty=='p'){dunZone(D,t.x,t.y,92,5,1.6,'veleno');for(const e of dunNear(D,t.x,t.y,95)){e.poi=5;e.pt=5;dunHit(D,e,dm*.6,0)}}
  else if(ty=='s'){D.fx.push({k:'nv',x:P.x,y:P.y,r:190,t:.5,c:'#8fdcff'});for(const e of dunNear(D,P.x,P.y,190)){if(e.k!='boss')e.frz=Math.max(e.frz||0,1.9);dunHit(D,e,dm*.8,0)}}
  else if(ty=='c'){const a=Math.atan2(t.y-c.y,t.x-c.x);D.fx.push({k:'bm',x:c.x,y:c.y,cx:Math.cos(a),cy:Math.sin(a),t:.25,c:'#ffd9a0'});D.shake=.45;for(const e of dunNear(D,c.x,c.y,330)){const u=(e.x-c.x)*Math.cos(a)+(e.y-c.y)*Math.sin(a),v=Math.abs((e.x-c.x)*Math.sin(a)-(e.y-c.y)*Math.cos(a));if(u>-20&&v<34+e.r){dunHit(D,e,dm*1.3,a,0,320);if(!e.dead){dunLaunch(D,e,190);if(e.k!='boss')e.stn=Math.max(e.stn,1)}}}c.x=t.x;c.y=t.y}
  else L.slice(0,6).forEach((e,i)=>D.sq.push({t:.09*i,f:()=>{if(e.dead)return;c.x=e.x+12;c.y=e.y+6;c.at=.25;D.fx.push({k:'rg',x:e.x,y:e.y,r:26,t:.2,c:'#8ff0ff'});dunHit(D,e,dm*1.1,0,0,60)}}));return true}

/* ---------- Passo del dungeon ---------- */
function dunMemo(D,dt){const M=D.meta,P=D.p;if(!M)return;if(D.mmr!==D.n){D.mmr=D.n;D.fzt=null;dunAnPick(D);if(M.run){M.run.an=D.an;M.run.anf=D.anf}
    const r=D.day?null:dMemEl(M);if(r&&r!==D.res&&!D.boss)D.sq.push({t:1.2,f:()=>{D.ban={t:3,txt:DEL[r].e+' Si sono abituati: '+DEL[r].t}}});D.res=r;
    if(D.an&&(D.n%5==1||!D.anb)){D.anb=1;D.sq.push({t:.3,f:()=>{D.ban={t:3.2,txt:DAN[D.an][0]+' '+DAN[D.an][1]}}})}
    if((D.ui||D.tst)&&!D.capd&&!(D.nms&&D.en.some(e=>e.nem))&&!D.boss&&!D.day&&D.n>=3&&/lotta|elite|orda|ladro/.test(D.kind)){const k=dMem(M).k,b=Object.keys(k).filter(q=>k[q]>=DCAP&&DEN[q]&&DEN[q].from<=D.n+4).sort((a,c)=>k[c]-k[a])[0];if(b&&Math.random()<.6){const q=dunSpot(D,(x,y)=>-Math.abs(Math.hypot(x-P.x,y-P.y)-250)),e=dunMk(D,b,q.x,q.y,1);e.af=null;e.ap=0;e.cap=1;e.aw=1;e.anx=1;e.r*=1.3;e.hp=e.max=Math.round(e.max*2.3);e.dmg*=1.2;e.spd*=1.12;D.en.push(e);D.sq.push({t:.8,f:()=>{D.ban={t:3.2,txt:'🩸 Il capobranco dei '+dCrPl(b)+' ti cerca'}}})}}
    if(dMld(D,'occhi'))for(const e of D.en){e.aw=1;if(e.spd)e.spd*=1.18}}
  if(D.mld&&D.n>D.mld.n){D.mld=null;if(M.run)M.run.mld=null;dunSay(D,P.x,P.y-40,'Maledizione finita','#8fe0ff')}
  if(dMld(D,'piombo')&&P.dcd>0)P.dcd+=dt*.4;dunAnStep(D,dt);if(D.cmp&&D.cmp.ab>0)D.cmp.ab-=dt;
  if(D.clear&&D.snn!==D.n){D.snn=D.n;if(D.boss){if(!D.day&&D.n<=25&&dMem(M).bl!==D.t){const z=(D.n/5-1)%DBS.length;dMem(M).b[z]=(dMem(M).b[z]||0)+1}}else if((D.ui||D.tst)&&!DPEACE[D.kind]&&D.kind!='fuga'&&!D.day&&D.n>=2&&D.n-(D.sfn||-9)>2&&!D.it.some(i=>i.k=='gab'||i.k=='fer')&&Math.random()<.32){D.sfn=D.n;const q=dunSpot(D,(x,y)=>-Math.abs(Math.hypot(x-P.x,y-P.y)-130)-(D.it.some(i=>Math.hypot(i.x-x,i.y-y)<70)?400:0));D.it.push({k:'san',x:q.x,y:q.y,c:pick(Object.keys(DMLD))})}}}
const dCrPl=k=>({ratto:'topi',pipi:'pipistrelli',schel:'scheletri',fungo:'funghi',cing:'cinghiali',slime:'slime',ragno:'ragni',zombi:'zombi',mago:'maghi',occhio:'occhi',yeti:'yeti',golem:'golem',pianta:'piante'})[k]||k;
function dunCapDraw(x,D){for(const e of D.en)if((e.cap||e.nome)&&!e.dead){const nm=e.nome||'Capobranco';const y=e.y-e.r-34;x.font='800 13px Fredoka,system-ui';x.textAlign='center';x.lineWidth=3.5;x.strokeStyle='rgba(0,0,0,.8)';x.strokeText(nm,e.x,y);x.fillStyle=e.nome?'#ff5a6e':'#ff8a6a';x.fillText(nm,e.x,y)}}

/* ---------- Biblioteca: cosa ricorda ---------- */
function dunMemH(M){const m=dMem(M),r=dMemEl(M),K=Object.keys(m.k).filter(k=>DCR[k]&&m.k[k]>0).sort((a,b)=>m.k[b]-m.k[a]).slice(0,3),B=Object.keys(m.b);return `<section class="pn"><div class="ph"><h3>Il sotterraneo ricorda</h3></div><p class="nt">${r?`${DEL[r].e} Usi spesso ${DEL[r].t.toLowerCase()}: i nemici si sono abituati e quelle magie fanno il 30% in meno. Le altre fanno il 20% in più.`:'Se lanci sempre magie dello stesso elemento, i nemici ci si abituano.'}</p>${K.map(k=>`<div class="stt mmk"><b>${dunImg(dunCrIco(k),'')}</b><div><strong>${dCrPl(k)[0].toUpperCase()+dCrPl(k).slice(1)}: ${Math.floor(m.k[k])} uccisi</strong><i><u style="width:${Math.min(100,m.k[k]/DCAP*100)}%"></u></i><small>${m.k[k]>=DCAP?'Il capobranco ti sta cercando':'A '+DCAP+' arriva il capobranco'}</small></div></div>`).join('')}${B.length?`<p class="nt">Hai battuto ${B.reduce((s,k)=>s+m.b[k],0)} guardiani: al loro posto ne arrivano altri.</p>`:''}</section>`}
/* ---------- Sfida con codice: stessa parola, stessa partita ---------- */
const dCodN=s=>String(s||'').trim().toLowerCase().replace(/[^a-z0-9àèéìòù]/g,'').slice(0,16);
function dunCodQ(c){const q=dunDaily('codice-'+c),K=Object.keys(DAN);let h=5;for(const x of c)h=(h*33+x.charCodeAt(0))>>>0;q.an=K[h%K.length];return q}
function dunCodUI(c){const M=dunMeta(),k=dCodN(c||''),q=k?dunCodQ(k):null,b=k?((M.cod||{})[k]||0):0;closeSheets();sheet(`<h2>🔑 Sfida con codice</h2><p class="muted">Scrivi una parola qualsiasi. Chi usa la stessa parola gioca con la stessa arma, gli stessi giuramenti e la stessa anomalia.</p><input id="cdi" class="cdi" maxlength="16" autocomplete="off" autocapitalize="off" placeholder="Esempio: fossabianca" value="${k}" onchange="dunCodUI(this.value)">${q?`<div class="dyl"><p><b>${DWP[q.w].e}</b><span><strong>${DWP[q.w].t}</strong><small>Arma prestata</small></span></p>${q.gi.map(g=>`<p><b>${DGI[g][0]}</b><span><strong>${DGI[g][1]}</strong><small>${DGI[g][2]}</small></span></p>`).join('')}<p><b>${DAN[q.an][0]}</b><span><strong>${DAN[q.an][1]}</strong><small>${DAN[q.an][2]}</small></span></p></div>${b?`<p class="muted center">Il tuo record con questa parola: stanza ${b}</p>`:''}<button class="btn" onclick="dunCodGo('${k}')">Gioca</button><button class="btn sec" onclick="dunCodSh('${k}')">Manda la sfida</button>`:'<button class="btn" onclick="dunCodUI(document.getElementById(\'cdi\').value||pick([\'candela\',\'nora\',\'fossa\',\'becchino\',\'malocchio\'])+Math.floor(Math.random()*90+10))">Continua</button>'}<button class="btn sec" onclick="closeSheets()">Chiudi</button>`)}
function dunCodGo(k){const M=dunMeta(),q=dunCodQ(k);M.run={day:'codice-'+k,cod:k,an:q.an,anf:0,gi:q.gi,n:1,hp:null,w:q.w,lv:1,xp:0,pk:q.pk.slice()};closeSheets();dunPlay(1)}
function dunCodSh(k){const M=dunMeta(),b=(M.cod||{})[k]||0,t=`Sfida nei Sotterranei! Parola: ${k}.${b?` Io sono arrivato alla stanza ${b}, prova a battermi.`:' Vediamo chi arriva più in basso.'}`;if(navigator.share)navigator.share({text:t}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(t).then(()=>toast('Sfida copiata')).catch(()=>toast('Parola: '+k));else toast('Parola: '+k)}
function dunCodHit(D,n){if(!D.cod)return;const M=dunMeta();M.cod=M.cod||{};if(n>(M.cod[D.cod]||0))M.cod[D.cod]=n}
