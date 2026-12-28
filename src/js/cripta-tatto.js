/* =====================================================================
   🗡️ SOTTERRANEI — tatto: suoni dei colpi, zoom, contatto coi nemici
   ===================================================================== */
/* Suoni sintetizzati: un fruscio per la lama, un tonfo per l'impatto */
let DNB=null,DST9={};
function dunNoise(d,f0,f1,v,q,ty){const a=ac();if(!a)return;try{if(!DNB){DNB=a.createBuffer(1,a.sampleRate*.5,a.sampleRate);const b=DNB.getChannelData(0);for(let i=0;i<b.length;i++)b[i]=Math.random()*2-1}const t=a.currentTime,s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=DNB;f.type=ty||'bandpass';f.Q.value=q||1;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+Math.min(.018,d*.25));g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(g);g.connect(a.destination);s.start(t,Math.random()*.3);s.stop(t+d+.02)}catch(e){}}
function dunThud(f0,f1,d,v,ty){const a=ac();if(!a)return;try{const t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.type=ty||'sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
const DSW={spada:[.13,1100,3200,.2],martello:[.24,260,900,.3],falce:[.17,800,2400,.2],frusta:[.09,2600,6500,.22],lancia:[.1,1500,3800,.18]},DSHS={arco:[.09,3200,900,.17],balestra:[.08,2000,400,.26],pugnali:[.07,4200,2200,.14],ascia:[.16,700,1900,.2],bombe:[.12,500,200,.22]};
/* restituisce true se ha suonato lui */
function dunTouch(k){const P=(DN&&DN.p)||{},n=typeof performance!='undefined'?performance.now():0,gap={hit:45,die:60,co:40,sw:60,sh:50}[k];if(gap){if(n-(DST9[k]||-1e9)<gap)return true;DST9[k]=n}
  const r=.92+Math.random()*.16;switch(k){
   case 'sw':{const s=DSW[P.w]||DSW.spada;dunNoise(s[0],s[1]*r,s[2]*r,s[3],1.2);return true}
   case 'sh':{const s=DSHS[P.w];if(s)dunNoise(s[0],s[1]*r,s[2]*r,s[3],1);else{dunThud(620*r,980*r,.13,.07);dunNoise(.1,1800,3600,.06,2)}return true}
   case 'hit':dunThud(210*r,70,.09,.34);dunNoise(.05,2600*r,700,.2,.8);return true;
   case 'fin':dunThud(170,42,.2,.6);dunNoise(.13,1800,240,.34,.7,'lowpass');return true;
   case 'die':dunThud(320*r,60,.17,.3,'triangle');dunNoise(.18,1400,260,.2,.8);return true;
   case 'da':dunNoise(.2,600,2600,.24,.9);return true;
   case 'hurt':dunThud(150,48,.24,.6);dunNoise(.12,900,200,.3,.7,'lowpass');return true;
   case 'co':dunThud(1250*r,1700*r,.07,.06,'triangle');return true}
  return false}
/* Zoom: [vicino, medio, lontano]; col boss e nell'orda la vista si allarga un poco */
const DZM=[1.42,1.24,1];
function dunZoom(D){if(D.s0==null&&D.s==2)return 1;const o=dunOp('zoom')||0,z=DZM[o]||DZM[0];return D.boss?1+(z-1)*.45:D.kind=='orda'?1+(z-1)*.65:z}
/* Contatto: un nemico che cammina ti fa male solo se resta addosso; se carica o salta, subito */
function dunContact(D,e,dt){if(e.lz>16)return false;const P=D.p,on=Math.hypot(P.x-e.x,P.y-e.y)<e.r+P.r-2;if(!on||e.stn>0||e.kt>0){e.ct=Math.max(0,(e.ct||0)-dt*2);return false}
  if(e.k=='boss'||e.st==2||!e.spd)return true;e.ct=(e.ct||0)+dt;return e.ct>.2}
