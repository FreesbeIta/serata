/* =====================================================================
   Party 18+ — RUOTA DEL PECCATO
   Flusso: ruotaStart → ruotaP (ruota 1: vittima) → ruotaSpinP
           → ruotaA (ruota 2: destino) → ruotaSpinA → ruotaRes
           → ruotaDone / ruotaRefuse → ruotaP
   Le ruote sono SVG generati al volo; la rotazione è una transizione CSS.
   ===================================================================== */

const ruotaTop=()=>({title:'Ruota del peccato',help:'ruota'});

/* items: [{l: etichetta, h: tinta, emoji: bool}]. Spicchio i = da i*seg a (i+1)*seg gradi, partendo dall'alto in senso orario */
function wheelSVG(items,id){
  const n=items.length,seg=360/n,R=100;let s='';
  items.forEach((it,i)=>{
    const a0=(i*seg-90)*Math.PI/180,a1=((i+1)*seg-90)*Math.PI/180;
    s+=`<path d="M0 0L${(R*Math.cos(a0)).toFixed(2)} ${(R*Math.sin(a0)).toFixed(2)}A${R} ${R} 0 ${seg>180?1:0} 1 ${(R*Math.cos(a1)).toFixed(2)} ${(R*Math.sin(a1)).toFixed(2)}Z" fill="hsl(${it.h},72%,${i%2?46:56}%)" stroke="#100c1f" stroke-width="1.2"/>`;
    const ang=(i+.5)*seg-90;
    const fs=it.emoji?19:(n<=4?13:n<=6?11:n<=8?9.5:8);
    const tr=it.emoji?`rotate(${ang.toFixed(1)}) translate(72 0) rotate(90)`:`rotate(${ang.toFixed(1)}) translate(60 0)`;
    s+=`<text transform="${tr}" text-anchor="middle" dominant-baseline="central" font-size="${fs}" font-weight="700" fill="#fff" font-family="Fredoka,sans-serif">${esc(it.l)}</text>`;
  });
  return `<svg viewBox="-100 -100 200 200" class="wheel" id="${id}" style="transform:rotate(${G.rots[id]||0}deg)">${s}</svg>`;
}
/* Fa girare la ruota e la ferma al centro dello spicchio "target" (con un po' di casualità) */
function spinWheel(id,n,target,done){
  const el=document.getElementById(id),seg=360/n,cur=G.rots[id]||0;
  const R=Math.ceil(cur/360)*360+360*5+(360-(target+.5)*seg)+(Math.random()-.5)*seg*.6;
  G.rots[id]=R;el.style.transform=`rotate(${R}deg)`;
  let iv=45,t=0;const tk=()=>{beep(1100,.02,.07);t+=iv;iv*=1.09;if(t<3900)TK=setTimeout(tk,iv)};tk();
  TB=setTimeout(()=>{vib(30);done()},4300);
}
function wheelBox(svg,hub){return `<div class="wheel-wrap"><div class="pin"></div>${svg}<div class="hub">${hub}</div></div>`}

function ruotaStart(){G={names:S.players.slice(),rots:{},round:0};ruotaP()}
function ruotaP(){
  stopAll();INGAME=true;G.round++;G.busy=false;
  const items=G.names.map(n=>({l:n.length>10?n.slice(0,9)+'…':n,h:hue(n)}));
  screen({top:ruotaTop(),body:`<div class="center"><p class="kicker">Giro ${G.round} · Ruota 1 di 2</p><h1>Chi è la <span>vittima</span>?</h1><p class="sub">Gira la ruota: sceglie a chi tocca.</p></div>
   ${wheelBox(wheelSVG(items,'wp'),'😈')}<div id="res" class="center res"></div>`,
   foot:`<button class="btn big" id="sp" onclick="ruotaSpinP()">🎡 Gira la ruota</button>`});
}
function ruotaSpinP(){
  if(G.busy)return;G.busy=true;$('#sp').disabled=true;$('#res').innerHTML='<p class="muted">Gira, gira…</p>';
  G.v=Math.floor(Math.random()*G.names.length);
  spinWheel('wp',G.names.length,G.v,()=>{
    const n=G.names[G.v];stat('victim',n);$('#res').innerHTML=`<p class="muted" style="margin:0">La vittima è</p><div class="name">${esc(n)}</div>`;
    const b=$('#sp');b.disabled=false;b.textContent='Passa il telefono a '+n+' →';b.onclick=ruotaA;G.busy=false;tune([523,784]);
  });
}
function ruotaA(){
  const n=G.names[G.v];G.busy=false;
  const items=WHEEL.map((a,i)=>({l:a.e,h:(i*30+330)%360,emoji:true}));
  screen({top:ruotaTop(),body:`<div class="center"><p class="kicker">Giro ${G.round} · Ruota 2 di 2</p><h1>Il destino di <span>${esc(n)}</span></h1><p class="sub">${esc(n)}, gira la ruota e accetta quello che esce.</p></div>
   ${wheelBox(wheelSVG(items,'wa'),'🎲')}<div id="res" class="center res"></div>`,
   foot:`<button class="btn big" id="sp" onclick="ruotaSpinA()">🎲 Gira il destino</button>`});
}
function ruotaSpinA(){if(G.busy)return;G.busy=true;$('#sp').disabled=true;G.a=Math.floor(Math.random()*WHEEL.length);spinWheel('wa',WHEEL.length,G.a,ruotaRes)}
function ruotaRes(){
  const a=WHEEL[G.a],n=G.names[G.v];
  const extra=a.card?`<div class="tcard ${a.card=='o'?'bad':''}"><p>${fillH(drawC(a.card=='o'?'obb':'ver'),[G.v])}</p></div>`:'';
  screen({top:ruotaTop(),body:`<div class="center"><p class="kicker">${esc(n)}</p><div class="logo xl">${a.e}</div><h1>${a.t}</h1></div>
   <div class="say">${fillH(a.d,[G.v])}</div>${extra}`,
   foot:`<button class="btn big" onclick="ruotaDone()">✅ Fatto, nuova vittima</button>${a.noRefuse?'':'<button class="btn sec" onclick="ruotaRefuse()">🍺 Rifiuto e bevo due sorsi</button>'}`});
  if(a.dr=='all'||a.t=='Salvo')confetti();
}
function ruotaDone(){
  const a=WHEEL[G.a],n=G.names[G.v];
  if(a.dr=='all'){G.names.forEach((m,i)=>{if(i!==G.v)drink(m)});toast('🍺 Tutti bevono tranne '+n)}
  else if(a.dr){drink(n,a.dr);toast('🍺 Segnato a '+n)}
  if(a.card)stat(a.card=='o'?'brave':'honest',n);
  ruotaAfter();
}
function ruotaRefuse(){const n=G.names[G.v];drink(n,2);stat('ref',n);toast('🍺🍺 '+n+' beve due sorsi');ruotaAfter()}
function ruotaAfter(){if(serStep())return;ruotaP()}
