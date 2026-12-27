/* Test automatici dei flussi di gioco (browser simulato jsdom).
   Uso: npm i jsdom && python3 tools/build.py && node tools/test_flussi.js */
const {JSDOM}=require('jsdom');const fs=require('fs');const path=require('path');
const file=process.argv[2]||path.join(__dirname,'../dist/party18.html');
const dom=new JSDOM(fs.readFileSync(file,'utf8'),{runScripts:'dangerously',pretendToBeVisual:true,url:'https://test.local/',beforeParse(w){w.scrollTo=()=>{}}});
const w=dom.window,E=s=>w.eval(s),$=s=>w.document.querySelector(s);
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
let ok=0,ko=0;const check=(n,c)=>{c?ok++:ko++;console.log((c?'✓ ':'✗ ')+n)};
const txt=()=>w.document.getElementById('app').textContent.replace(/\s+/g,' ');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const pd=el=>el.dispatchEvent(new w.Event('pointerdown',{bubbles:true,cancelable:true}));
(async()=>{
 check('Ingresso 18+',txt().includes('Ho 18 anni'));$('.foot .btn').click();
 check('Menu: 7 giochi di gruppo, Serata, 10 da solo',w.document.querySelectorAll('.menu .game').length==7&&!!$('.game.serata')&&w.document.querySelectorAll('.sgame').length==10);
 for(const n of ['Fabio','Marco','Giulia','Sara','Luca','Anna','Pietro']){$('#pn').value=n;$('form.add').dispatchEvent(new w.Event('submit',{cancelable:true}))}
 check('7 giocatori',E('S.players.length')==7);
 // Carte nuove e livelli
 E("G={names:S.players.slice()};setSpice(1)");const soft=E('VER[1]');let s1=true;for(let i=0;i<30;i++)if(!soft.includes(E("drawC('ver')")))s1=false;check('Soft: solo verità soft',s1);
 E("setSpice(2)");check('Carte: almeno 18 per livello',['OBB','VER','PROB','MAI'].every(k=>[1,2,3].every(l=>E(k+'['+l+'].length')>=18)));
 // Impostore
 E("openG('imp');startG('imp')");const n=E('G.names.length');
 for(let i=0;i<n;i++){$('.foot .btn').click();const hb=$('#hb');hb.dispatchEvent(new w.Event('pointerdown'));hb.dispatchEvent(new w.Event('pointerup'));$('#nx').click()}
 check('Impostore: parole viste',txt().includes('Tutti pronti'));$('.foot .btn').click();E('impVote()');E('[...G.imps]').forEach(i=>E('vsel('+i+')'));$('#vok').click();$('.foot .btn').click();check('Impostore: vince il gruppo',txt().includes('Vince il gruppo'));
 // Obbligo o Verità
 E("openG('odv');startG('odv')");let jolly=false,named=false;for(let i=0;i<60;i++){E(`odvCard('${i%2?'o':'v'}')`);if($('.jolly'))jolly=true;if($('.tcard .nm'))named=true;E('odvNext()')}
 check('ODV: jolly e nomi nelle carte',jolly&&named);
 // Mazzi
 E("openG('prob');startG('prob')");let duel=false;for(let i=0;i<40;i++){if($('.duel'))duel=true;E('deckNext()')}check('Più probabile: duelli',duel);
 E("openG('mai');startG('mai')");E('dsel(0)');E('deckNext()');check('Non ho mai: sorso segnato',E('S.drinks.Fabio')>=1);
 // Patata e Ruota
 E("openG('pat');startG('pat')");E('patRun()');E('G.last=0;patPass()');E('patBoom()');check('Patata: esplosione',txt().includes('BOOM'));
 E("openG('ruota');startG('ruota')");$('#sp').click();await wait(4500);check('Ruota: vittima',txt().includes('La vittima è'));
 // Lupus
 E("openG('lupus')");check('Lupus: impostazioni e composizione',txt().includes('Con 7 giocatori')&&txt().includes('Imprevisti'));
 E("startG('lupus')");check('Lupus: 2 lupi e un Matto con 7',E("L.roles.filter(r=>r=='lupo').length")==2&&E("L.roles.includes('matto')"));
 E('lupNightIntro()');check('Lupus: notte',txt().includes('Notte 1'));
 // Il Morso: la vittima diventa lupo e lo scopre la notte dopo
 const v=E("L.roles.findIndex(r=>r!='lupo'&&r!='guardia')");E(`L.mods.morso=true;L.prot=null;L.wv={${v}:[0]};lupDawn()`);
 check('Lupus: Il Morso trasforma senza uccidere',E(`L.roles[${v}]`)=='lupo'&&E(`L.alive[${v}]`)&&txt().includes('non è morto nessuno'));
 E(`lupAct(${v})`);check('Lupus: il morso lo scopre la notte dopo',txt().includes('Sei stato morso'));
 E(`L.alive=L.alive.map((a,i)=>L.roles[i]=='lupo'?false:a);lupDawn()`);check('Lupus: fine partita',txt().includes('Tutti i ruoli'));
 // Strega, Medium e diario
 E("S.players=['A','B','C','D','E','F','G','H','I','J'];S.luExtra=true;S.luImp=false;startG('lupus')");check('Lupus: Strega e Medium con 10',E("L.roles.includes('strega')&&L.roles.includes('medium')"));
 E("lupNightIntro()");const st=E("L.roles.indexOf('strega')"),tg=E(`L.roles.findIndex((r,k)=>r=='cittadino')`);E(`lupAct(${st});L.wait=0;lupMode('veleno');lupSel(${tg});lupConfirm();L.wv={};lupDawn()`);
 check('Strega: il veleno uccide e si consuma',!E(`L.alive[${tg}]`)&&!E('L.potions.veleno')&&E('L.potions.vita'));
 E(`L.night++;lupNightIntro();lupAct(L.roles.indexOf('medium'))`);check('Medium: vede il ruolo dei morti',txt().includes('Gli spiriti')&&txt().includes('Cittadino'));
 check('Anti-sgamo: conferma bloccata per qualche secondo',(E(`lupSel(L.order.find(x=>x!==L.actor))`),$('#lok').disabled&&txt().includes('prenditi il tuo tempo')));
 E('L.wait=0;lupSel(L.sel);lupConfirm();lupVote()');const vv=E('lAlive()[0]');E(`lupSel(${vv})`);$('#lok').click();check('Ultima difesa prima del rogo',txt().includes('Ultima difesa'));
 E('lupGrace()');check('Grazia: nessuno muore',E(`L.alive[${vv}]`)&&txt().includes('Grazia'));
 E(`L.alive=L.alive.map((a,i)=>L.roles[i]=='lupo'?false:a);lupEnd('villaggio')`);check('Albo d\'oro aggiornato',E("Object.keys(S.luWin).length")>0);check('Diario finale',txt().includes('Cosa è successo davvero')&&txt().includes('avvelena'));
 // Giochi da solo e Notte brava
 E("soloStart('occhio')");pd($('#og button[data-o="1"]'));check('Occhio di falco: livello',E('G.L')==2);
 E("soloStart('notte')");$('.nchoices button:last-child').click();await wait(400);check('Notte brava: avanza l\'orario',E('N.t')==20);
 E("serIntro();serStart(true)");await wait(2600);check('Serata: gioco estratto',!$('#sgo').disabled);
 // Cubetto: livelli generati, risolvibili, salvataggio
 let okGen=true;for(let n=1;n<=80;n++){const L=E(`cubLevel(${n})`);if(!L||!E(`cubSolve(cubLevel(${n}),cubLevel(${n}).start,0)`))okGen=false}check('Cubetto: 80 livelli generati e risolvibili',okGen);
 check('Cubetto: stesso livello = stessa mappa',E("JSON.stringify(cubLevel(25).g)")===E("(delete CUB_CACHE[25],JSON.stringify(cubLevel(25).g))"));
 E("S.cub=null;soloIntro('cubetto')");check('Cubetto: mappa dei livelli',txt().includes('Mondo 1')&&txt().includes('Inizia'));
 E("cubPlay(1)");for(let i=0;i<20;i++){if(!E('CB')||E('cubWon(CB.Lv,CB.pos,CB.mask)')||txt().includes('Perfetto'))break;const f=E('(cubSolve(CB.Lv,CB.pos,CB.mask)||{}).first');if(!f)break;E(`cubMove('${f}')`);await wait(900)}
 await wait(900);check('Cubetto: livello 1 vinto con 3 stelle e salvato',txt().includes('Perfetto')&&E('S.cub.max')==2&&E('S.cub.stars[1]')==3&&JSON.parse(w.localStorage.getItem('p18_S')).cub.max==2);
 E("cubPlay(2)");const p0=E('JSON.stringify(CB.pos)');const f2=E('cubSolve(CB.Lv,CB.pos,0).first');E(`cubMove('${f2}')`);await wait(900);E('cubUndo()');check('Cubetto: annulla',E('JSON.stringify(CB.pos)')===p0&&E('CB.moves')==0);
 const h0=E('S.cub.hints');E('cubHint()');check('Cubetto: aiuto',E('S.cub.hints')==h0-1&&!!$('.ct.hintc'));
 // GDR: economia, equipaggiamento, combattimento, salvataggio
 E("S.rpg=null;soloIntro('gdr')");check('GDR: creazione eroe',txt().includes('Prima arma'));E("rgNew('arco');rgCreate()");check('GDR: paese',txt().includes('Prossimo obiettivo')&&E("rEq(S.rpg).w.k")=='arco');
 E("S.rpg.gold=1e6");let gain=false;for(let i=0;i<300;i++){const r=E("(()=>{const R=S.rpg;for(const k in R.mkt.idx)R.mkt.idx[k]=.7+Math.random()*.6;if(!R.mkt.stock.length)rStock(R);const s=R.mkt.stock[0],g=R.gold;R.tal.mercante=5;if(rBuy(R,s.id))return 0;for(const k in R.mkt.idx)R.mkt.idx[k]=1.3;rSell(R,s.id);return R.gold-g})()");if(r>0)gain=true}
 check('GDR mercato: comprare e rivendere non dà mai guadagno',!gain);
 check('GDR mercato: vendere abbassa il prezzo',E("(()=>{const R=S.rpg;R.mkt.idx={};const a=rNew(R,'spada',1,0),b=rNew(R,'spada',1,0);R.inv.push(a,b);const p=rSell(R,a.id);return rSell(R,b.id)<p})()"));
 check('GDR: oggetto in uso non vendibile',E("rSell(S.rpg,S.rpg.eq.w)")===0);
 const at0=E("rStats(S.rpg).atk");E("rForge(S.rpg,S.rpg.eq.w)");check('GDR fabbro: potenzia',E("rStats(S.rpg).atk")>at0);
 E("rgDive(1);S.rpg.run.en=rEnemy(1,'lotta');rgFight();BF.en.hp=1;rgAtk();BF.fin(1)");await wait(1100);check('GDR: vittoria con oro ed esperienza',txt().includes('Nemico battuto')&&E("S.rpg.kills")==1&&E("S.rpg.run.r")==2);
 E("S.rpg.run.en=rEnemy(1,'boss');rgFight();BF.en.hp=0;rgWin()");check('GDR: il boss apre il piano 2',E("S.rpg.max")==2&&!E("S.rpg.run"));
 E("rgDive(2);S.rpg.run.en=rEnemy(2,'lotta');rgFight();rgDead()");check('GDR: sconfitta, tieni oggetti e piani',txt().includes('Ti risvegli')&&E("S.rpg.max")==2&&E("!!rEq(S.rpg).w"));
 E("rgTown()");check('GDR: salvataggio vecchio aggiornato',E("(()=>{const o=JSON.parse(JSON.stringify(S.rpg));['tal','ess','pets','pet','qs','tro','bes','asc','cnt','seen','tp'].forEach(k=>delete o[k]);o.lv=9;rMig(o);return o.tp==3&&o.qs.length==3&&o.inv.length==S.rpg.inv.length&&isFinite(rStats(o).atk)})()"));
 check('GDR: backup copia e ricarica',E("rgDec(rgEnc()).lv")===E("S.rpg.lv")&&E("rgDec('ciao')")===null&&E("rgDec(btoa('{}'))")===null);
 check('GDR: missione ritirata e sostituita',E("(()=>{const R=S.rpg,q=R.qs[0],g=R.gold;if(rClaim(R,0))return false;q.p=q.n;rClaim(R,0);return R.gold==g+q.g&&R.qs.length==3&&R.qs[0]!==q})()"));
 check('GDR: essenze',E("(()=>{const R=S.rpg;const i=rNew(R,'liuto',1,0);R.inv.push(i);R.ess=100;R.max=6;const a=rEnch(R,i.id,'l')&&i.l==6,b=rEnch(R,i.id,'r')&&i.r==1&&i.a.length==1;return a&&b&&rScrap(R,i.id)==3&&!rScrap(R,R.eq.w)})()"));
 check('GDR: perfetto interrompe il colpo caricato',E("(()=>{rgDive(1);S.rpg.run.pick=null;S.rpg.run.en=rEnemy(1,'lotta');rgFight();BF.int='forte';BF.act=true;rgStrike(1.2);return BF.stun&&S.rpg.cnt.stop>=1})()"));
 E("stopAll();BF=null;S.rpg.run=null;S.rpg.max=21;S.rpg.tal.guerriero=3");check('GDR: rinascita',E("(()=>{const n=rAscend(S.rpg);return n.lv==1&&n.asc==1&&n.max==1&&n.inv.length==2&&n.cnt===S.rpg.cnt})()"));E("S.rpg.max=2;save()");
 check('GDR: punti restituiti con le statistiche nuove',E("(()=>{const o=JSON.parse(JSON.stringify(S.rpg));delete o.ver;o.f=5;o.pts=1;rMig(o);return o.f==0&&o.pts>=6&&o.s===0&&o.g===0})()"));
 check('GDR: ogni arma cresce con la sua statistica',E("(()=>{const R=rHero0('x','bastone'),a=rStats(R).atk;R.f=10;const b=rStats(R).atk;R.f=0;R.g=10;return rStats(R).atk>b&&b>a})()"));
 check('GDR: cinque pezzi indossabili e oggetti unici',E("(()=>{const R=rHero0('x','spada'),h=rStats(R).hp;for(const k of RGK){const i=rNew(R,k,1,0);R.inv.push(i);R.eq[RSL[k]]=i.id}const c=rStats(R).cd,u=rUni(R,'excalibeer',1);R.inv.push(u);R.eq.w=u.id;return rStats(R).hp>h&&rStats(R).cd>c+.39&&rName(u)=='Excalibeer'})()"));
 check('GDR: combo, guardia spezzata e bomba',E("(()=>{const R=S.rpg;R.bag.bomba=1;rgDive(1);R.run.pick=null;R.run.en=rEnemy(1,'boss');rgFight();BF.en.hp=BF.en.max=1e9;BF.act=true;rgStrike(1);const c=BF.cmb;BF.ps=rPsMax(BF.en,0)-1;BF.act=true;rgStrike(1.2);const v=BF.vuln;BF.act=false;rgUse('bomba');return c==1&&v&&BF.cmb==2&&R.bag.bomba==0&&R.cnt.brk>=1})()"));
 E("stopAll();BF=null;S.rpg.run=null");check('GDR: vocazione dal livello 10',E("(()=>{const R=rHero0('x','ascia');R.lv=10;R.cls='berserker';const a=rStats(R).bers;R.lv=40;return a==.35&&rStats(R).bers==.7})()"));
 check('GDR: forziere ogni 5 piani',E("(()=>{const R=rHero0('x','ascia');return !rMile(R,4)&&rMile(R,5).r==2&&!!rMile(R,10).u&&R.ess==20})()"));
 check('GDR: regalo del giorno una volta al giorno, la serie cresce',E("(()=>{const R=rHero0('x','spada'),t=Date.UTC(2026,5,10,12),a=rDaily(R,t),b=rDaily(R,t+3600e3),c=rDaily(R,t+864e5),e=rDaily(R,t+4*864e5);return a.s==1&&b===null&&c.s==2&&c.g>a.g&&e.s==1})()"));
 check('GDR: migliorie della taverna',E("(()=>{const R=rHero0('x','spada'),a=rStats(R).atk;R.gold=1e9;const p=rTavP(R,'armi');rTav(R,'armi');for(let i=0;i<9;i++){rTav(R,'scrigno');rTav(R,'cantina')}return rStats(R).atk>a&&rTavP(R,'armi')>p&&rInvMax(R)==INVMAX+12&&rPotMax(R)==POTMAX+3&&R.up.scrigno==3})()"));
 check('GDR: indossa il meglio non cambia tipo di arma',E("(()=>{const R=rHero0('x','spada'),a=rNew(R,'ascia',9,3),s=rNew(R,'spada',3,1),e=rNew(R,'elmo',2,0);R.inv.push(a,s,e);const n=rBest(R);return n==2&&R.eq.w==s.id&&R.eq.h==e.id})()"));
 E("S.rpg.seen={z0:1};rgDive(2);S.rpg.run.pick=null;S.rpg.run.r=3;rgRoom()");const gino=txt().includes('Gino');E("rgEnter('rivale');rgFight();BF.en.hp=0;rgWin()");
 check('GDR: il rivale aspetta alla stanza 3 e lascia un epico',gino&&E("S.rpg.seen.rv2")==1&&E("S.rpg.cnt.riv")==1&&txt().includes('Epico')&&E("S.rpg.run.r")==4);
 E("stopAll();BF=null;S.rpg.run=null");
 check('GDR: piccante, nemici e premi crescono',E("(()=>{let a=0,b=0,g=0,h=0;for(let i=0;i<60;i++){const x=rEnemy(4,'boss'),y=rEnemy(4,'boss',3);a+=x.max;b+=y.max;g+=x.gold;h+=y.gold}return b>a*1.4&&h>g*1.4})()"));
 E("S.rpg.max=6;S.rpg.run=null;rgArena()");check('Arena: parte con una bevanda',txt().includes('Cosa bevi'));E("rgSip(S.rpg.run.pick[0])");check('Arena: prima ondata',txt().includes('Ondata 1'));
 E("rgArNext();rgFight();BF.en.hp=0;rgWin()");check('Arena: ondata superata senza sbloccare piani',txt().includes('Ondata 1 superata')&&E("S.rpg.max")==6&&E("S.rpg.run.w")==2);
 E("S.rpg.run.w=11;rgArNext();rgFight();const g0=S.rpg.gold,e0=S.rpg.ess,d0=S.rpg.deaths;rgDead();window.__ar=[S.rpg.gold>=g0,S.rpg.ess-e0,S.rpg.deaths==d0,S.rpg.cnt.arena,S.rpg.run]");check('Arena: sconfitta senza penalità, premio e record',E("__ar[0]&&__ar[1]>=10&&__ar[2]&&__ar[3]==10&&__ar[4]===null")&&txt().includes('record'));
 E("rgDive(2);S.rpg.run.pick=null;S.rpg.gold=1e6;rgEnter('bottega')");const pz=E("S.rpg.pot"),nv=E("S.rpg.inv.length");E("rgShopBuy('pot');rgShopBuy('it')");check('Contrabbandiere: compra pozione e oggetto',txt().includes('contrabbandiere')&&E("S.rpg.pot")==pz+1&&E("S.rpg.inv.length")==nv+1&&E("S.rpg.run.shop.it")===null);
 E("rgShopOut()");check('Contrabbandiere: si prosegue',E("S.rpg.run.r")==2&&!E("S.rpg.run.shop"));E("S.rpg.run=null;S.rpg.max=2;save()");
 check('GDR: salvato sul telefono',JSON.parse(w.localStorage.getItem('p18_S')).rpg.max==2);
 // Sotterranei: azione in tempo reale (la logica gira anche senza schermo)
 E("S.dun=null;soloIntro('cripta')");check('Sotterranei: menu',txt().includes('Sotterranei')&&txt().includes('Scendi')&&txt().includes('Armeria')&&txt().includes('Magie'));
 check('Sotterranei: 40 stanze si generano, boss ogni 5',E("(()=>{for(let n=1;n<=40;n++){const D=dunNew({up:{}},{n,w:'arco',pk:[]},600);if(!D.en.length||(n%5==0)!=(D.en[0].k=='boss')||D.en.some(e=>dunIn(e.x,e.y,D.obs,0)))return false}return true})()"));
 E("dunPlay();stopAll()");check('Sotterranei: la partita parte',E("G===DN&&DN.n==1&&DN.en.length>0&&DN.p.hp==100"));
 E("DN.jx=1;for(let i=0;i<10;i++)dunStep(DN,.033)");const px=E("DN.p.x");check('Sotterranei: ci si muove',px>185);
 check('Sotterranei: lo scatto rende intoccabili',E("dunDash(DN)&&DN.p.inv>0&&DN.p.dcd>0&&!dunDash(DN)"));
 E("DN.jx=0;DN.en.forEach(e=>{e.sp=0;e.x=DN.p.x+30;e.y=DN.p.y});DN.p.acd=0;DN.p.dash=0;for(let i=0;i<200&&DN.en.length;i++){DN.p.hp=100;DN.p.inv=1;dunStep(DN,.033);while(DN.pick)dunTake(DN,0)}");check('Sotterranei: la spada uccide chi è vicino e la stanza si apre',E("DN.en.length==0&&DN.clear&&DN.kills>0&&DN.coins>0"));
 E("DN.p.x=DW/2;DN.p.y=WM+DN.p.r;DN.jy=-1;for(let i=0;i<20&&!DN.next;i++)dunStep(DN,.033);if(DN.next)dunAdvance(DN)");check('Sotterranei: dalla porta alla stanza 2, salvata',E("DN.n==2&&S.dun.best==1&&S.dun.run.n==2&&DN.en.length>0&&S.dun.coins>0"));
 E("DN.jy=0;DN.pend=1;dunStep(DN,.033)");check('Sotterranei: talento a scelta',E("DN.pick.length==3&&DN.pause")&&E("(dunTake(DN,0),DN.p.pk.length>=1&&!DN.pause)"));
 check('Sotterranei: abilità speciale della spada',E("(()=>{const D=DN,P=D.p;D.pause=false;D.hs=0;P.ult=1;const e=D.en[0];e.sp=0;e.x=P.x+40;e.y=P.y;e.hp=e.max=9999;const ok=dunUlt(D);for(let i=0;i<12;i++){D.hs=0;P.inv=1;dunStep(D,.033)}return ok&&e.hp<9999&&P.ult<.2&&!dunUlt(D)})()"));
 check('Sotterranei: il barile esplode e ferisce i vicini',E("(()=>{const D=dunNew({up:{}},{n:1,w:'arco',pk:[]},600),e=D.en[0];e.sp=0;e.x=200;e.y=300;e.hp=e.max=10;D.br.push({x:215,y:300,r:13,fuse:.01});D.p.x=40;D.p.y=560;D.hs=0;dunStep(D,.033);return D.br.length==0&&!D.en.includes(e)})()"));
 check('Sotterranei: cadere in una voragine fa male ma non uccide, lo scatto la salta',E("(()=>{const D=dunNew({up:{}},{n:1,w:'arco',pk:[]},600),P=D.p;D.en.forEach(e=>e.sp=99);D.pit=[[10,300,340,40]];P.x=180;P.y=350;P.sx=180;P.sy=350;D.jy=-1;dunDash(D);for(let i=0;i<8;i++)dunStep(D,.033);const over=P.y<300&&D.fall<=0;P.hp=5;D.jy=0;P.x=180;P.y=320;P.dash=0;for(let i=0;i<30;i++)dunStep(D,.033);return over&&P.hp>=1&&P.hp<5&&!D.dead&&D.fall<=0&&!dunIn(P.x,P.y,D.pit,0)})()"));
 check('Sotterranei: seconda ondata dalla stanza 4',E("(()=>{for(let k=0;k<20;k++){const D=dunNew({up:{}},{n:9,w:'arco',pk:[]},600);if(!D.w2.length)return false;const n2=D.w2.length;D.en.length=0;D.hs=0;dunStep(D,.033);if(D.clear||D.en.length!=n2)return false}return true})()"));
 check('Sotterranei: la barriera ferma un colpo',E("(()=>{const D=dunNew({up:{}},{n:1,w:'arco',pk:['barriera']},600),P=D.p;P.inv=0;dunHurt(D,30);const a=P.hp==P.max&&P.sh==0;P.inv=0;dunHurt(D,30);return a&&P.hp<P.max})()"));
 E("DN.p.inv=0;DN.p.hp=1;DN.p.sh=0;dunHurt(DN,50);dunOver(DN)");check('Sotterranei: sconfitta, le monete restano',txt().includes('Sei caduto')&&E("S.dun.run===null&&S.dun.coins>0"));
 check('Sotterranei: 12 armi, ognuna ferisce a modo suo',E("Object.keys(DWP).length")==12&&E("(()=>{for(const w of Object.keys(DWP)){const D=dunNew({up:{}},{n:1,w,pk:['doppio']},600),P=D.p;D.en.length=1;const e=D.en[0];e.sp=0;e.spd=0;e.ai='ring';e.t=99;e.hp=e.max=1e6;P.x=180;P.y=400;e.x=180;e.y=DWP[w].melee?360:330;for(let i=0;i<90;i++){D.hs=0;P.inv=1;e.x=180;e.y=DWP[w].melee?360:330;dunStep(D,.033)}if(!(e.hp<1e6))return w}return ''})()")==='');
 check('Sotterranei: abilità speciale per ogni tipo di arma',E("(()=>{for(const w of ['martello','balestra','tomo','bombe','ascia']){const D=dunNew({up:{}},{n:1,w,pk:[]},600),P=D.p;D.en.length=1;const e=D.en[0];e.sp=0;e.spd=0;e.ai='ring';e.t=99;e.hp=e.max=1e6;P.x=180;P.y=400;e.x=220;e.y=380;P.acd=99;P.ult=1;if(!dunUlt(D))return w;for(let i=0;i<50;i++){D.hs=0;P.inv=1;P.acd=99;P.scd=9;dunStep(D,.033)}if(!(e.hp<1e6))return w}return ''})()")==='');
 check('Sotterranei: le 21 magie mescolate funzionano tutte',E("Object.keys(DSP).length")==21&&E("(()=>{const K=Object.keys(DEL);for(const a of K)for(const b of K){const D=dunNew({up:{},el:[a,b]},{n:1,w:'spada',pk:[]},600),P=D.p;D.en.length=2;D.en.forEach((e,i)=>{e.sp=0;e.spd=0;e.ai='ring';e.t=99;e.hp=e.max=1e6;e.x=200+i*30;e.y=350});P.x=180;P.y=400;P.acd=99;P.scd=0;if(!dunSpell(D)||dunSpell(D))return a+b;for(let i=0;i<120;i++){D.hs=0;P.inv=1;P.acd=99;dunStep(D,.033)}const e=D.en[0];if(!(e.hp<1e6||e.frz>0||e.slow>0))return a+'+'+b}return ''})()")==='');
 check('Sotterranei: il primo elemento infonde l\'arma',E("dunP({el:['veleno','fuoco']},'spada',[]).pois")==1&&E("dunP({el:['fulmine','fuoco']},'spada',[]).chain")==1&&E("dunP({el:['gelo','fuoco']},'spada',[]).ice")==1);
 check('Sotterranei: porte a scelta e stanze tranquille',E("(()=>{for(let k=0;k<40;k++){const D=dunNew({up:{}},{n:2,w:'spada',pk:[]},600);if(D.doors.length!=2||DPEACE[D.doors[0].k]&&DPEACE[D.doors[1].k]||D.doors[0].k==D.doors[1].k)return false}const B=dunNew({up:{}},{n:4,w:'spada',pk:[]},600);if(B.doors.length!=1||B.doors[0].k!='boss')return false;const F=dunNew({up:{}},{n:3,w:'spada',pk:[],k:'fonte'},600),P=F.p;if(F.en.length||!F.clear)return false;P.hp=10;P.x=F.it[0].x;P.y=F.it[0].y;dunStep(F,.033);return P.hp>40&&F.it[0].used&&!DPEACE[F.doors[0].k]})()"));
 check('Sotterranei: bottega e tesoro',E("(()=>{const B=dunNew({up:{}},{n:3,w:'spada',pk:[],k:'bottega'},600),P=B.p,it=B.it[1];P.x=it.x;P.y=it.y;dunStep(B,.033);const poor=!it.used&&B.coins==0;B.coins=500;it.cd=0;dunStep(B,.033);const T=dunNew({up:{}},{n:3,w:'spada',pk:[],k:'tesoro'},600);T.p.x=T.it[0].x;T.p.y=T.it[0].y;dunStep(T,.033);return poor&&it.used&&B.coins<500&&B.pick&&B.pick.length==3&&T.coins>0&&T.pk.length==1})()"));
 check('Sotterranei: la stanza d\'élite dà un talento',E("(()=>{const D=dunNew({up:{}},{n:3,w:'spada',pk:[],k:'elite'},600);if(!D.en.some(e=>e.el))return false;D.en.length=0;D.w2=[];D.hs=0;dunStep(D,.033);return D.clear&&D.pick&&D.pick.length==3})()"));
 E("S.dun={coins:10,up:{forza:2,vita:1},best:9,run:null,w:'spada'};dunMenu()");check('Sotterranei: vecchie migliorie rimborsate, armi tenute',E("S.dun.coins")==10+40+64+40+30&&E("S.dun.own.bastone")==1&&!E("S.dun.own.ascia")&&txt().includes('restituito'));
 E("S.dun.lv=4;dunMenu();dunSt('f');dunSt('v');dunSt('m')");check('Sotterranei: le statistiche fanno crescere l\'eroe',E("dunPts(S.dun)")==3&&E("(()=>{const P=dunP(S.dun,'spada',[]);return P.dm>1&&P.max==108&&P.mg>1&&P.cdr>1})()")&&txt().includes('Forza 1'));
 E("S.dun.coins=400;dunWp('lancia');dunEl(1,'fulmine');dunEl(0,'fulmine')");check('Sotterranei: armeria e magie si comprano e si scelgono',E("S.dun.w=='lancia'&&S.dun.own.lancia&&S.dun.els.fulmine&&S.dun.el.join()=='fulmine,fulmine'&&S.dun.coins==130")&&txt().includes('Tempesta di fulmini'));
 const dT="const mkD=(w,o)=>{const D=dunNew(Object.assign({wx:{}},o||{}),{n:1,w:w||'spada',pk:[]},600);D.en.length=1;D.obs=[];D.pit=[];D.spk=[];const e=D.en[0];e.sp=0;e.spd=0;e.ai='ring';e.t=99;e.hp=e.max=1e6;D.p.x=180;D.p.y=400;D.p.acd=99;D.p.scd=99;return [D,e,D.p]};";
 check('Sotterranei: il terzo colpo è più forte e spinge',E("(()=>{"+dT+"const [D,e,P]=mkD();e.x=180;e.y=370;P.crit=0;P.acd=0;const h=[];for(let i=0;i<200&&h.length<3;i++){D.hs=0;P.inv=1;const b=e.hp;e.x=180;e.y=370;e.burn=0;dunStep(D,.02);if(b-e.hp>5)h.push(b-e.hp)}return h[2]>h[0]*1.2&&e.kt>0})()"));
 check('Sotterranei: spinti nella voragine muoiono, contro il muro si fanno male',E("(()=>{"+dT+"let [D,e,P]=mkD();D.pit=[[100,200,160,60]];e.spd=1;e.x=180;e.y=280;dunHit(D,e,1,-1.57,0,500);for(let i=0;i<20;i++){D.hs=0;P.inv=1;dunStep(D,.02)}if(!D.falls||D.en.length)return false;[D,e,P]=mkD();e.spd=1;e.x=335;e.y=300;const b=e.hp;dunHit(D,e,1,0,0,500);for(let i=0;i<10;i++){D.hs=0;P.inv=1;dunStep(D,.02)}return b-e.hp>5&&e.stn>0})()"));
 check('Sotterranei: reazioni tra elementi',E("(()=>{"+dT+"for(const [el,set,name] of [[['fuoco','gelo'],{slow:3},'Vapore!'],[['veleno','fuoco'],{burn:3},'Combustione!'],[['fulmine','gelo'],{slow:3},'Folgorato!'],[['fuoco','gelo'],{frz:2},'Frantumi!']]){const [D,e]=mkD('spada',{el});Object.assign(e,set);dunHit(D,e,10,0,1);if(!D.fx.some(f=>f.txt==name))return name}return ''})()")==='');
 check('Sotterranei: schivata perfetta rallenta il tempo e dà critici',E("(()=>{"+dT+"const [D,e,P]=mkD();D.en.length=0;D.w2=['ratto'];D.eb=[{x:180,y:392,vx:0,vy:10,r:6,dmg:5}];D.jx=1;D.en=[e];e.x=40;e.y=60;dunDash(D);D.hs=0;dunStep(D,.02);return D.slo>0&&P.foc>0&&D.perf==1&&P.hp==P.max})()"));
 check('Sotterranei: la guardia para davanti, il terzo colpo la rompe',E("(()=>{"+dT+"const [D,e,P]=mkD();P.crit=0;e.ai='guard';e.fa=1.57;let b=e.hp;dunHit(D,e,100,-1.57,1);if(b-e.hp>25)return false;b=e.hp;dunHit(D,e,100,1.57,1);if(b-e.hp<80)return false;D.fin=true;dunHit(D,e,100,-1.57,1);return e.brk>0})()"));
 check('Sotterranei: equipaggiamento, borsa e poteri',E("(()=>{for(let i=0;i<200;i++){const g=dunGear(1+i%40);if(!DGS[g.s]||g.a.length!=Math.min(3,g.q+1)||!g.a.every(a=>a[1]>0)||g.q==3&&!DGP[g.p])return false}const M={wx:{},coins:0},D=dunNew(M,{n:3,w:'spada',pk:['forza']},600),m0=D.p.max,d0=D.p.dm;D.p.hp=50;D.loot=[{s:'elmo',q:0,l:1,n:'E',a:[['hp',20]]},{s:'anello',q:3,l:1,n:'A',a:[['dm',.1]],p:'tuono'},{s:'elmo',q:0,l:1,n:'F',a:[['crit',.02]]}];dunLoot(D,true);dunLoot(D,true);dunLoot(D,false);return D.p.max==m0+20&&D.p.hp==70&&Math.abs(D.p.dm-d0*1.1)<.001&&D.p.chain==1&&D.p.pk.length==1&&M.bag.length==1&&M.gear.elmo.n=='E'})()"));
 check('Sotterranei: la Fenice salva una volta sola',E("(()=>{const D=dunNew({wx:{},gear:{elmo:{s:'elmo',q:3,l:1,n:'E',a:[['hp',5]],p:'fenice'}}},{n:1,w:'spada',pk:[]},600);dunHurt(D,9999);if(D.dead||D.p.hp<=0)return false;D.p.inv=0;dunHurt(D,9999);return D.dead})()"));
 check('Sotterranei: traversata con piattaforme e premio',E("(()=>{for(const H of [420,560,660]){const D=dunNew({wx:{}},{n:8,w:'spada',pk:[],k:'prova'},H),P=D.p;if(!D.clear||D.pl.length<3||!D.it[0].rare)return false;const q=D.pl[2];D.fade=0;dunStep(D,.02);P.x=q.x;P.y=q.y;for(let i=0;i<60;i++)dunStep(D,.02);if(D.fall>0||Math.abs(P.x-q.x)>6)return false}return true})()"));
 check('Sotterranei: boss furioso a metà vita, onde e meteore',E("(()=>{const D=dunNew({wx:{}},{n:5,w:'spada',pk:[]},600),e=D.en[0],P=D.p;P.acd=99;e.sp=0;e.hp=e.max*.4;dunStep(D,.02);if(!e.p2||!D.wv.length)return false;e.st=1;e.t=0;e.at='pioggia';D.hs=0;dunStep(D,.02);return D.mt.length==9&&!!DFB[e.bk]&&DBS.every(b=>DFB[b[3]])&&Object.keys(DEN).every(k=>DFX[k])})()"));
 check('Sotterranei: 400 mappe tutte percorribili fino alle porte',E("(()=>{let big=0;for(let q=0;q<400;q++){const n=pick([2,3,4,6,7,8,11,13,16,19,22]),D=dunNew({wx:{}},{n,w:'spada',pk:[],k:pick(['lotta','elite','totem'])},pick([430,560,660])),P=D.p;if(D.H>D.V)big++;const f=dunFlow(D,P.x,P.y),fossa=D.pit.some(p=>p[2]>300);if(!fossa)for(const d of D.doors)if(!dunWay(f,d.x,WT+30)&&f.F[Math.floor((WT+30)/20)*18+Math.floor(d.x/20)]<0)return 'porta '+JSON.stringify(D.obs)+JSON.stringify(D.pit);for(const e of D.en)if(!fossa&&!e.fly&&f.F[Math.floor(e.y/20)*18+Math.floor(e.x/20)]<0&&!dunWay(f,e.x,e.y))return 'nemico '+e.k}return big>100?'':'poche grandi'})()")==='');
 check('Sotterranei: il terreno reagisce alle magie',E("(()=>{"+dT+"const D=mkD()[0],mk=k=>{D.tz=[{k,x:180,y:300,rx:40,ry:28,s:1,t:0}];D.zn=[]};mk('olio');dunTerr(D,180,300,20,['fuoco']);if(D.tz.length||!D.zn.length)return 'olio';mk('acqua');dunTerr(D,180,300,20,['fulmine']);if(!(D.tz[0].ele>0))return 'acqua';const e=D.en[0];e.x=180;e.y=296;const b=e.hp;for(let i=0;i<20;i++){D.hs=0;D.p.inv=1;dunTick(D,.03,1)}if(b-e.hp<5)return 'scossa';mk('acqua');dunTerr(D,180,300,20,['gelo']);if(D.tz[0].k!='ghiaccio')return 'gelo';mk('lava');dunTerr(D,180,300,20,['gelo']);return D.tz[0].k=='ghiaccio'?'':'lava'})()")==='');
 check('Sotterranei: le fusioni compaiono solo con i due talenti giusti',E("(()=>{for(const k in DFUS){const [a,b]=DFUS[k][4],w=/rimbalzo|trapasso/.test(a+b)?'arco':'spada',P=dunP({wx:{}},w,[a]);if(DPK[k][4](P))return k+' presto';P.pk.push(b);if(dunPerks(P).filter(q=>DPK[q][5]).length!=1)return k+' assente';DPK[k][3](P);P.pk.push(k);if(DPK[k][4](P))return k+' doppia'}return ''})()")==='');
 check('Sotterranei: ogni artefatto funziona senza errori e si vede',E("(()=>{for(const a in DAR){const M={wx:{},ar:{[a]:3},arw:a},D=dunNew(M,{n:3,w:a=='gemella'?'arco':'spada',pk:['barriera']},600),P=D.p;if(P.ar!=a||P.arl!=3)return a;D.eb=[{x:P.x,y:P.y-30,vx:0,vy:60,r:6,dmg:1}];for(let i=0;i<150;i++){D.hs=0;P.hp=P.max;P.ult=0;if(i%40==0)dunDash(D);if(i==50){P.scd=0;dunSpell(D)}D.pick=null;D.pause=false;D.pend=0;D.loot=[];dunStep(D,.03)}}return ''})()")==='');
 check('Sotterranei: artefatti doppi salgono di grado fino a 5',E("(()=>{const M={wx:{}},D=dunNew(M,{n:3,w:'spada',pk:[]},600);for(let i=0;i<7;i++){D.loot=[{ar:'dado',q:3}];dunLoot(D,true)}return M.ar.dado==5&&M.arw=='dado'&&D.p.arl==5})()"));
 check('Sotterranei: set da 2 e 4 pezzi e forgiatura',E("(()=>{const g=(s,u)=>({s,q:1,l:1,n:s,a:[['hp',10]],t:'tuono',u}),M={wx:{},gear:{elmo:g('elmo'),corazza:g('corazza')}},b=dunP({wx:{}},'spada',[]),p=dunP(M,'spada',[]);if(Math.abs(p.as/b.as-1.12)>.001||p.max!=b.max+20)return false;M.gear.anello=g('anello');M.gear.amuleto=g('amuleto',5);const q=dunP(M,'spada',[]);return q.chain==2&&q.max==b.max+45})()"));
 check('Sotterranei: orda, totem e altare',E("(()=>{let D=dunNew({wx:{}},{n:8,w:'spada',pk:[],k:'orda'},600),P=D.p;D.ot=.5;for(let i=0;i<60;i++){D.hs=0;D.sm=0;P.inv=1;P.acd=9;D.pend=0;D.pick=null;D.pause=false;dunStep(D,.03)}if(!D.clear||!D.it.length)return 'orda';D=dunNew({wx:{}},{n:8,w:'spada',pk:[],k:'totem'},600);if(D.en.filter(e=>e.k=='totem').length!=2)return 'totem';D=dunNew({wx:{}},{n:8,w:'spada',pk:[],k:'altare'},600);P=D.p;const o=D.it[1];P.x=o.x;P.y=o.y;dunStep(D,.03);return D.p.el[1]==o.el&&D.it.every(i=>i.used)&&D.rel[1]==o.el?'':'altare'})()")==='');
 E("S.dun.gear.elmo={s:'elmo',q:2,l:5,n:'Elmo',a:[['hp',20]],t:'brace',u:0};S.dun.ar={corno:2};S.dun.arw='corno';S.dun.coins=900;dunMenu();dunGearSheet('elmo');dunForge('elmo')");check('Sotterranei: forgia e artefatti nel menu',E("S.dun.gear.elmo.u")==1&&E("S.dun.coins")<900&&txt().includes('Corno del Toro'));E("closeSheets()");
 check('Sotterranei: a maestria 5 l\'arma si risveglia',E("Object.keys(DWP).every(w=>DEVO[w]&&dunP({wx:{[w]:50}},w,[]).evo&&!dunP({wx:{[w]:49}},w,[]).evo)")&&E("dunP({wx:{arco:50}},'arco',[]).multi")==1);
 E("dunPlay();stopAll();DN.hx=500;dunStats(DN)");check('Sotterranei: l\'esperienza dell\'eroe resta e fa salire di livello',E("S.dun.lv")>4&&JSON.parse(w.localStorage.getItem('p18_S')).dun.sp.f==1);

 E("home()");check('Nessun errore JavaScript',errs.length==0);if(errs.length)console.log(errs);
 console.log(`\n${ok} superati, ${ko} falliti`);process.exit(ko?1:0);
})();
