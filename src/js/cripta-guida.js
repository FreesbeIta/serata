/* =====================================================================
   🗡️ SOTTERRANEI — primi passi e aiuti al movimento
   M.tt: 0 muoversi, 1 colpire, 2 caricato, 3 magia, 4 scatto, 5 abilità, 6 finito
   ===================================================================== */
const dTutOn=D=>!!D.meta&&D.meta.tt!=null&&D.meta.tt<6;
function dunTut(D,dt){const M=D.meta,P=D.p;if(!M||DMUTE)return;if(D.kind=='fuga'&&!D.clear||D.ms&&D.ms.k=='fuga'){D.tip=null;return}if(M.tt==null)M.tt=(M.best||0)>=3?D.man?1:6:0;if(M.tt>=6){if(D.man&&!M.tdx){if(D.nda>0){M.tdx=1;D.tip=null;dunSfx('co')}else{D.tip=null;if(D.en.some(e=>!e.dead&&!(e.sp>0)&&Math.hypot(e.x-P.x,e.y-P.y)<240)&&(D.tdt=(D.tdt||0)+dt)<14)D.tip=['Scatta e subito ⚔️:','attacco in corsa','dd'];else if(D.tdt>=14)M.tdx=1}}return}const s=M.tt,near=r=>D.en.some(e=>!e.dead&&e.sp<=0&&Math.hypot(e.x-P.x,e.y-P.y)<r),next=()=>{M.tt=s==2&&(M.best||0)>=3?6:s+1;D.tu=null;D.tip=null;dunSfx('co')};
  const u=D.tu||(D.tu={x:P.x,y:P.y,m:0,k:D.kills,did:P.did,sc:P.scd,w:0,nh:D.nh||0});u.w+=dt;D.tip=null;
  if(s==0){u.m+=Math.hypot(P.x-u.x,P.y-u.y);u.x=P.x;u.y=P.y;D.tip=[dunOp('man')?'Trascina il pollice a destra per muoverti':'Trascina il pollice a sinistra per muoverti'];if(u.m>70)next()}
  else if(s==1){D.tip=D.man?['Avvicinati e tieni premuto','⚔️','da']:['Vai vicino: colpisci da solo'];if(D.kills>u.k)next()}
  else if(s==2){if(!D.man||!(D.hv||[]).length||(D.nh||0)>u.nh)return next();if(near(260))D.tip=['Cerchio pieno? Lascia ⚔️:','colpo caricato','da']}
  else if(s==3){if(!P.sp[0])return next();if(P.scd>u.sc+.5)return next();u.sc=P.scd;if(P.scd<=0&&near(230))D.tip=['La magia è pronta: tocca',DSP[P.sp[0]][0],'ds']}
  else if(s==4){if(P.did>u.did)return next();if(near(190)||u.w>25)D.tip=['Per schivare tocca',(DSC[P.sc]||DSC.ombra)[1],'dd']}
  else if(s==5){if(P.ult<.3&&u.ok)return next();if(P.ult>=1){u.ok=1;if(near(300))D.tip=['Colpo speciale carico: tocca','Abilità','du']}}}
function dunTipDraw(x,D,V){const t=D.tip,b=t?t[2]||'':'';if(D.tipb!==b&&typeof document!='undefined'){D.tipb=b;for(const i of ['ds','dd','du','da']){const q=document.getElementById(i);if(q)q.classList.toggle('tip',i==b)}}if(!t||D.dead||D.foc)return;const s=t[0]+(t[1]?' '+t[1]:'');x.textAlign='center';x.textBaseline='middle';x.font='700 15px Fredoka,system-ui';const w=Math.min(VW-16,x.measureText(s).width+30),y=D.F?WT+78:V*.27;x.fillStyle='rgba(255,201,51,.96)';dunRR(x,VW/2-w/2,y-17,w,34,17);x.fill();x.fillStyle='#201600';x.fillText(s,VW/2,y+1,w-18)}
/* spigoli: se spingi dritto contro un muro vicino al suo bordo, l'eroe ci gira intorno */
function dunCorner(D,b,mx,my,dt){const P=D.p;if(!b||P.dash>0||D.fall>0)return;const v=P.spd*.8*dt,R=62,m=P.r+5,ok=(x,y)=>x>WM+P.r&&x<DW-WM-P.r&&y>WT+P.r-4&&y<D.H-WB-P.r&&!dunIn(x,y,D.obs,P.r-1);
  if(Math.abs(my)>.55&&Math.abs(mx)<.6&&P.x>b[0]-P.r&&P.x<b[0]+b[2]+P.r&&(my<0?P.y>b[1]+b[3]-2:P.y<b[1]+2)){const l=P.x-(b[0]-m),r=b[0]+b[2]+m-P.x,yy=P.y+Math.sign(my)*10,L=l<R&&ok(b[0]-m,yy),Q=r<R&&ok(b[0]+b[2]+m,yy);if(L||Q)P.x+=(L&&Q?(mx?Math.sign(mx):l<r?-1:1):L?-1:1)*v}
  else if(Math.abs(mx)>.55&&Math.abs(my)<.6&&P.y>b[1]-P.r&&P.y<b[1]+b[3]+P.r&&(mx<0?P.x>b[0]+b[2]-2:P.x<b[0]+2)){const l=P.y-(b[1]-m),r=b[1]+b[3]+m-P.y,xx=P.x+Math.sign(mx)*10,L=l<R&&ok(xx,b[1]-m),Q=r<R&&ok(xx,b[1]+b[3]+m);if(L||Q)P.y+=(L&&Q?(my?Math.sign(my):l<r?-1:1):L?-1:1)*v}}
/* qualità automatica: prima via le sfumature, poi meno risoluzione; se abbassare non serve (es. risparmio energetico a 30 fps) torna indietro */
let DRES=1,dQst={n:0,s:0,p:0,stop:false};
function dunRes(D,k){DRES=k;const c=D.cx&&D.cx.canvas;if(!c||!D.s1)return;c.width=Math.round(VW*D.s1*k);c.height=Math.round(dFh(D)*D.s1*k);D.s=D.s1*k}
function dunQual(D,ms){const q=dQst;if(q.stop||D.pause||D.dead)return;q.n++;q.s+=Math.min(100,ms);if(q.n<110)return;const a=q.s/q.n;q.n=q.s=0;
  if(q.p){if(a>q.p*.9){dunRes(D,q.k);q.stop=true;return}q.p=0}
  if(a>23){if(!DLOW){DLOW=true;return}if(DRES>.6){q.p=a;q.k=DRES;dunRes(D,DRES>.8?.76:.58)}else q.stop=true}}
