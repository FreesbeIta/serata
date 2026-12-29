/* =====================================================================
   🗡️ SOTTERRANEI — comandi: metà schermo per muoversi, metà per agire
   Sinistra: levetta che nasce sotto il pollice. Destra: tre tasti fissi,
   ⚔️ 💨 e la magia. ⚡ compare solo quando è carica, 🧪 solo se sei ferito.
   Un tasto solo per due magie: parte la prima pronta, e due tocchi di fila
   fanno la fusione. Un tocco impreciso va al tasto più vicino.
   Con l'opzione «Tasti a sinistra» tutto si specchia.
   ===================================================================== */
/* quale magia parte adesso: la prima pronta (non quella appena lanciata), altrimenti quella che torna prima */
function dunNextSp(D){const P=D.p;if(!P.sp[1])return 0;if(!P.sp[0])return 1;const a=P.scd>0,b=P.sc2>0;if(!a&&!b)return D.lcs&&D.lcs.slot===0&&D.t-D.lcs.t<2.6?1:0;return a&&b?(P.scd<=P.sc2?0:1):a?1:0}
const DJR=46,DJF=30; // raggio della levetta, spinta per andare al massimo
function dunDeck(M){const b=(id,c,l,t,s)=>`<button class="${c}" id="${id}" aria-label="${l}"${s||''}>${t}</button>`,S=DSC[M.scat||'ombra'];return `<div class="dbar ddk ${dunOp('man')?'man':''}">${b('du','ddash dult','Abilità speciale','⚡')}${b('ds','ddash dult dsb','Magia','🔮')}${b('dd','ddash','Scatto: '+S[1],'💨',` style="--dc:${S[3]}"`)}${b('da','','Attacca: tieni premuto per continuare, lascia quando il cerchio è pieno','⚔️')}</div><div id="dj" class="${dunOp('man')?'sx':''}" aria-hidden="true"><i></i></div>`}
function dunInput(D,pad,cv){const $q=q=>pad.querySelector(q),J=$q('#dj'),K=J.firstChild,ACT={
   dd:()=>{if(D.sd)dSdJump(D,1);else if(!dunDash(D))D.bd=.3},du:()=>dunUlt(D),ds:()=>{if(D.sd)dSdDash(D);else{const i=dunNextSp(D);if(!dunSpell(D,i)){D.bs=.35;D.bsi=i}}},df:()=>dunFlask(D),dk:()=>dunCmpAb(D),da:()=>dunAtk(D,1)};
  const at=e=>{const b=pad.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top,b.width]},held={}; // dito -> tasto che sta premendo
  const near=e=>{let r=null,bd=1e9;for(const id in ACT){const b=$q('#'+id);if(!b||b.hidden||D.sd&&id=='du'||b.classList.contains('nil')&&id!='da')continue;const q=b.getBoundingClientRect();if(!q.width)continue;const d=Math.hypot(e.clientX-q.left-q.width/2,e.clientY-q.top-q.height/2)-q.width/2;if(d<bd){bd=d;r=id}}return bd<20?r:null};
  const show=j=>{J.classList.toggle('on',!!j);if(!j){J.style.left=J.style.top='';K.style.transform='';return}J.style.left=j.ox-DJR+'px';J.style.top=j.oy-DJR+'px';K.style.transform=`translate(${j.x-j.ox}px,${j.y-j.oy}px)`};
  const start=(e,x,y)=>{D.joy={id:e.pointerId,ox:x,oy:y,x,y};D.jid=e.pointerId;show(D.joy)};
  D.joyOff=()=>show(null);
  pad.addEventListener('pointerdown',e=>{if(e.target.closest('#dp'))return;e.preventDefault();try{pad.setPointerCapture(e.pointerId)}catch(_){}
    const [x,y,w]=at(e),b=e.target.closest('button'),act=(b&&ACT[b.id]?b.id:null)||((dunOp('man')?x<w*.5:x>w*.5)?near(e)||'da':null);
    if(!act){if(D.pause)return D.jid=e.pointerId;start(e,x,y);return}
    held[e.pointerId]={id:act,x:e.clientX,y:e.clientY,t:performance.now(),free:!b};const q=$q('#'+act);if(q)q.classList.add('on');ACT[act]()});
  pad.addEventListener('pointermove',e=>{let j=D.joy;if(e.pointerId!==D.jid)return;const [x,y]=at(e);if(!j){if(D.pause||D.dead)return;start(e,x,y);j=D.joy} // la levetta riprende da sola dopo una schermata
    j.x=x;j.y=y;let dx=x-j.ox,dy=y-j.oy;const d=Math.hypot(dx,dy);if(d>DJR){j.ox+=dx/d*(d-DJR);j.oy+=dy/d*(d-DJR);dx=x-j.ox;dy=y-j.oy}const m=Math.hypot(dx,dy);if(m<5)D.jx=D.jy=0;else{const k=Math.min(1,m/DJF)/m;D.jx=dx*k;D.jy=dy*k}show(j)});
  const up=e=>{const h=held[e.pointerId];if(h){delete held[e.pointerId];const q=$q('#'+h.id);if(q&&!Object.values(held).some(o=>o.id==h.id))q.classList.remove('on');if(h.id=='dd'&&D.sd)dSdJump(D,0);if(h.id=='da'&&!Object.values(held).some(o=>o.id=='da'))dunAtk(D,0);
      if(h.free&&performance.now()-h.t<260&&Math.hypot(e.clientX-h.x,e.clientY-h.y)<12)lock(h.x,h.y)}
    if(e.pointerId===D.jid){D.jid=null;D.joy=null;D.jx=D.jy=0;show(null)}};
  for(const t of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(t,up);
  const lock=(X,Y)=>{const b=cv.getBoundingClientRect();if(Y>b.bottom)return;const wx=(X-b.left)/D.s0/(D.Z||1)+(D.cx0||0),wy=(Y-b.top)/D.s0/(D.Z||1)+(D.cy||0);let r=null,bd=40;for(const n of D.en){const d=Math.hypot(n.x-wx,n.y-wy)-n.r*.5;if(d<bd){bd=d;r=n}}if(r){D.lk=D.lk===r?null:r;beep(1200,.04,.06,'square')}};
  /* niente lente, menu o zoom del telefono mentre giochi */
  pad.addEventListener('touchstart',e=>{if(!e.target.closest('#dp'))e.preventDefault()},{passive:false});pad.addEventListener('contextmenu',e=>e.preventDefault())}

/* se qualcuno di pericoloso finisce sotto ai tasti, i tasti si fanno quasi trasparenti */
function dunGhost(D){if(!D.F||D.ght&&D.t-D.ght<.12&&D.t>=D.ght)return;D.ght=D.t;const y0=D.F-D.bi-6,z=D.Z||1,m=dunOp('man'),on=q=>{const u=(q.x-(D.cx0||0))*z,v=(q.y-(D.cy||0))*z;return v>y0&&v<D.F+10&&(m?u<205:u>VW-205)&&u>-10&&u<VW+10},g=!D.pause&&(D.en.some(e=>!e.dead&&!(e.sp>0)&&on(e))||D.eb.some(on));if(g!==D.gho){D.gho=g;const k=document.querySelector('.ddk');if(k)k.classList.toggle('ghost',g)}}
