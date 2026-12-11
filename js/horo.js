/* =====================================================================
   HORÓSCOPO DO DIA — o espelho lê um signo por vez quando não há perguntas.
   • busca na internet 1x por dia (Gemini + Google Search), guarda no aparelho
   • quem entra na live é recebido pelo nome e orientado
   • quem comenta o próprio signo ouve o dele na hora
   • para só quando chega pergunta; volta após 1 min sem perguntas
   ===================================================================== */
(function(){
const SIGNOS=[['Áries','♈','aries'],['Touro','♉','touro'],['Gêmeos','♊','gemeos'],['Câncer','♋','cancer'],['Leão','♌','leao'],['Virgem','♍','virgem'],
  ['Libra','♎','libra'],['Escorpião','♏','escorpiao'],['Sagitário','♐','sagitario'],['Capricórnio','♑','capricornio'],['Aquário','♒','aquario'],['Peixes','♓','peixes']];
const HK='esp-horo',PAUSA=60000;
const H={list:null,date:'',loading:null,i:0,on:false,busy:false,lastQ:Date.now()-PAUSA+12000,joins:[],lastGreet:0,req:[],stopTok:0};
function hoje(){const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();}
function hojeTxt(){return new Date().toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long',year:'numeric'});}
try{const c=JSON.parse(localStorage.getItem(HK)||'null');if(c&&c.date===hoje()&&Array.isArray(c.list)&&c.list.length===12){H.list=c.list;H.date=c.date;}}catch(_){}

/* reserva sem internet: frases por signo, combinadas pela data */
const BASE={aries:'sua coragem abre portas',touro:'a paciência traz segurança',gemeos:'uma boa conversa muda o seu dia',cancer:'o carinho da família fortalece você',
  leao:'seu brilho chama atenção',virgem:'organizar a rotina traz alívio',libra:'o equilíbrio resolve um impasse',escorpiao:'sua intuição está afiada',
  sagitario:'uma novidade anima seus planos',capricornio:'o esforço começa a dar resultado',aquario:'uma ideia diferente ganha força',peixes:'sua sensibilidade guia boas escolhas'};
const CONS=['Confie no seu tempo e evite discussões desnecessárias.','Cuide do dinheiro e não faça compras por impulso.','Abra o coração para quem está por perto.',
  'Termine o que começou antes de assumir algo novo.','Descanse bem, sua energia pede pausa.','Diga o que sente com calma e verdade.','Aproveite para estudar e aprender algo novo.'];
function reserva(){const d=new Date().getDate();return SIGNOS.map(([n,,k],i)=>({s:n,t:'Hoje '+BASE[k]+'. '+CONS[(d+i)%CONS.length]}));}

function parseLista(txt){const m=String(txt||'').match(/\[[\s\S]*\]/);if(!m)return null;let a;try{a=JSON.parse(m[0]);}catch(_){return null;}
  if(!Array.isArray(a))return null;const out=SIGNOS.map(([n,,k])=>{const it=a.find(x=>x&&norm(x.signo||x.s||'').includes(k));
    const t=it&&String(it.texto||it.t||'').replace(/[*_#`>]+/g,'').replace(/\s+/g,' ').trim();return t?{s:n,t:shortAns(t,40)}:null;});
  return out.every(Boolean)?out:null;}
async function buscar(){if(H.list&&H.date===hoje())return H.list;if(H.loading)return H.loading;
  H.loading=(async()=>{let list=null;const key=S.gKey;
    if(key&&!S.sim){const prompt='Hoje é '+hojeTxt()+'. Pesquise na internet o horóscopo de HOJE para cada um dos 12 signos (Áries, Touro, Gêmeos, Câncer, Leão, Virgem, Libra, Escorpião, Sagitário, Capricórnio, Aquário, Peixes) em sites brasileiros de astrologia. Resuma o de cada signo em português do Brasil em no máximo 2 frases curtas (até 30 palavras), tom positivo e acolhedor, para ser lido em voz alta. Responda SOMENTE com um array JSON, sem nada antes ou depois, no formato [{"signo":"Áries","texto":"..."}].';
      const go=async(tools)=>{const body={contents:[{role:'user',parts:[{text:prompt}]}],generationConfig:{temperature:.6,maxOutputTokens:4096}};if(tools)body.tools=[{google_search:{}}];
        const r=await fetchT(GAPI+'models/'+encodeURIComponent(textModel())+':generateContent?key='+encodeURIComponent(key),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)},45000);
        if(!r.ok)throw await gErr(r);const j=await r.json();
        return((((j.candidates||[])[0]||{}).content||{}).parts||[]).filter(p=>p.text&&!p.thought).map(p=>p.text).join(' ');};
      try{list=parseLista(await go(true));}catch(e){console.warn('[espelho] horóscopo (busca):',e.message);}
      if(!list){try{list=parseLista(await go(false));}catch(e){console.warn('[espelho] horóscopo (sem busca):',e.message);}}
    }
    if(list){H.list=list;H.date=hoje();try{localStorage.setItem(HK,JSON.stringify({date:H.date,list}));}catch(_){}}
    else if(!H.list)H.list=reserva();
    H.loading=null;return H.list;})();
  return H.loading;}

/* ---------------- exibição e voz ---------------- */
function livre(){return S.started&&!S.cur&&!S.queue.length&&!pumping&&S.phase==='idle';}
function mostra(head,txt){const A=$('ans');$('aH').innerHTML=head;$('aQ').textContent='';$('aT').textContent='';A.classList.remove('wait','done');A.classList.add('on');
  const tok=H.stopTok,el=$('aT'),cps=14,t0=performance.now();
  return new Promise(res=>{const step=()=>{if(tok!==H.stopTok)return res();const n=Math.min(txt.length,Math.floor((performance.now()-t0)/1000*cps));el.textContent=txt.slice(0,n);
    if(n>=txt.length){A.classList.add('done');return res();}requestAnimationFrame(step);};step();});}
function some(){const A=$('ans');if(H.on){A.classList.remove('on','done','wait');}}
async function fala(head,txt,cap){const tok=H.stopTok;H.on=true;H.cap=cap||'';const p1=mostra(head,txt),p2=speakFem(txt);await Promise.all([p1,p2]);return tok===H.stopTok;}
function para(){if(!H.on&&!H.busy)return;H.stopTok++;stopVoice();some();H.on=false;H.cap='';}

function quemEntrou(){const n=H.joins.splice(0,3).map(firstName);if(!n.length)return null;
  const nomes=n.length===1?n[0]:n.slice(0,-1).join(', ')+' e '+n[n.length-1];
  return 'Seja bem-vind'+(n.length>1?'os':'o')+', '+nomes+'! Escreva o seu signo no chat para ouvir o seu horóscopo de hoje, ou escreva Espelho e faça a sua pergunta.';}

async function ciclo(){if(H.busy)return;H.busy=true;
  try{
    while(true){
      if(!S.started){await sleep(1000);continue;}
      if(!livre()||Date.now()-H.lastQ<PAUSA){if(H.on&&!livre())para();await sleep(700);continue;}
      const list=await buscar();if(!livre())continue;
      /* 1) recebe quem entrou (no máx. a cada 20 s) */
      if(H.joins.length&&Date.now()-H.lastGreet>20000){H.lastGreet=Date.now();const g=quemEntrou();
        if(g&&!(await fala('🌙 <span>Bem-vindo ao Espelho</span>',g,'Seja bem-vindo!')))continue;await sleep(1200);continue;}
      /* 2) pedido de signo feito no chat */
      let sg,quem='';
      if(H.req.length){const r=H.req.shift();sg=r.i;quem=firstName(r.name);}
      else{sg=H.i;H.i=(H.i+1)%12;}
      const [nome,ico]=SIGNOS[sg],txt=list[sg].t;
      const fraseVoz=(quem?quem+', o horóscopo de '+nome+' para hoje: ':nome+'. ')+txt;
      if(!(await fala(ico+' <span>'+nome+' · horóscopo de hoje'+(quem?' · '+esc(quem):'')+'</span>',fraseVoz,ico+' '+nome)))continue;
      await sleep(3500);
    }
  }finally{H.busy=false;}}

/* ---------------- ganchos no jogo ---------------- */
const _consult=consult;
consult=async function(e){para();try{return await _consult(e);}finally{H.lastQ=Date.now();}};
const _onChat=onChat;
onChat=function(u,txt){const s=String(txt||'');
  if(S.started&&!isTrig(s)&&s.length<=60){const n=norm(s);const i=SIGNOS.findIndex(x=>new RegExp('(^|[^a-z])'+x[2]+'([^a-z]|$)').test(n));
    if(i>=0&&!(S.cur&&S.cur.id===u.id&&S.cur.waitQ)&&findQ(u.id)<0){if(!H.req.some(r=>r.id===u.id))H.req.push({id:u.id,name:u.name,i});if(H.req.length>5)H.req.shift();return;}}
  return _onChat(u,txt);};
const _start=startGame;
startGame=function(sim){const r=_start(sim);H.lastQ=Date.now()-PAUSA+8000;H.i=Math.floor(Math.random()*12);return r;};
window.onJoin=function(u){if(!S.started||!u||!u.name)return;if(H.joins.some(x=>x===u.name))return;H.joins.push(u.name);if(H.joins.length>6)H.joins.shift();};
window.HORO=H;
setInterval(()=>{if(S.started&&!H.busy)ciclo();},1000);
/* busca o horóscopo do dia cedo, sem esperar a live ficar parada */
setTimeout(()=>{if(S.gKey&&!S.sim)buscar();},8000);
})();
