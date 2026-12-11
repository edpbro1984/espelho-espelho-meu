/* =====================================================================
   ESPELHO, ESPELHO MEU — Oráculo interativo para TikTok LIVE
   Sem chave embutida: cada pessoa conecta com o próprio @, Euler Stream e Gemini.
   ===================================================================== */
'use strict';
const PFX='esp';
const $=id=>document.getElementById(id);
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
const rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),pick=a=>a[Math.floor(Math.random()*a.length)];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function toast(h,ms){const t=document.createElement('div');t.className='toast';t.innerHTML=h;const T=$('toasts');T.appendChild(t);while(T.children.length>3)T.firstChild.remove();
  setTimeout(()=>{t.style.opacity=0;setTimeout(()=>t.remove(),450);},ms||3200);}
function setStatus(t){const e=$('st');if(e)e.textContent=t;S.stTxt=t;paintStatus();}

/* ---------------- configurações (salvas só neste navegador) ---------------- */
const DEF={trig:'espelho, espelhinho, oráculo, oraculo',any:false,giftMode:'all',giftList:'Rose, Heart Me, Perfume, Finger Heart',giftMin:1,gift3:99,
  timer:30,hold:5,inv:0.35,qmax:40,som:true,vol:.9,voice:'nav',vName:'Kore',narr:'nav',narrV:'Kore',type:28,echo:true,mText:'',mTts:'',mLock:false,fv:'',fp:1.15,fr:1.03,ov:'',op:.92,or:.86,aura:'nevoa',auraV:.5,oneV:true};
const SET=Object.assign({},DEF,(()=>{try{return JSON.parse(localStorage.getItem(PFX+'-set')||'{}');}catch(_){return{};}})());
/* v17: duas vozes femininas do navegador (sem cota); Gemini voz fica opcional */
if(!SET.fem17){SET.fem17=true;SET.voice='nav';if(SET.narr==='gemini')SET.narr='nav';try{localStorage.setItem(PFX+'-set',JSON.stringify(SET));}catch(_){}}
function saveSet(){try{localStorage.setItem(PFX+'-set',JSON.stringify(SET));}catch(_){}}
function getCred(){try{return JSON.parse(localStorage.getItem(PFX+'-cred')||'{}');}catch(_){return{};}}
function putCred(c){try{localStorage.setItem(PFX+'-cred',JSON.stringify(c));}catch(_){}}

/* ---------------- estado ---------------- */
const S={live:false,test:false,sim:false,started:false,queue:[],cur:null,phase:'idle',auto:false,autoT:0,
  gKey:'',textCool:0,ttsCool:0,gemOK:null,stTxt:'',fog:{spd:.25,tint:0,tintT:0},timer:null,skip:false,ctaI:0};

/* =====================================================================
   PALCO: preenche a altura (9:16), corta só as laterais escuras
   ===================================================================== */
const IMG_W=768,IMG_H=1376;let SW=0,SH=0,SC=1;
function layout(){const iw=innerWidth,ih=innerHeight;SH=ih;SW=ih*IMG_W/IMG_H;
  if(SW<iw&&iw/ih>0.75){/* tela larga (PC/OBS): mantém 9:16 no centro */}
  const st=$('stage');st.style.width=SW+'px';st.style.height=SH+'px';SC=SW/IMG_W;
  const vis=Math.min(SW,iw),ui=$('ui');ui.style.left=((SW-vis)/2)+'px';ui.style.width=vis+'px';ui.style.setProperty('--uw',vis+'px');
  const dpr=Math.min(2,devicePixelRatio||1),fx=$('fx');fx.width=Math.round(SW*dpr);fx.height=Math.round(SH*dpr);FX.dpr=dpr;
  const g=$('glass'),fc=$('fog'),r=g.getBoundingClientRect();fc.width=Math.max(60,Math.round(SW*.4206*Math.min(dpr,1.5)/1.5));fc.height=Math.round(fc.width*(.3343*IMG_H)/(.4206*IMG_W));}
addEventListener('resize',()=>{layout();fitRefl();});

/* =====================================================================
   EFEITOS: velas, incenso, areia da ampulheta, poeira dourada
   (coordenadas medidas na arte 768×1376)
   ===================================================================== */
const FLAMES=[[140,603],[70,644],[205,643],[572,645],[640,611],[707,645],[468,636],[506,622]];
const INCENSE=[462,948],HOUR=[528,915],MIRROR=[386.5,525,162,230];
const FX={dpr:1,smoke:[],dust:[],spark:[],sand:[],t:0};
for(let i=0;i<34;i++)FX.dust.push({x:rnd(0,IMG_W),y:rnd(0,IMG_H),vx:rnd(-4,4),vy:rnd(-6,-1),s:rnd(.6,1.8),a:rnd(.15,.5),p:rnd(0,6)});
const IDLE_TXT=['Espelho, espelho meu…','Faça sua pergunta no chat','Amor · Trabalho · Estudos','O espelho está ouvindo…','Qual é a sua dúvida hoje?'];
FX.orb=[];for(let i=0;i<18;i++)FX.orb.push({an:i/18*6.283,sp:rnd(.25,.45),s:rnd(1,2.4),ph:rnd(0,6)});
function idleFX(c,t,dt){const [cx,cy,rx,ry]=MIRROR;
  c.save();c.beginPath();c.ellipse(cx,cy,rx*.97,ry*.97,0,0,7);c.clip();
  // névoa: 4 manchas de luz que circulam dentro do espelho
  const cols=['90,200,255','170,110,255','70,224,168','255,180,90'];
  for(let i=0;i<4;i++){const a=t*(.35+i*.09)+i*1.57,bx=cx+Math.cos(a)*rx*.45,by=cy+Math.sin(a*1.3+i)*ry*.45,R=rx*(.7+.15*Math.sin(t*.8+i));
    const g=c.createRadialGradient(bx,by,0,bx,by,R);g.addColorStop(0,`rgba(${cols[i]},${.30+.10*Math.sin(t*1.7+i)})`);g.addColorStop(1,`rgba(${cols[i]},0)`);c.fillStyle=g;c.fillRect(cx-rx,cy-ry,rx*2,ry*2);}
  // espiral girando no centro
  c.lineWidth=2.2;for(let k=0;k<3;k++){c.beginPath();for(let j=0;j<=60;j++){const u=j/60,an=t*.9+k*2.094+u*5,r=u*rx*.75;const px=cx+Math.cos(an)*r,py=cy+Math.sin(an)*r*ry/rx;j?c.lineTo(px,py):c.moveTo(px,py);}
    c.strokeStyle=`rgba(200,230,255,${.22+.10*Math.sin(t*2+k)})`;c.stroke();}
  // convite trocando a cada 4 s
  const n=(((Math.floor(t/4)%IDLE_TXT.length)+IDLE_TXT.length)%IDLE_TXT.length)||0,f=(t%4)/4,al=Math.min(1,f*5,(1-f)*5);
  c.globalCompositeOperation='source-over';c.textAlign='center';c.textBaseline='middle';
  const fs=Math.round(rx*.19);c.font=`italic 600 ${fs}px Georgia, serif`;c.shadowColor='rgba(120,220,255,.9)';c.shadowBlur=18;
  c.fillStyle=`rgba(255,255,255,${al})`;const sc=1+.04*Math.sin(t*2);c.translate(cx,cy+ry*.05);c.scale(sc,sc);
  const words=String((window.HORO&&HORO.on&&HORO.cap)||IDLE_TXT[n]).split(' ');let lines=[''];for(const w of words){const tl=(lines[lines.length-1]+' '+w).trim();if(c.measureText(tl).width>rx*1.6&&lines[lines.length-1])lines.push(w);else lines[lines.length-1]=tl;}
  lines.forEach((l,i)=>c.fillText(l,0,(i-(lines.length-1)/2)*fs*1.25));
  c.restore();c.globalCompositeOperation='lighter';
  // faíscas circulando a moldura
  for(const o of FX.orb){o.an+=o.sp*dt;const px=cx+Math.cos(o.an)*rx*1.04,py=cy+Math.sin(o.an)*ry*1.03,a=.5+.5*Math.sin(t*3+o.ph);
    const g=c.createRadialGradient(px,py,0,px,py,o.s*8);g.addColorStop(0,`rgba(255,240,200,${a})`);g.addColorStop(1,'rgba(255,200,120,0)');c.fillStyle=g;c.beginPath();c.arc(px,py,o.s*8,0,7);c.fill();}
  // moldura respirando
  const gl=.2+.12*Math.sin(t*1.5);const g=c.createRadialGradient(cx,cy,rx*.85,cx,cy,rx*1.3);g.addColorStop(0,'rgba(120,200,255,0)');g.addColorStop(.6,`rgba(120,200,255,${gl})`);g.addColorStop(1,'rgba(120,200,255,0)');
  c.fillStyle=g;c.fillRect(cx-rx*1.5,cy-ry*1.4,rx*3,ry*2.8);}
function fxStep(dt){const c=$('fx').getContext('2d'),k=SC*FX.dpr;FX.t+=dt;const t=FX.t;
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,c.canvas.width,c.canvas.height);c.setTransform(k,0,0,k,0,0);c.globalCompositeOperation='lighter';
  // velas: halo que respira + núcleo tremulante
  FLAMES.forEach((f,i)=>{const fl=.75+.18*Math.sin(t*9.3+i*1.7)+.1*Math.sin(t*23+i*3.1)+.06*(Math.random()-.5);const small=i>=6;
    const R=(small?26:70)*fl;let g=c.createRadialGradient(f[0],f[1],0,f[0],f[1],R);
    g.addColorStop(0,`rgba(255,190,90,${(small?.22:.32)*fl})`);g.addColorStop(.35,`rgba(255,140,40,${(small?.08:.12)*fl})`);g.addColorStop(1,'rgba(255,120,20,0)');
    c.fillStyle=g;c.beginPath();c.arc(f[0],f[1],R,0,7);c.fill();
    const cy=f[1]-2+Math.sin(t*13+i)*0.8;g=c.createRadialGradient(f[0],cy,0,f[0],cy,small?4:7);g.addColorStop(0,`rgba(255,245,210,${.55*fl})`);g.addColorStop(1,'rgba(255,200,120,0)');
    c.fillStyle=g;c.beginPath();c.ellipse(f[0]+Math.sin(t*7+i)*.7,cy,small?2.5:4,small?5:9,0,0,7);c.fill();});
  // brilho do espelho conforme estado
  const ph=S.phase;if(ph!=='idle'){const a=ph==='invoke'?.22+.08*Math.sin(t*4):ph==='reveal'?.16:.1;const col=S.cur&&S.cur.vip?'255,207,90':'70,224,168';
    const g=c.createRadialGradient(MIRROR[0],MIRROR[1],MIRROR[2]*.6,MIRROR[0],MIRROR[1],MIRROR[3]*1.25);g.addColorStop(0,`rgba(${col},0)`);g.addColorStop(.75,`rgba(${col},${a})`);g.addColorStop(1,`rgba(${col},0)`);
    c.fillStyle=g;c.fillRect(MIRROR[0]-MIRROR[2]*1.6,MIRROR[1]-MIRROR[3]*1.4,MIRROR[2]*3.2,MIRROR[3]*2.8);}
  // modo espera: o espelho fica vivo (névoa girando, faíscas na moldura e convites trocando)
  if(ph==='idle')idleFX(c,t,dt);
  // fumaça do incenso
  if(Math.random()<dt*14)FX.smoke.push({x:INCENSE[0]+rnd(-1,1),y:INCENSE[1],vx:rnd(-3,3),vy:rnd(-26,-18),r:rnd(2,4),a:rnd(.05,.09),l:0,L:rnd(4,7),w:rnd(0,6)});
  c.globalCompositeOperation='source-over';
  for(let i=FX.smoke.length-1;i>=0;i--){const p=FX.smoke[i];p.l+=dt;if(p.l>p.L){FX.smoke.splice(i,1);continue;}
    p.x+=(p.vx+Math.sin(p.l*1.6+p.w)*9)*dt;p.y+=p.vy*dt;p.r+=dt*5.5;const a=p.a*Math.sin(Math.PI*p.l/p.L);
    const g=c.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r);g.addColorStop(0,`rgba(220,215,230,${a})`);g.addColorStop(1,'rgba(220,215,230,0)');c.fillStyle=g;c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.fill();}
  c.globalCompositeOperation='lighter';
  // areia escorrendo (enquanto a ampulheta conta)
  if(S.timer){const x=HOUR[0];c.strokeStyle=`rgba(255,214,120,${.55+.2*Math.sin(t*20)})`;c.lineWidth=1.3;c.beginPath();c.moveTo(x,HOUR[1]-6);c.lineTo(x,HOUR[1]+30);c.stroke();
    if(Math.random()<dt*40)FX.sand.push({x:x+rnd(-1,1),y:HOUR[1],vy:rnd(40,60),l:0});}
  for(let i=FX.sand.length-1;i>=0;i--){const p=FX.sand[i];p.l+=dt;p.y+=p.vy*dt;if(p.y>HOUR[1]+33){FX.sand.splice(i,1);continue;}c.fillStyle='rgba(255,230,150,.9)';c.fillRect(p.x,p.y,1.2,1.2);}
  // poeira dourada no ar
  for(const p of FX.dust){p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.y<-5){p.y=IMG_H+5;p.x=rnd(0,IMG_W);}if(p.x<-5)p.x=IMG_W+5;if(p.x>IMG_W+5)p.x=-5;
    const a=p.a*(.6+.4*Math.sin(t*1.7+p.p));c.fillStyle=`rgba(255,220,150,${a})`;c.beginPath();c.arc(p.x,p.y,p.s,0,7);c.fill();}
  // faíscas em espiral na invocação
  if(ph==='invoke'||ph==='enter')for(let n=0;n<(ph==='invoke'?3:1);n++)if(Math.random()<dt*30){const an=rnd(0,6.283);FX.spark.push({an,rr:1.05,l:0,L:rnd(1.2,2.2),s:rnd(.8,2)});}
  for(let i=FX.spark.length-1;i>=0;i--){const p=FX.spark[i];p.l+=dt;if(p.l>p.L){FX.spark.splice(i,1);continue;}p.an+=dt*1.6;p.rr-=dt*.35;
    const x=MIRROR[0]+Math.cos(p.an)*MIRROR[2]*p.rr,y=MIRROR[1]+Math.sin(p.an)*MIRROR[3]*p.rr,a=Math.sin(Math.PI*p.l/p.L);
    const col=S.cur&&S.cur.vip?'255,215,110':'140,255,210';c.fillStyle=`rgba(${col},${a})`;c.beginPath();c.arc(x,y,p.s,0,7);c.fill();}
  c.globalCompositeOperation='source-over';}

/* névoa dentro do vidro: gira devagar no repouso, agita quando alguém entra */
const FOG=[];for(let i=0;i<9;i++)FOG.push({a:rnd(0,6.28),r:rnd(.1,.42),s:rnd(.5,1.4)*(Math.random()<.5?-1:1),z:rnd(.25,.55),h:i%3});
function fogStep(dt){const cv=$('fog'),c=cv.getContext('2d'),W=cv.width,H=cv.height;const F=S.fog;
  const tgt=S.phase==='idle'?.22:S.phase==='enter'?.7:S.phase==='invoke'?2.2:S.phase==='reveal'?.45:.3;F.spd+=(tgt-F.spd)*Math.min(1,dt*1.5);
  c.globalCompositeOperation='source-over';c.fillStyle='rgba(6,10,14,.35)';c.fillRect(0,0,W,H);
  c.globalCompositeOperation='lighter';const vip=S.cur&&S.cur.vip;
  const pal=S.phase==='idle'?['60,90,110','70,60,110','40,80,80']:vip?['200,150,60','150,110,50','90,70,40']:['50,170,130','60,110,150','120,90,170'];
  for(const b of FOG){b.a+=b.s*F.spd*dt*.6;const x=W/2+Math.cos(b.a)*W*b.r,y=H/2+Math.sin(b.a*1.3)*H*b.r*.8,R=W*b.z;
    const g=c.createRadialGradient(x,y,0,x,y,R);const al=S.phase==='idle'?.05:.08;g.addColorStop(0,`rgba(${pal[b.h]},${al})`);g.addColorStop(1,`rgba(${pal[b.h]},0)`);c.fillStyle=g;c.fillRect(x-R,y-R,R*2,R*2);}
  // reflexo diagonal de vidro
  c.globalCompositeOperation='source-over';const t=performance.now()/1000;const gx=((t*.04)%1.6-.3)*W;
  const g=c.createLinearGradient(gx-W*.25,0,gx+W*.25,H);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,240,220,.035)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,W,H);}

/* =====================================================================
   SOM: efeitos sintetizados (sem música contínua) + voz do oráculo
   ===================================================================== */
let AC=null,MG=null,REV=null;
let ttsPrimed=false;function primeTTS(){if(ttsPrimed)return;ttsPrimed=true;try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;u.lang='pt-BR';speechSynthesis.speak(u);pickVoice();pickFem();}catch(_){}}
function audioUnlock(){primeTTS();try{if(!AC){AC=new (window.AudioContext||window.webkitAudioContext)();MG=AC.createGain();MG.connect(AC.destination);
  REV=AC.createConvolver();const len=AC.sampleRate*3.2,b=AC.createBuffer(2,len,AC.sampleRate);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6);}
  REV.buffer=b;const rg=AC.createGain();rg.gain.value=.55;REV.connect(rg);rg.connect(MG);setVol();}
  if(AC.state==='suspended')AC.resume();}catch(_){}}
function setVol(){if(MG)MG.gain.value=SET.som?SET.vol:0;$('volB').textContent=SET.som?'🔊':'🔇';}
function tone(f,t0,dur,vol,type,rev){if(!AC||!SET.som)return;const o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.value=f;
  g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(vol,t0+.015);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);o.connect(g);g.connect(MG);if(rev!==false)g.connect(REV);o.start(t0);o.stop(t0+dur+.05);}
function sfx(kind){if(!AC||!SET.som)return;const t=AC.currentTime;
  if(kind==='chime'){[[1318.5,0],[1567.98,.09],[1975.5,.18],[2637,.3]].forEach(([f,d])=>{tone(f,t+d,2.2,.07);tone(f*2.01,t+d,1.2,.018);});}
  else if(kind==='vip'){[784,987.8,1174.7,1568,1975.5,2349.3].forEach((f,i)=>{tone(f,t+i*.07,2.4,.07);tone(f*1.5,t+i*.07,1.4,.02);});tone(196,t,3,.08,'triangle');}
  else if(kind==='whoosh'){const n=AC.createBufferSource(),len=AC.sampleRate*1.6,b=AC.createBuffer(1,len,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;n.buffer=b;
    const f=AC.createBiquadFilter();f.type='bandpass';f.Q.value=1.4;f.frequency.setValueAtTime(300,t);f.frequency.exponentialRampToValueAtTime(2600,t+.9);f.frequency.exponentialRampToValueAtTime(500,t+1.5);
    const g=AC.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.22,t+.5);g.gain.linearRampToValueAtTime(0,t+1.5);n.connect(f);f.connect(g);g.connect(MG);g.connect(REV);n.start(t);n.stop(t+1.6);}
  else if(kind==='reveal'){tone(98,t,4,.14,'sine');tone(196.5,t,3.2,.07,'sine');tone(294,t,2.6,.04);[523.25,659.25,783.99,1046.5].forEach((f,i)=>tone(f,t+.05+i*.04,2.8,.04));}
  else if(kind==='tick'){tone(2200,t,.08,.03,'square',false);}
  else if(kind==='drop'){tone(880,t,.5,.05);tone(1320,t+.08,.5,.03);}}

/* voz: toca o áudio do Gemini (WAV ou PCM 16-bit) com eco místico opcional */
let curSrc=null;
function stopVoice(){try{curSrc&&curSrc.stop();}catch(_){}curSrc=null;try{speechSynthesis.cancel();}catch(_){}}
function b64bytes(b){const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u;}
async function decodeVoice(b64,mime){audioUnlock();const u=b64bytes(b64);mime=(mime||'').toLowerCase();
  const isWav=/wav/.test(mime)||(u[0]===82&&u[1]===73&&u[2]===70&&u[3]===70);
  if(isWav){try{return await AC.decodeAudioData(u.buffer.slice(0));}catch(_){} }
  const rate=+((mime.match(/rate=(\d+)/)||[])[1])||24000,off=isWav?44:0,n=Math.floor((u.length-off)/2),buf=AC.createBuffer(1,n,rate),d=buf.getChannelData(0),dv=new DataView(u.buffer,off);
  for(let i=0;i<n;i++)d[i]=dv.getInt16(i*2,true)/32768;return buf;}
function playBuffer(buf){return new Promise(res=>{audioUnlock();const s=AC.createBufferSource();s.buffer=buf;const g=AC.createGain();g.gain.value=1.15;s.connect(g);g.connect(MG);
  if(SET.echo){const dl=AC.createDelay(1);dl.delayTime.value=.26;const fb=AC.createGain();fb.gain.value=.22;const w=AC.createGain();w.gain.value=.22;g.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(w);w.connect(MG);const rv=AC.createGain();rv.gain.value=.25;g.connect(rv);rv.connect(REV);}
  curSrc=s;s.onended=()=>{if(curSrc===s)curSrc=null;res();};s.start();});}
let ptVoice=null;
const FEM=/female|feminin|luciana|francisca|vit[oó]ria|maria|thalita|leila|camila|raquel|joana|catarina|-afs|-pte|-ptd|-pta/i,MASC=/male\b|masculin|daniel|ant[oô]nio|donato|fabio|humberto|julio|valerio|nicolau|-ptc|-ptb/i;
function byName(n){if(!n)return null;try{return speechSynthesis.getVoices().find(x=>x.name===n)||null;}catch(_){return null;}}
function ptVoices(){try{return speechSynthesis.getVoices().filter(x=>/^pt/i.test(x.lang));}catch(_){return[];}}
function pickVoice(){try{if(!fVoice)pickFem();const v=speechSynthesis.getVoices().filter(x=>/^pt/i.test(x.lang)&&!MASC.test(x.name)&&x!==fVoice);
  ptVoice=v.find(x=>/pt[-_]BR/i.test(x.lang)&&FEM.test(x.name))||v.find(x=>/pt[-_]BR/i.test(x.lang))||v.find(x=>/pt[-_]PT/i.test(x.lang)&&FEM.test(x.name))||fVoice||null;}catch(_){}}
try{speechSynthesis.onvoiceschanged=()=>{pickVoice();pickFem();};pickVoice();}catch(_){}
/* assistente: voz feminina que agradece e lê a pergunta */
let fVoice=null;function pickFem(){try{const v=speechSynthesis.getVoices().filter(x=>/^pt/i.test(x.lang));
  fVoice=v.find(x=>/pt[-_]BR/i.test(x.lang)&&FEM.test(x.name))||v.find(x=>/pt[-_]BR/i.test(x.lang)&&!MASC.test(x.name))||v.find(x=>/pt[-_]BR/i.test(x.lang))||v[0]||null;}catch(_){}}
function speakFem(text){if(SET.oneV!==false)return speakNav(text);return new Promise(res=>{try{if(!('speechSynthesis' in window)||!SET.som)return res(false);const was=speechSynthesis.speaking||speechSynthesis.pending;if(was)speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);
  if(!fVoice)pickFem();const fv=byName(SET.fv)||fVoice;if(fv)u.voice=fv;u.lang='pt-BR';u.rate=+SET.fr||1.03;u.pitch=+SET.fp||1.15;u.volume=Math.min(1,SET.vol+.1);
  let done=false;const end=()=>{if(!done){done=true;res(true);}};u.onend=end;u.onerror=end;setTimeout(end,text.length*90+3000);setTimeout(()=>{try{speechSynthesis.resume();speechSynthesis.speak(u);}catch(_){end();}},was?250:30);}catch(_){res(false);}});}
async function narrate(text){if(!SET.som||SET.narr==='off'||!text)return;
  if(SET.narr==='gemini'&&!S.sim&&S.gKey){try{const b=await Promise.race([geminiVoice(text,SET.narrV),sleep(6000).then(()=>null)]);if(b&&!S.skip)return playBuffer(b);}catch(err){console.warn('[espelho] assistente → navegador:',err.message);}}
  return speakFem(text);}
function narrQ(q){return String(q||'').replace(/\s+/g,' ').trim().slice(0,220);}
/* aura mística: a voz do navegador não passa pelo áudio da página, então o eco vira um véu de som em volta dela */
function aura(maxMs){const ty=SET.aura||'nevoa',lv=Math.max(0,Math.min(1,+SET.auraV));if(ty==='off'||!lv||!SET.som)return()=>{};audioUnlock();if(!AC)return()=>{};const t=AC.currentTime,out=AC.createGain();out.gain.setValueAtTime(0,t);out.gain.linearRampToValueAtTime(lv,t+1.2);out.connect(MG);out.connect(REV);
  const PADS={nevoa:[[110,'sine',.05],[164.8,'sine',.035],[220.6,'triangle',.012],[329.2,'sine',.01]],caverna:[[55,'sine',.07],[82.4,'sine',.05],[110.3,'triangle',.02]],cristal:[[880,'sine',.008],[1318.5,'sine',.006],[1760.4,'sine',.004]],sinos:[],templo:[[98,'sawtooth',.006],[146.8,'sine',.04],[196.2,'sine',.025]]};
  const BELLS={nevoa:[1318.5,1567.98,1975.5,2093,2637],sinos:[1046.5,1318.5,1567.98,2093,2637,3136],cristal:[2093,2637,3136,3520],caverna:[],templo:[392,523.25,587.3]};
  const pad=PADS[ty]||PADS.nevoa,bells=BELLS[ty]||[];
  const os=pad.map(([f,ty,v])=>{const o=AC.createOscillator(),g=AC.createGain(),l=AC.createOscillator(),lg=AC.createGain();o.type=ty;o.frequency.value=f;g.gain.value=v;
    l.frequency.value=.15+Math.random()*.2;lg.gain.value=v*.6;l.connect(lg);lg.connect(g.gain);o.connect(g);g.connect(out);o.start();l.start();return[o,l];});
  const iv=setInterval(()=>{if(!AC||!bells.length)return;const b=bells[Math.random()*bells.length|0];tone(b,AC.currentTime,2.6,.022*lv*2);tone(b*2.01,AC.currentTime,1.2,.006*lv*2);},ty==='sinos'?1100:1700);
  let off=false;const stop=()=>{if(off)return;off=true;clearInterval(iv);clearTimeout(cap);try{const n=AC.currentTime;out.gain.cancelScheduledValues(n);out.gain.setValueAtTime(out.gain.value,n);out.gain.linearRampToValueAtTime(0,n+1.4);os.forEach(([o,l])=>{o.stop(n+1.5);l.stop(n+1.5);});}catch(_){}};
  const cap=setTimeout(stop,Math.min(maxMs||20000,40000));return stop;}
function speakNav(text){return new Promise(res=>{try{if(!('speechSynthesis' in window)||!SET.som)return res(false);const was=speechSynthesis.speaking||speechSynthesis.pending;if(was)speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);
  if(!ptVoice)pickVoice();const ov=byName(SET.ov)||ptVoice;if(ov)u.voice=ov;u.lang='pt-BR';u.rate=+SET.or||.86;u.pitch=+SET.op||.92;const stopA=aura(text.length*85+2500);u.volume=Math.min(1,SET.vol+.1);
  let done=false;const end=()=>{if(!done){done=true;stopA();res(true);}};u.onend=end;u.onerror=end;setTimeout(end,text.length*95+4000);setTimeout(()=>{try{speechSynthesis.resume();speechSynthesis.speak(u);}catch(_){end();}},was?250:30);}catch(_){res(false);}});}

/* =====================================================================
   GEMINI: leitura (texto) e voz (TTS) com a chave do próprio usuário
   ===================================================================== */
const GAPI='https://generativelanguage.googleapis.com/v1beta/';
const SYS='Você é um oráculo sério, sábio e respeitoso que responde através de um espelho místico e das cartas do tarô. Responda EXCLUSIVAMENTE à pergunta feita pelo consulente, cruzando o significado real da carta sorteada com a dúvida específica dele (seja amor, faculdade, trabalho, saúde, decisão ou financeiro). Nunca fuja do assunto, nunca use tom de deboche ou piada, e nunca dê respostas genéricas. Fale diretamente com a pessoa pelo primeiro nome, mencione a carta sorteada e entregue uma orientação clara, acolhedora e direta em no máximo 2 frases curtas.';
function fetchT(url,opt,ms){const ac=new AbortController();const t=setTimeout(()=>ac.abort(),ms||20000);return fetch(url,Object.assign({},opt,{signal:ac.signal})).finally(()=>clearTimeout(t));}
async function gErr(r){let m='';try{const j=await r.json();m=(j.error&&j.error.message)||'';}catch(_){}const e=new Error('HTTP '+r.status+(m?': '+m.slice(0,140):''));e.status=r.status;return e;}
function verOf(n){const m=n.match(/gemini-(\d+(?:\.\d+)?)/);return m?parseFloat(m[1]):0;}
async function detectModels(key,force){
  const r=await fetchT(GAPI+'models?pageSize=1000&key='+encodeURIComponent(key),{},15000);if(!r.ok)throw await gErr(r);
  const j=await r.json(),L=(j.models||[]).filter(m=>(m.supportedGenerationMethods||[]).includes('generateContent')).map(m=>m.name.replace(/^models\//,''));
  const txt=L.filter(n=>/gemini/.test(n)&&/flash/.test(n)&&!/tts|image|live|audio|embed|robot|computer|exp|vision|learn/.test(n));
  const tts=L.filter(n=>/tts/.test(n));
  const score=(n,liteBad)=>verOf(n)*10-(/preview/.test(n)?1:0)-(liteBad&&/lite/.test(n)?3:0)-(/\d{3,}$/.test(n)?.5:0);
  const tScore=n=>score(n,false)+(/lite/.test(n)?100:0);/* texto: Flash-Lite primeiro (cota diária muito maior) */txt.sort((a,b)=>tScore(b)-tScore(a));tts.sort((a,b)=>score(b,true)-score(a,true));
  if(!SET.mLock||force){if(txt[0])SET.mText=txt[0];if(tts[0])SET.mTts=tts[0];saveSet();syncCfg();}
  return{txt:txt[0]||'',tts:tts[0]||'',n:L.length};}
function textModel(){return SET.mText||'gemini-2.5-flash-lite';}
function ttsModel(){return SET.mTts||'gemini-2.5-flash-preview-tts';}
async function geminiText(entry,draw){const key=S.gKey;if(!key)throw new Error('sem chave');if(Date.now()<S.textCool)throw new Error('cota (aguardando)');
  const first=firstName(entry.name);const pos=draw.length>1?['situação','desafio','conselho']:null;
  const cartas=draw.map((d,i)=>(pos?(i+1)+') '+pos[i]+': ':'')+nomeCarta(d)+' — significado tradicional: '+(d.inv?d.c.i:d.c.n)).join('\n');
  const q=entry.q?`"${entry.q}"`:'(a pessoa não escreveu a pergunta a tempo; dê uma orientação para o momento atual da vida dela)';
  const user=`Consulente: ${entry.name} (primeiro nome: ${first}).\nPergunta exata: ${q}\n${draw.length>1?'Cartas sorteadas':'Carta sorteada'}:\n${cartas}\n\nResponda em português do Brasil, em exatamente 2 frases curtas (até 35 palavras no total): na primeira, diga o nome da carta e o que ela revela sobre a pergunta; na segunda, dê um conselho prático, firme e confiante. Tom sereno e seguro, sem rodeios, em texto corrido para ser lido em voz alta: sem emojis, sem listas, sem markdown e sem aspas.`;
  const body={systemInstruction:{parts:[{text:SYS}]},contents:[{role:'user',parts:[{text:user}]}],generationConfig:{temperature:.85,maxOutputTokens:2048}};
  const go=async m=>fetchT(GAPI+'models/'+encodeURIComponent(m)+':generateContent?key='+encodeURIComponent(key),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)},25000);
  let r=await go(textModel());
  if(r.status===404||r.status===400){try{await detectModels(key,true);r=await go(textModel());}catch(_){}}
  if(!r.ok){const e=await gErr(r);if(r.status===429)S.textCool=Date.now()+60000;throw e;}
  const j=await r.json();const parts=((((j.candidates||[])[0]||{}).content||{}).parts||[]).filter(p=>p.text&&!p.thought);
  let t=parts.map(p=>p.text).join(' ').replace(/[*_#`>]+/g,'').replace(/\s+/g,' ').trim();
  t=shortAns(t,45);
  if(t.length<20)throw new Error('resposta vazia');return t;}
function shortAns(t,max){const w=t.split(' ');if(w.length<=max)return t;const cut=w.slice(0,max).join(' ');const i=Math.max(cut.lastIndexOf('. '),cut.lastIndexOf('! '),cut.lastIndexOf('? '));return i>40?cut.slice(0,i+1):cut.replace(/[,;:]?$/,'…');}
async function geminiVoice(text,vn){const key=S.gKey;if(!key||Date.now()<S.ttsCool)return null;
  const body={contents:[{role:'user',parts:[{text}]}],generationConfig:{responseModalities:['AUDIO'],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:vn||SET.vName}}}}};
  const r=await fetchT(GAPI+'models/'+encodeURIComponent(ttsModel())+':generateContent?key='+encodeURIComponent(key),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)},22000);
  if(!r.ok){const e=await gErr(r);if(r.status===429)S.ttsCool=Date.now()+5*60000;throw e;}
  const j=await r.json();const p=((((j.candidates||[])[0]||{}).content||{}).parts||[]).find(x=>x.inlineData&&x.inlineData.data);
  if(!p)throw new Error('sem áudio');return decodeVoice(p.inlineData.data,p.inlineData.mimeType);}
async function testGemini(key){try{const m=await detectModels(key,true);
    const r=await fetchT(GAPI+'models/'+encodeURIComponent(textModel())+':generateContent?key='+encodeURIComponent(key),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({contents:[{role:'user',parts:[{text:'Responda apenas: ok'}]}],generationConfig:{maxOutputTokens:256}})},20000);
    if(!r.ok){const e=await gErr(r);return r.status===429?'🟡 Gemini: chave ok, mas a cota gratuita acabou por agora ('+textModel()+')':'🔴 Gemini: '+e.message;}
    S.gemOK=true;return '🟢 Gemini: leitura ok ('+textModel()+')'+(m.tts?' · voz: '+m.tts:' · sem modelo de voz, usa a voz do navegador');}
  catch(e){S.gemOK=false;return '🔴 Gemini: '+(/400|403|API key/i.test(e.message)?'chave inválida':e.name==='AbortError'?'sem resposta':e.message);}}

/* =====================================================================
   MODO RESERVA: leitura séria sem internet / sem cota
   ===================================================================== */
const TOPICS=[
 ['amor',/amor|namor|crush|casar|casamento|relacion|paix|ficante|\bex\b|volta pra mim|gosta de mim|cora[cç][aã]o|marido|esposa|noiv|trai/,'no amor'],
 ['estudo',/faculdade|estud|prova|vestibular|enem|escola|curso|concurso|passar de ano|formatur|tcc|aprova/,'nos estudos'],
 ['trabalho',/trabalh|emprego|chefe|promo[cç]|carreira|neg[oó]cio|empresa|entrevista|vaga|cliente|loja|servi[cç]o|live|tiktok|seguidor/,'no trabalho'],
 ['saude',/sa[uú]de|doen|m[eé]dic|cirurgi|exame|gr[aá]vid|gravidez|cura|hospital|tratamento|ansiedade|depress/,'na saúde'],
 ['dinheiro',/dinheiro|financ|d[ií]vida|grana|sal[aá]rio|ganhar|rico|investi|loteria|pagar|casa pr[oó]pria|carro/,'nas finanças'],
 ['decisao',/decid|decis|escolh|devo|vale a pena|mudar|mudan[cç]a|viajar|aceitar|ou n[aã]o/,'nessa decisão'],
];
const ADV={
 amor:{n:['abra o coração com sinceridade e deixe a outra pessoa mostrar, por atitudes, o que sente','cuide do vínculo com presença e conversas verdadeiras, sem pressa'],
       i:['não aceite menos do que respeito e reciprocidade, e observe os sinais antes de se entregar','olhe primeiro para o seu próprio valor antes de insistir em quem não caminha junto']},
 estudo:{n:['mantenha uma rotina firme de estudo, porque o esforço constante é o que vai abrir essa porta','confie na sua capacidade e organize os próximos dias com metas pequenas e claras'],
       i:['corte as distrações e retome o foco agora, enquanto ainda há tempo de virar o jogo','peça ajuda nos pontos em que você trava e revise com calma o que ficou para trás']},
 trabalho:{n:['dê o próximo passo com iniciativa e mostre o seu valor com resultados','aproveite a oportunidade que se aproxima e prepare-se para ela com dedicação'],
       i:['revise a estratégia antes de agir e evite decisões no impulso','tenha paciência, ajuste o que não funciona e não desista do que já construiu']},
 saude:{n:['cuide do corpo com constância e escute os sinais que ele dá, sempre com a orientação de um profissional de saúde','mantenha a esperança e os cuidados em dia, com acompanhamento médico de confiança'],
       i:['não adie os cuidados e procure um profissional de saúde para esclarecer as dúvidas','diminua o ritmo, descanse e busque orientação médica antes de tirar conclusões']},
 dinheiro:{n:['organize as contas e invista no que traz retorno seguro, passo a passo','a prosperidade vem com planejamento: defina prioridades e siga com disciplina'],
       i:['segure os gastos por enquanto e evite promessas de ganho fácil','olhe com honestidade para as dívidas e monte um plano simples para sair delas']},
 decisao:{n:['escolha o caminho que está de acordo com os seus valores e siga com firmeza','confie na sua intuição, mas confirme os fatos antes de dar o passo final'],
       i:['não decida no calor do momento; espere a poeira baixar e veja a situação com clareza','pese o que você ganha e o que perde, e só avance quando a resposta vier em paz']},
 geral:{n:['siga em frente com confiança, porque o momento favorece quem age com o coração tranquilo','acolha o que está chegando e dê um passo concreto ainda nesta semana'],
       i:['pare, respire e reveja o que está pesando antes de seguir','solte o que já não serve e abra espaço para um recomeço mais leve']},
};
function topicOf(q){const s=norm(q);for(const t of TOPICS)if(t[1].test(s))return t;return null;}
function offlineReading(entry,draw){const first=firstName(entry.name),t=topicOf(entry.q||''),key=t?t[0]:'geral',tp=t?t[2]:'neste momento';
  const d0=draw[0],inv=d0.inv;const nm=d0.c.nome+(inv?', invertida,':'');
  let s=`${first}, o espelho revelou ${nm} e ela fala de ${inv?d0.c.i:d0.c.n}.`;
  if(draw.length>1)s+=` Ao lado dela surgiram ${draw.slice(1).map(d=>d.c.nome+(d.inv?' invertida':'')).join(' e ')}, que pedem atenção a ${draw[1].inv?draw[1].c.i:draw[1].c.n}.`;
  s+=` ${t?'Sobre a sua pergunta '+tp:'Para o seu momento'}, as cartas pedem que você ${pick(ADV[key][inv?'i':'n'])}.`;
  s+=inv?' Nada aqui é sentença: é um aviso para ajustar a rota a tempo.':' A energia está a seu favor, desde que você faça a sua parte.';
  return s;}

/* =====================================================================
   NOMES / TEXTO
   ===================================================================== */
function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');}
function firstName(n){let c=clean(n||'');let f=(c.split(' ')[0]||c||'amigo');if(f.length<2)f=c||'amigo';return f.charAt(0).toUpperCase()+f.slice(1);}
function trigList(){return SET.trig.split(',').map(x=>norm(x).trim()).filter(Boolean);}
function isTrig(txt){const s=norm(txt);return trigList().some(w=>new RegExp('(^|[^a-z0-9])'+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).test(s));}
function realQuestion(txt){let s=norm(txt);for(const w of trigList())s=s.split(w).join(' ');s=s.replace(/\bmeu\b|\bminha\b|[^a-z0-9?]/g,' ').replace(/\s+/g,' ').trim();return s.replace(/\?/g,'').trim().length>=6;}

/* =====================================================================
   FILA
   ===================================================================== */
function findQ(id){return S.queue.findIndex(e=>e.id===id);}
function giftQualifies(name,dia,n){if(SET.giftMode==='all')return true;if(SET.giftMode==='min')return dia*n>=(+SET.giftMin||1);
  const L=SET.giftList.split(',').map(x=>norm(x).trim()).filter(Boolean),g=norm(name);return L.some(x=>x&&(g===x||g.includes(x)));}
function insertVip(e){let i=0;while(i<S.queue.length&&S.queue[i].vip)i++;S.queue.splice(i,0,e);}
function onChat(u,txt){if(!S.started)return;txt=String(txt).trim().slice(0,220);if(!txt)return;
  if(S.cur&&S.cur.id===u.id&&S.cur.waitQ){S.cur.q=txt;S.cur.waitQ=false;if(S.cur.onQ)S.cur.onQ();return;}
  const i=findQ(u.id);
  if(i>=0&&!S.queue[i].q){S.queue[i].q=txt;renderQueue();return;}
  const trig=isTrig(txt),anyQ=SET.any&&/\?/.test(txt)&&txt.length>=8;if(!trig&&!anyQ)return;
  if(S.cur&&S.cur.id===u.id)return;
  if(i>=0){if(!S.queue[i].q&&realQuestion(txt))S.queue[i].q=txt;return;}
  if(S.queue.length>=+SET.qmax){if(Math.random()<.3)toast('🔮 Fila cheia. Um presente fura a fila!');return;}
  const e={id:u.id,name:u.name,photo:u.photo,q:realQuestion(txt)?txt:'',vip:false,cards:1,t:Date.now()};S.queue.push(e);
  toast(`🔮 <b>${esc(clean(u.name))}</b> entrou na fila · ${S.queue.length}º`);sfx('drop');renderQueue();pump();}
function onGift(u,dia,n,name,q){if(!S.started)return;const tot=dia*n;
  if(!giftQualifies(name,dia,n)){return;}
  const cards=tot>=(+SET.gift3||99999)?3:1;
  if(S.cur&&S.cur.id===u.id){if(cards>S.cur.cards&&S.cur.stage<2)S.cur.cards=cards;toast(`🙏 Obrigado, <b>${esc(clean(u.name))}</b>!`);return;}
  let i=findQ(u.id),e;
  if(i>=0){e=S.queue.splice(i,1)[0];e.cards=Math.max(e.cards,cards);if(q&&!e.q)e.q=q;if(u.photo&&!e.photo)e.photo=u.photo;
    if(e.vip){S.queue.splice(Math.min(i,S.queue.length),0,e);renderQueue();return;}e.vip=true;}
  else e={id:u.id,name:u.name,photo:u.photo,q:q&&realQuestion(q)?q:(q||''),vip:true,cards,t:Date.now()};
  insertVip(e);toast(`✨ <b>${esc(clean(u.name))}</b> furou a fila${cards>1?' · 3 cartas':''}!`,3800);sfx('vip');renderQueue();pump();}
function avatarHTML(e,cls){const ini=esc(firstName(e.name).charAt(0));return e.photo?`<img src="${esc(e.photo)}" referrerpolicy="no-referrer" onerror="this.outerHTML='<i>${ini}</i>'" alt="">`:`<i>${ini}</i>`;}
function renderQueue(){const Q=$('queue');if(!S.queue.length){Q.innerHTML='';return;}
  Q.innerHTML=`<div class="qh">FILA · ${S.queue.length}</div>`+S.queue.slice(0,5).map(e=>`<div class="qi${e.vip?' vip':''}">${avatarHTML(e)}<span>${e.vip?'✦ ':''}${esc(clean(e.name))}</span></div>`).join('')+(S.queue.length>5?`<div class="qi" style="opacity:.7">+${S.queue.length-5}</div>`:'');}
function paintStatus(){const el=$('status');if(!el)return;const g=S.sim?'':S.gKey?(Date.now()<S.textCool?' · ✦ reserva':' · ✦ Gemini'):' · ✦ reserva';
  el.textContent=S.sim?'🧪 simulação':(S.stTxt.startsWith('🟢')?'🟢 ao vivo':S.stTxt.slice(0,2)||'')+g;}

/* =====================================================================
   CONSULTA (estados 1 → 2 → 3 → 4)
   ===================================================================== */
let pumping=false;
async function pump(){if(pumping||!S.started)return;pumping=true;
  try{while(S.started&&S.queue.length){const e=S.queue.shift();renderQueue();S.cur=e;S.skip=false;try{await consult(e);}catch(err){console.error(err);}S.cur=null;await idleScene();await sleep(900);}}
  finally{pumping=false;}}
function setPhase(p){S.phase=p;const sc=$('scene');sc.classList.toggle('z1',p==='enter'||p==='reveal');sc.classList.toggle('z2',p==='invoke');
  $('title').classList.toggle('dim',p!=='idle');$('glass').classList.toggle('gold',p!=='idle'&&!!(S.cur&&S.cur.vip));$('glass').classList.toggle('emer',p!=='idle'&&!(S.cur&&S.cur.vip));
  $('seal').classList.toggle('on',p!=='idle'&&!!(S.cur&&S.cur.vip));}
function showRefl(e){const ph=$('rPh');ph.innerHTML=e.photo?`<img src="${esc(e.photo)}" referrerpolicy="no-referrer" alt="">`:`<div class="ini">${esc(firstName(e.name).charAt(0))}</div>`;
  const im=ph.querySelector('img');if(im)im.onerror=()=>{ph.innerHTML=`<div class="ini">${esc(firstName(e.name).charAt(0))}</div>`;};
  $('rNm').textContent=cleanFull(e.name);setReflQ(e.q);$('refl').classList.add('on');}
/* nome inteiro no espelho; a pergunta fica no quadro abaixo do espelho */
function fitRefl(){const g=$('glass'),gh=g.clientHeight;if(gh){const nm=$('rNm');let f=Math.max(12,gh*.085);nm.style.fontSize=f+'px';while(nm.scrollWidth>nm.clientWidth+1&&f>10){f-=1;nm.style.fontSize=f+'px';}}
  const aq=$('aQ');if(!aq.textContent)return;const maxH=SH*(($('ans').classList.contains('wait'))?.2:.05);let q=Math.max(13,SH*.024);aq.style.fontSize=q+'px';
  while(aq.scrollHeight>maxH&&q>11){q-=.5;aq.style.fontSize=q+'px';}
  if(aq.scrollHeight>maxH){let w=(aq.dataset.full||'').split(' ');while(w.length>3&&aq.scrollHeight>maxH){w.pop();aq.textContent='“'+w.join(' ')+'…”';}}}
function setReflQ(q){const aq=$('aQ'),A=$('ans');aq.dataset.full=q||'';aq.textContent=q?'“'+q+'”':'✦ faça a sua pergunta no chat ✦';
  if(!A.classList.contains('done')&&S.phase!=='reveal'){A.classList.add('wait');$('aH').innerHTML=`🔮 <span>${esc(firstName(S.cur?S.cur.name:''))} pergunta ao espelho</span>`;}
  A.classList.add('on');requestAnimationFrame(fitRefl);setTimeout(fitRefl,400);}
function timerRun(sec,stopFn){return new Promise(res=>{const arc=$('tArc'),num=$('tNum'),T=$('timer');T.classList.add('on');const t0=performance.now();let lastS=-1;S.timer=true;
  const step=()=>{const el=(performance.now()-t0)/1000,left=Math.max(0,sec-el);arc.style.strokeDashoffset=String(276.5*(1-left/sec));const s=Math.ceil(left);num.textContent=s;
    if(s!==lastS&&s<=5&&s>0)sfx('tick');lastS=s;if(left<=0||(stopFn&&stopFn())||S.skip||!S.started){S.timer=false;T.classList.remove('on');return res();}requestAnimationFrame(step);};step();});}
async function idleScene(){setPhase('idle');$('refl').classList.remove('on');$('ans').classList.remove('on','done','wait');$('aQ').textContent='';
  for(const c of [...$('cards').children]){c.style.opacity=0;setTimeout(()=>c.remove(),1000);}await sleep(1100);}
async function consult(e){e.stage=0;
  /* Estado 2: consulente no espelho */
  setPhase('enter');showRefl(e);sfx(e.vip?'vip':'chime');
  // a leitura e a voz começam a ser preparadas JÁ, enquanto o timer e as cartas rodam
  let draw=null,prep=null;const start=()=>{if(prep)return;draw=sortearCartas(e.cards||1,+SET.inv);prep=prepReading(e,draw);};
  const fn=firstName(e.name),thanks=e.vip?`Obrigada pelo presente, ${fn}!`:`Obrigada pela pergunta, ${fn}!`;
  if(!e.q){e.waitQ=true;const n0=narrate(e.vip?`Obrigada pelo presente, ${fn}! Agora escreva a sua pergunta no chat.`:'');
    await new Promise(res=>{e.onQ=res;timerRun(+SET.timer||30,()=>!e.waitQ).then(res);});e.waitQ=false;
    if(e.q){setReflQ(e.q);start();await n0;await Promise.all([timerRun(1.5),narrate(narrQ(e.q))]);}}
  else{start();await Promise.all([timerRun(4.5),narrate(thanks+' '+narrQ(e.q))]);}
  if(S.skip||!S.started)return;
  /* Estado 3: invocação / carta */
  e.stage=2;setPhase('invoke');sfx('whoosh');const els=await animateCards(draw);
  const R=await Promise.race([prep.text,sleep(25000).then(()=>({t:offlineReading(e,draw),src:'reserva'}))]);
  if(S.skip||!S.started)return;
  // espera a voz do Gemini no máximo ~2,5 s depois das cartas; se atrasar, começa a escrever e a voz entra quando chegar
  let buf=null;if(prep.voice)buf=await Promise.race([prep.voice,sleep(2500).then(()=>undefined)]);
  if(S.skip||!S.started)return;
  /* Estado 4: revelação */
  e.stage=3;setPhase('reveal');parkCards(els);sfx('reveal');await sleep(250);
  $('aH').innerHTML=`🔮 <span>${esc(firstName(e.name))} · ${esc(draw.map(nomeCarta).join(' · '))}</span>`;$('aT').textContent='';$('ans').classList.remove('wait');$('ans').classList.add('on');requestAnimationFrame(fitRefl);
  let typing,voice;
  if(buf){typing=typeText(R.t,buf.duration);voice=playBuffer(buf);}
  else if(buf===undefined){typing=typeText(R.t,null);voice=(async()=>{const late=await Promise.race([prep.voice,sleep(15000).then(()=>null)]);if(late&&!S.skip&&S.started&&S.cur===e)await playBuffer(late);})();}
  else{typing=typeText(R.t,null);voice=(SET.voice!=='off'&&SET.som)?speakNav(R.t):sleep(R.t.length/(+SET.type||28)*1000);}
  await Promise.all([typing,voice]);$('ans').classList.add('done');
  await waitSkip((+SET.hold||5)*1000);}
/* prepara texto (Gemini → reserva) e já encomenda a voz do Gemini logo que o texto chega */
function prepReading(e,draw){
  const text=(async()=>{if(S.sim||!S.gKey)return{t:offlineReading(e,draw),src:'reserva'};
    try{return{t:await geminiText(e,draw),src:'gemini'};}catch(err){console.warn('[espelho] leitura → reserva:',err.message);paintStatus();return{t:offlineReading(e,draw),src:'reserva'};}})();
  let voice=null;if(!S.sim&&SET.voice==='gemini'&&S.gKey&&SET.som)
    voice=text.then(R=>geminiVoice(R.t)).then(b=>b||null).catch(err=>{console.warn('[espelho] voz → navegador:',err.message);return null;});
  return{text,voice};}
async function waitSkip(ms){const t0=Date.now();while(Date.now()-t0<ms&&!S.skip&&S.started)await sleep(100);}
function typeText(t,dur){return new Promise(res=>{const el=$('aT');let i=0;const cps=dur?Math.max(8,Math.min(90,t.length/(dur*.92))):(+SET.type||28);const t0=performance.now();
  const step=()=>{if(S.skip||!S.started){el.textContent=t;return res();}const n=Math.min(t.length,Math.floor((performance.now()-t0)/1000*cps));if(n!==i){i=n;el.textContent=t.slice(0,i);
      const box=el;if(box.scrollHeight>box.clientHeight)box.scrollTop=box.scrollHeight;}
    if(i>=t.length)return res();requestAnimationFrame(step);};step();});}

/* ---------------- cartas: verso → giro 3D → frente ---------------- */
const IMGF=new Image();IMGF.src='img/frente.jpg';
function drawFace(card,inv){const cv=document.createElement('canvas');cv.width=392;cv.height=680;const c=cv.getContext('2d');
  if(inv){c.translate(392,680);c.rotate(Math.PI);}
  if(IMGF.complete&&IMGF.naturalWidth)c.drawImage(IMGF,0,0,392,680);else{c.fillStyle='#e9dcc0';c.fillRect(0,0,392,680);}
  // janela: brilho e raios
  const cx=196,cy=318;c.save();c.beginPath();c.moveTo(92,498);c.lineTo(92,215);c.quadraticCurveTo(92,128,196,126);c.quadraticCurveTo(300,128,300,215);c.lineTo(300,498);c.closePath();c.clip();
  let g=c.createRadialGradient(cx,cy,10,cx,cy,190);g.addColorStop(0,'rgba(255,214,120,.55)');g.addColorStop(.45,'rgba(180,120,200,.15)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(80,120,232,390);
  c.strokeStyle='rgba(255,220,140,.28)';c.lineWidth=1.2;for(let a=0;a<24;a++){const an=a/24*Math.PI*2;c.beginPath();c.moveTo(cx+Math.cos(an)*40,cy+Math.sin(an)*40);c.lineTo(cx+Math.cos(an)*210,cy+Math.sin(an)*210);c.stroke();}
  c.textAlign='center';c.textBaseline='middle';c.shadowColor='rgba(255,210,120,.9)';c.shadowBlur=24;
  const emo=(sz,s,x,y)=>{c.font=`${sz}px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif`;c.fillText(s,x,y);};
  if(card.maior){emo(132,card.sym,cx,cy+4);}
  else if(card.pos>=10){const top=['📜','🐎','👸','🤴'][card.pos-10];emo(70,top,cx,cy-62);emo(104,card.sym,cx,cy+50);}
  else{const n=card.pos+1;if(n===1)emo(128,card.sym,cx,cy+4);else{const cols=n<=3?1:n<=8?2:3,rows=Math.ceil(n/cols),sz=n<=3?66:n<=6?56:46;let k=0;
    for(let r=0;r<rows;r++){const inRow=Math.min(cols,n-k);for(let q=0;q<inRow;q++){const x=cx+(q-(inRow-1)/2)*(sz*1.35),y=cy+(r-(rows-1)/2)*(sz*1.18);emo(sz,card.sym,x,y);k++;}}}}
  c.restore();
  // número no medalhão do topo e nome na placa de baixo
  c.textAlign='center';c.textBaseline='middle';c.fillStyle='#3a2206';c.font='700 30px Cinzel, serif';c.fillText(card.num,196,64);
  let fs=30;const nm=card.nome.toUpperCase();c.font=`900 ${fs}px Cinzel, serif`;while(c.measureText(nm).width>200&&fs>14){fs--;c.font=`900 ${fs}px Cinzel, serif`;}
  if(fs<19&&nm.includes(' DE ')){const [a,b]=[nm.slice(0,nm.indexOf(' DE ')),nm.slice(nm.indexOf(' DE ')+1)];c.font='900 21px Cinzel, serif';c.fillStyle='#2a1804';c.fillText(a,196,550);c.font='700 17px Cinzel, serif';c.fillText(b,196,575);}
  else{c.fillStyle='#2a1804';c.fillText(nm,196,563);}
  return cv;}
function cardEl(d){const el=document.createElement('div');el.className='card';el.innerHTML='<div class="b"></div><div class="f"></div>'+(d.inv?'<div class="inv">INVERTIDA</div>':'');
  el.querySelector('.f').appendChild(drawFace(d.c,d.inv));return el;}
function place(el,x,y,w,rotY,extra){el.style.left=x+'%';el.style.top=y+'%';el.style.width=w+'%';el.style.transform=`translate(-50%,-50%) rotateY(${rotY}deg) ${extra||''}`;}
async function animateCards(draw){const box=$('cards');box.innerHTML='';const n=draw.length,els=[];
  draw.forEach((d,i)=>{const el=cardEl(d);el.style.transition='none';el.style.opacity=0;place(el,50.3,38,4,0,'rotateZ(-8deg)');box.appendChild(el);els.push(el);});
  await sleep(60);const W=n>1?18:30,xs=n>1?[29,50,71]:[50.3];
  els.forEach((el,i)=>{el.style.transition='';el.style.opacity=1;place(el,xs[i],n>1?40:39,W,0,'rotateZ(0deg)');});
  await sleep(1900);
  for(let i=0;i<n;i++){sfx('drop');place(els[i],xs[i],n>1?40:39,W*1.04,180,'');await sleep(n>1?650:300);}
  await sleep(900);return els;}
function parkCards(els){const n=els.length;
  if(n===1)place(els[0],78,60.5,14,180,'rotateZ(4deg)');
  else els.forEach((el,i)=>place(el,[21,50,79][i],61,12.5,180,`rotateZ(${[-5,0,5][i]}deg)`));}

/* =====================================================================
   HISTÓRICO DE PRESENTES (privado, só nas configurações)
   ===================================================================== */
const GH_KEY=PFX+'-gifts';let gh=[];try{gh=JSON.parse(localStorage.getItem(GH_KEY)||'[]');}catch(e){gh=[];}
function ghLog(u,g,n,c){let live='';try{live=getCred().u||'';}catch(e){}
  gh.push({t:Date.now(),u:clean(u.name),g:String(g),n:n,c:c,l:live});if(gh.length>3000)gh=gh.slice(-3000);
  try{localStorage.setItem(GH_KEY,JSON.stringify(gh));}catch(e){}if(!$('cfg').hidden&&$('ghBox').open)ghRender();}
function ghRender(){const sum=$('ghSum'),list=$('ghList');if(!gh.length){sum.textContent='Nenhum ainda.';list.innerHTML='';return;}
  let coins=0;const by={};for(const r of gh){coins+=r.c*r.n;by[r.u]=(by[r.u]||0)+r.c*r.n;}
  sum.innerHTML='<b>'+gh.length+'</b> envios · <b>'+coins+'</b> moedas<br>'+Object.keys(by).sort((a,b)=>by[b]-by[a]).slice(0,5).map(k=>esc(k)+' x'+by[k]).join(', ');
  list.innerHTML=gh.slice(-200).reverse().map(r=>{const dt=new Date(r.t);return dt.toLocaleDateString('pt-BR')+' '+dt.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+' · '+esc(r.u)+' · '+esc(r.g)+' x'+r.n+' ('+(r.c*r.n)+' moedas)'+(r.l?' · @'+esc(r.l):'');}).join('<br>');}

/* =====================================================================
   TELA DE CONEXÃO, CONFIGURAÇÕES, SAIR
   ===================================================================== */
function fs(toggle){try{const d=document.documentElement;if(toggle&&document.fullscreenElement){document.exitFullscreen();return;}
  if(!document.fullscreenElement&&d.requestFullscreen)d.requestFullscreen({navigationUI:'hide'}).catch(()=>{});screen.orientation&&screen.orientation.lock&&screen.orientation.lock('portrait').catch(()=>{});}catch(_){}}
let wl=null;async function wake(){try{if('wakeLock' in navigator&&!wl){wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>wl=null);}}catch(_){}}
/* tela sempre acesa: pede de novo ao voltar pro app e confere a cada 20 s */
document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake();});setInterval(()=>{if(!document.hidden&&!wl)wake();},20000);wake();
function fillVoices(){const L=ptVoices();['sFV','sOV'].forEach(id=>{const el=$(id);if(!el)return;const cur=id==='sFV'?SET.fv:SET.ov;el.innerHTML='<option value="">Automática</option>'+L.map(v=>`<option value="${esc(v.name)}">${esc(v.name.replace(/^(Google|Microsoft)\s*/,''))} (${esc(v.lang)})</option>`).join('');el.value=cur;if(el.value!==cur)el.value='';});}
function syncVoz(){if(!$('sFP'))return;fillVoices();$('sOne').checked=SET.oneV!==false;document.querySelectorAll('.fem2').forEach(e=>e.hidden=SET.oneV!==false);$('sFP').value=SET.fp;$('sFR').value=SET.fr;$('sOP').value=SET.op;$('sOR').value=SET.or;$('sAura').value=SET.aura;$('sAuraV').value=SET.auraV;
  $('vFP').textContent=(+SET.fp).toFixed(2);$('vFR').textContent=(+SET.fr).toFixed(2);$('vOP').textContent=(+SET.op).toFixed(2);$('vOR').textContent=(+SET.or).toFixed(2);$('vAuraV').textContent=Math.round(SET.auraV*100)+'%';}
function syncCfg(){syncVoz();$('sTrig').value=SET.trig;$('sAny').checked=SET.any;$('sGiftMode').value=SET.giftMode;$('sGiftList').value=SET.giftList;$('sGiftMin').value=SET.giftMin;$('sGift3').value=SET.gift3;
  $('sTimer').value=SET.timer;$('sHold').value=SET.hold;$('sInv').value=String(SET.inv);$('sQMax').value=SET.qmax;$('sSom').checked=SET.som;$('vol').value=SET.vol;$('sVoice').value=SET.voice;$('sNarr').value=SET.narr;$('sNarrV').value=SET.narrV;$('sVName').value=SET.vName;
  $('sType').value=SET.type;$('sEcho').checked=SET.echo;$('sMText').value=SET.mText;$('sMTts').value=SET.mTts;$('sGiftList').hidden=SET.giftMode!=='list';
  $('sGiftMin').closest('.opt').hidden=SET.giftMode!=='min';setVol();
  const c=getCred();if(document.activeElement!==$('u')){$('u').value=c.u||'';$('k').value=c.k||'';$('g').value=c.g||'';}}
function readIntro(){return{u:$('iu').value.trim().replace(/^@/,''),k:$('ik').value.trim(),g:$('ig').value.trim()};}
function startGame(sim){S.sim=!!sim;S.test=!!sim;S.started=true;audioUnlock();fs();wake();$('cfg').hidden=true;$('intro').hidden=true;
  $('tbar').hidden=true;$('tstB').classList.remove('act');setPhase('idle');paintStatus();
  setTimeout(()=>{try{window.AvatarCam&&window.AvatarCam.oracle&&window.AvatarCam.oracle();}catch(_){}},400);
  if(sim){S.gKey='';setStatus('🧪 Modo simulação: sem APIs, leitura reserva + voz do navegador');toast('🧪 Modo simulação: use o 🧪 para mandar perguntas e presentes de teste',4500);}}
async function enterLive(c){if(!c.u||!c.k){$('ist').textContent='⚠️ Preencha o seu @ e a chave da Euler Stream';return false;}
  putCred(c);S.gKey=c.g||'';startGame(false);connect(c.u,c.k);
  if(S.gKey){detectModels(S.gKey).then(m=>{toast('✦ Gemini pronto: '+esc(textModel()));paintStatus();}).catch(e=>{toast('⚠️ Gemini: '+esc(e.message)+' · usando modo reserva',5000);});}
  else toast('⚠️ Sem chave do Gemini: o espelho usa o modo reserva',4500);return true;}
function exitGame(){disconnect();stopVoice();S.started=false;S.skip=true;S.queue=[];S.cur=null;S.auto=false;syncAutoBtn();renderQueue();idleScene();
  try{if(document.fullscreenElement)document.exitFullscreen();}catch(_){}$('cfg').hidden=true;$('tbar').hidden=true;$('intro').hidden=false;setStatus('Desconectado');}
function bindUI(){const c=getCred();$('iu').value=c.u||'';$('ik').value=c.k||'';$('ig').value=c.g||'';syncCfg();
  document.querySelectorAll('.eye').forEach(b=>b.onclick=()=>{const i=$(b.dataset.t);i.type=i.type==='password'?'text':'password';b.textContent=i.type==='password'?'👁':'🙈';});
  $('iSave').onclick=()=>{const c=readIntro();putCred(c);syncCfg();$('ist').textContent='💾 Credenciais salvas neste navegador.';};
  $('iTest').onclick=async()=>{const c=readIntro();const out=[];$('ist').textContent='🔎 Testando…';
    const tasks=[];if(c.u&&c.k)tasks.push(testEuler(c.u,c.k));else out.push('⚪ Euler: preencha o @ e a chave');
    if(c.g)tasks.push(testGemini(c.g));else out.push('⚪ Gemini: sem chave (o jogo usa o modo reserva)');
    const r=await Promise.all(tasks);$('ist').textContent=r.concat(out).join('\n');};
  $('iConn').onclick=()=>enterLive(readIntro());
  $('iSim').onclick=()=>startGame(true);
  $('iClear').onclick=()=>{if(!confirm('Apagar o @ e as chaves salvas neste navegador?'))return;localStorage.removeItem(PFX+'-cred');$('iu').value=$('ik').value=$('ig').value='';syncCfg();$('ist').textContent='🧹 Credenciais apagadas.';};
  $('go').onclick=()=>{const c={u:$('u').value.trim().replace(/^@/,''),k:$('k').value.trim(),g:$('g').value.trim()};if(!c.u||!c.k){setStatus('Preencha o @ e a chave da Euler');return;}
    $('iu').value=c.u;$('ik').value=c.k;$('ig').value=c.g;enterLive(c);};
  $('hL').onclick=()=>{const u=$('u').value.trim().replace(/^@/,''),k=$('k').value.trim(),g=$('g').value.trim();if(!u||!k)return setStatus('Preencha o @ e a chave');
    const t=$('lnk');t.hidden=false;t.value=location.href.split('#')[0].split('?')[0]+'#u='+encodeURIComponent(u)+'&k='+encodeURIComponent(k)+(g?'&g='+encodeURIComponent(g):'');t.select();};
  $('cfgB').onclick=()=>{$('cfg').hidden=!$('cfg').hidden;if(!$('cfg').hidden)syncCfg();};$('cfgX').onclick=()=>{$('cfg').hidden=true;};
  $('fs').onclick=()=>fs(true);
  $('volB').onclick=()=>{audioUnlock();SET.som=!SET.som;if(!SET.som)stopVoice();saveSet();syncCfg();};
  $('tstB').onclick=()=>{const t=$('tbar');t.hidden=!t.hidden;if(!t.hidden)$('cfg').hidden=true;$('tstB').classList.toggle('act',!t.hidden);};
  const on=(id,ev,f)=>$(id).addEventListener(ev,f);
  on('sTrig','change',e=>{SET.trig=e.target.value||DEF.trig;saveSet();});on('sAny','change',e=>{SET.any=e.target.checked;saveSet();});
  on('sGiftMode','change',e=>{SET.giftMode=e.target.value;saveSet();syncCfg();});on('sGiftList','change',e=>{SET.giftList=e.target.value;saveSet();});
  on('sGiftMin','change',e=>{SET.giftMin=Math.max(1,+e.target.value||1);saveSet();});on('sGift3','change',e=>{SET.gift3=Math.max(1,+e.target.value||99);saveSet();});
  on('sTimer','change',e=>{SET.timer=+e.target.value;saveSet();});on('sHold','change',e=>{SET.hold=+e.target.value;saveSet();});on('sInv','change',e=>{SET.inv=+e.target.value;saveSet();});
  on('sQMax','change',e=>{SET.qmax=+e.target.value;saveSet();});on('sSom','change',e=>{SET.som=e.target.checked;if(!SET.som)stopVoice();saveSet();setVol();});
  on('vol','input',e=>{audioUnlock();SET.vol=+e.target.value;SET.som=true;saveSet();setVol();});on('sVoice','change',e=>{SET.voice=e.target.value;saveSet();});on('sNarr','change',e=>{SET.narr=e.target.value;saveSet();});on('sNarrV','change',e=>{SET.narrV=e.target.value;saveSet();});on('sVName','change',e=>{SET.vName=e.target.value;saveSet();});
  on('sType','input',e=>{SET.type=+e.target.value;saveSet();});
  ['FP:fp','FR:fr','OP:op','OR:or','AuraV:auraV'].forEach(x=>{const[id,k]=x.split(':');on('s'+id,'input',e=>{SET[k]=+e.target.value;saveSet();syncVoz();});});
  on('sOne','change',e=>{SET.oneV=e.target.checked;saveSet();syncVoz();});on('sFV','change',e=>{SET.fv=e.target.value;saveSet();});on('sOV','change',e=>{SET.ov=e.target.value;saveSet();});on('sAura','change',e=>{SET.aura=e.target.value;saveSet();});
  $('sVReset').onclick=()=>{['fv','fp','fr','ov','op','or','aura','auraV','oneV'].forEach(k=>SET[k]=DEF[k]);saveSet();syncVoz();toast('↺ Vozes no padrão');};
  $('sVTest').onclick=async()=>{audioUnlock();stopVoice();if(SET.oneV===false){await speakFem('Olá! Eu sou a assistente do espelho.');await sleep(300);}await speakNav('Eu sou o oráculo. As cartas já conhecem a sua pergunta.');};
  try{speechSynthesis.addEventListener('voiceschanged',()=>{if(!$('cfg').hidden)fillVoices();});}catch(_){}on('sEcho','change',e=>{SET.echo=e.target.checked;saveSet();});
  on('sMText','change',e=>{SET.mText=e.target.value.trim();SET.mLock=true;saveSet();});on('sMTts','change',e=>{SET.mTts=e.target.value.trim();SET.mLock=true;saveSet();});
  $('sDetect').onclick=async()=>{const k=$('g').value.trim()||S.gKey;if(!k)return toast('Cole a API Key do Gemini primeiro');SET.mLock=false;$('gst').textContent='🔎 Procurando modelos…';
    try{const m=await detectModels(k,true);$('gst').textContent='✦ Leitura: '+(m.txt||'—')+' · Voz: '+(m.tts||'—');}catch(e){$('gst').textContent='🔴 '+e.message;}};
  $('sSkip').onclick=()=>{S.skip=true;stopVoice();$('cfg').hidden=true;};
  $('sZero').onclick=()=>{if(!confirm('Limpar toda a fila?'))return;S.queue=[];renderQueue();toast('🗑️ Fila limpa');};
  $('sExit').onclick=()=>{if(!confirm('Sair do jogo? A conexão com a live será fechada.'))return;exitGame();};
  const b=$('ghBox');b.addEventListener('toggle',()=>{if(b.open)ghRender();});
  $('ghCsv').onclick=()=>{const rows=[['data','hora','live','quem','presente','qtd','moedas']].concat(gh.map(r=>{const dt=new Date(r.t);return[dt.toLocaleDateString('pt-BR'),dt.toLocaleTimeString('pt-BR'),r.l,r.u,r.g,r.n,r.c*r.n];}));
    const csv=rows.map(a=>a.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(';')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv'}));a.download='presentes-espelho.csv';document.body.appendChild(a);a.click();a.remove();};
  $('ghClear').onclick=()=>{if(confirm('Apagar todo o histórico de presentes?')){gh=[];try{localStorage.removeItem(GH_KEY);}catch(e){}ghRender();}};
  $('smGo').onclick=()=>{audioUnlock();const n=$('smN').value.trim()||'Visitante',f=$('smF').value.trim(),q=$('smQ').value.trim();simCount++;
    const user={userId:String(8100000+simCount),uniqueId:'sim_'+simCount,nickname:n,profilePictureUrl:f||undefined};
    if($('smG').checked)sendFake({type:'gift',data:{user,giftName:'Rose',diamondCount:1,repeatCount:1,repeatEnd:true,giftType:1,comment:q}});
    else sendFake({type:'chat',data:{user,comment:/espelh|or[aá]culo/i.test(q)?q:'Espelho, '+q}});};
  document.addEventListener('pointerdown',()=>{audioUnlock();wake();$('bar').classList.add('on');clearTimeout(bindUI.t);bindUI.t=setTimeout(()=>$('bar').classList.remove('on'),4000);},{passive:true});
  addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const k=e.key.toLowerCase();
    if(k==='s'){$('cfg').hidden=!$('cfg').hidden;if(!$('cfg').hidden)syncCfg();e.preventDefault();return;}
    if(!$('tbar').hidden){const t=TESTS.find(x=>x[1]===k);if(t){t[2]();e.preventDefault();}}});
  const hp=new URLSearchParams(location.hash.slice(1));if(hp.get('u')&&hp.get('k')){const c={u:hp.get('u').replace(/^@/,''),k:hp.get('k'),g:hp.get('g')||getCred().g||''};$('iu').value=c.u;$('ik').value=c.k;$('ig').value=c.g;enterLive(c);}
  if(new URLSearchParams(location.search).has('teste'))startGame(true);}

/* =====================================================================
   SIMULADOR (eventos falsos pelo MESMO caminho da live)
   ===================================================================== */
const FAKE=['Mariana','Juninho','Bia','Lucas','Duda','Rafa','Kaio','Lari','Thiago','Gabi','Matheus','Nanda','Vitor','Luana','Caio','Isa','Davi','Clara','Edinho','Brayan'];
const PERG=['Espelho, espelhinho, será que vou ter sorte no amor?','Espelho, vou passar na faculdade este ano?','Espelho meu, devo aceitar a proposta de emprego nova?',
  'Espelho, meu ex vai voltar?','Espelhinho, vou conseguir pagar minhas dívidas até o fim do ano?','Espelho, devo me mudar de cidade?','Espelho, minha loja vai dar certo?',
  'Espelho, ele gosta de mim de verdade?','Espelho, vou passar no concurso?','Espelho, a minha saúde vai melhorar?','Espelho, vale a pena voltar a estudar?'];
let fakeN=0,simCount=0,lastGifter=null;
function fakeUser(){const n=fakeN++;return{userId:String(7000000+n),uniqueId:'teste_'+n,nickname:FAKE[n%FAKE.length]+(n>=FAKE.length?' '+(n/FAKE.length|0):''),profilePictureUrl:'https://i.pravatar.cc/200?img='+(n%70+1)};}
function sendFake(o){onFrame(JSON.stringify(o));}
const TESTS=[
  ['💬 Pergunta no chat','q',()=>sendFake({type:'chat',data:{user:fakeUser(),comment:pick(PERG)}})],
  ['🎁 Presente + pergunta','p',()=>sendFake({type:'gift',data:{user:fakeUser(),giftName:'Rose',diamondCount:1,repeatCount:1,repeatEnd:true,giftType:1,comment:pick(PERG)}})],
  ['🎁 Presente sem pergunta','g',()=>{lastGifter=fakeUser();sendFake({type:'gift',data:{user:lastGifter,giftName:'Rose',diamondCount:1,repeatCount:1,repeatEnd:true,giftType:1}});}],
  ['✍️ Ele manda a pergunta','r',()=>{if(!lastGifter)return toast('Use primeiro “Presente sem pergunta”');sendFake({type:'chat',data:{user:lastGifter,comment:pick(PERG).replace(/^Espelh\w*( meu)?,\s*/i,'')}});}],
  ['🦁 Presente grande (3 cartas)','b',()=>sendFake({type:'gift',data:{user:fakeUser(),giftName:'Lion',diamondCount:29999,repeatCount:1,repeatEnd:true,giftType:2,comment:pick(PERG)}})],
  ['👥 +5 perguntas','m',()=>{for(let i=0;i<5;i++)setTimeout(()=>sendFake({type:'chat',data:{user:fakeUser(),comment:pick(PERG)}}),i*300);}],
  ['💬 Comentário comum','c',()=>sendFake({type:'chat',data:{user:fakeUser(),comment:pick(['boa noite','kkkk','que lindo','oi gente'])}})],
  ['🚪 Alguém entrou','e',()=>sendFake({type:'member',data:{user:fakeUser()}})],
  ['♌ Comenta o signo','s',()=>sendFake({type:'chat',data:{user:fakeUser(),comment:pick(['sou de leão','Escorpião','peixes aqui','e touro?','virgem'])}})],
  ['⏭️ Pular leitura','n',()=>{S.skip=true;stopVoice();}],
  ['🤖 Automático: DESLIGADO','a',()=>{S.auto=!S.auto;S.autoT=1;syncAutoBtn();}],
];
function syncAutoBtn(){const b=$('autoBtn');if(b){b.innerHTML=(S.auto?'🤖 Automático: LIGADO':'🤖 Automático: DESLIGADO')+'<kbd>A</kbd>';b.classList.toggle('act',S.auto);}}
function buildTest(){const T=$('tgrid');for(const [n,k,f] of TESTS){const b=document.createElement('button');b.innerHTML=n+`<kbd>${k.toUpperCase()}</kbd>`;b.onclick=e=>{e.stopPropagation();audioUnlock();f();};if(k==='a')b.id='autoBtn';T.appendChild(b);}}
function autoSim(dt){if(!S.auto||!S.started)return;S.autoT-=dt;if(S.autoT>0)return;S.autoT=rnd(9,22);if(S.queue.length>6)return;
  const r=Math.random();if(r<.7)TESTS[0][2]();else if(r<.9)TESTS[1][2]();else TESTS[4][2]();}

/* ---------------- chamada rotativa do estado 1 ---------------- */
const CTA=['Digite <b>ESPELHO</b> + a sua pergunta no chat','Ex.: <i>Espelho, espelhinho, vou passar na faculdade?</i>','🎁 Um presente fura a fila','Amor, trabalho, estudos, decisões… pergunte ao espelho'];
setInterval(()=>{if(S.phase!=='idle')return;const p=$('cta');p.style.opacity=0;setTimeout(()=>{S.ctaI=(S.ctaI+1)%CTA.length;p.innerHTML=CTA[S.ctaI];p.style.opacity=1;},700);},6500);

/* =====================================================================
   LAÇO
   ===================================================================== */
let last=performance.now();
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;try{fxStep(dt);fogStep(dt);autoSim(dt);}catch(e){console.error(e);}requestAnimationFrame(loop);}
function boot(){layout();buildTest();syncAutoBtn();bindUI();renderQueue();paintStatus();$('load').hidden=true;requestAnimationFrame(loop);
  setInterval(paintStatus,5000);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
