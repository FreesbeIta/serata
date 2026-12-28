/* =====================================================================
   🗡️ SOTTERRANEI — musica generata al momento, senza file
   Cambia da sola: calma, lotta, boss, incubo. Ogni ambiente ha la sua
   scala e i suoi accordi. Il motivo di Nora torna negli incubi.
   Va avanti dal ciclo di gioco: se il gioco si ferma, tace.
   ===================================================================== */
const DMZ=[{r:50,s:[0,2,3,5,7,8,10],c:[0,5,3,4]},{r:45,s:[0,2,3,5,7,9,10],c:[0,3,6,4]},{r:52,s:[0,1,3,5,7,8,10],c:[0,1,5,0]},{r:48,s:[0,2,3,5,7,8,11],c:[0,5,4,4]},{r:42,s:[0,1,3,5,6,8,10],c:[0,3,1,5]}];
const DMN=[0,2,4,3,1,2,0]; // Nora
const DMB={calma:78,lotta:116,boss:138,incubo:58};
const dMf=(Z,d,o)=>{const S=DMZ[Z],n=S.s.length,k=((d%n)+n)%n;return 440*Math.pow(2,(S.r+S.s[k]+12*(Math.floor(d/n)+(o||0))-69)/12)};
function dunMusBus(a){if(a._mb)return a._mb;const g=a.createGain(),f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=3000;f.Q.value=.4;g.gain.value=.5;f.connect(g);g.connect(a.destination);return a._mb={g,f}}
function dunMN(a,B,t,f,d,v,ty,at){const o=a.createOscillator(),g=a.createGain();o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+(at||.01));g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(B.f);o.start(t);o.stop(t+d+.03)}
function dunMDr(a,B,t,k,v){if(k=='k'){const o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(46,t+.11);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.17);o.connect(g);g.connect(B.g);o.start(t);o.stop(t+.2);return}
  if(!DNB)dunNoise(.02,900,800,.0002);if(!DNB)return;const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain(),d=k=='h'?.045:.14;s.buffer=DNB;f.type=k=='h'?'highpass':'bandpass';f.frequency.value=k=='h'?6500:1700;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(g);g.connect(B.g);s.start(t,Math.random()*.3);s.stop(t+d+.02)}
const dunMood=D=>D.inc&&!D.inc.end?'incubo':D.boss&&!D.clear?'boss':D.clear||DPEACE[D.kind]?'calma':'lotta';
function dunMStep(a,B,D,t,L){const m=D.mu,Z=dZi(D),i=m.i%16,bar=Math.floor(m.i/16),c=DMZ[Z].c[bar%4],md=m.k,k=(d,o)=>dMf(Z,c+d,o),r=Math.random;
  if(md=='incubo'){if(i==0){dunMN(a,B,t,dMf(Z,0,-1),L*17,.09,'triangle',1.2);dunMN(a,B,t,dMf(Z,0,-1)*1.012,L*17,.07,'triangle',1.6)}const q=m.i%32;if(q%4==0&&q/4<DMN.length){const f=dMf(Z,DMN[q/4],2)*(1+(r()-.5)*.008);dunMN(a,B,t,f,1.5,.07,'sine',.004);dunMN(a,B,t,f*3,.5,.016,'sine',.004)}return}
  if(i==0)for(const d of [0,2,4])dunMN(a,B,t,k(d,md=='boss'?0:1),L*17,md=='calma'?.05:.03,md=='boss'?'sawtooth':'triangle',md=='calma'?.7:.1);
  if(md=='calma'){if(i==0)dunMN(a,B,t,k(0,-1),L*14,.1,'triangle',.05);if(i%2==0&&r()<.3)dunMN(a,B,t,k([0,2,4,6,7][Math.floor(r()*5)],2),1.1,.035,'sine',.005);return}
  const bs=md=='boss',bp=bs?'1011101110111011':'1001001010010010';if(bp[i]=='1')dunMN(a,B,t,k(bs&&i%8==6?1:0,-1),L*1.7,.13,'square',.006);
  if(bs?i%4==0:i==0||i==6||i==10)dunMDr(a,B,t,'k',.5);if(i==4||i==12)dunMDr(a,B,t,'s',.13);if(i%2==0)dunMDr(a,B,t,'h',i%4==2?.05:.025);
  if(r()<(bs?.6:.38))dunMN(a,B,t,k([0,2,4,7,4,2,6,4][(m.i*3)%8],2),.2,.03,bs?'sawtooth':'triangle',.004);
  if(bs&&bar%4==3&&i>=12)dunMDr(a,B,t,'s',.1)}
function dunMus(D){if(dunOp('nomus')||D.dead||typeof ac!='function')return;const a=ac();if(!a||a.state!='running')return;try{const B=dunMusBus(a),n=a.currentTime,k=dunMood(D);
  if(!D.mu)D.mu={i:0,t:n+.1,k};const m=D.mu;if(m.k!=k&&m.i%4==0){m.k=k;m.i=0}
  const cut=D.pause?420:k=='calma'?1900:k=='incubo'?2600:3600,v=k=='calma'?1.15:k=='incubo'?1.35:1;if(m.c!==cut){m.c=cut;B.f.frequency.setTargetAtTime(cut,n,.25);B.g.gain.setTargetAtTime(D.pause?v*.55:v,n,.3)}
  if(m.t<n-.3)m.t=n+.05;const L=15/DMB[m.k];let g=0;while(m.t<n+.16&&g++<8){dunMStep(a,B,D,m.t,L);m.t+=L;m.i++}}catch(e){}}
