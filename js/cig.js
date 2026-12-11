/* 🔮 Cigana animada: foto fixa com cabeça e olhos em movimento (sem câmera, sem IA) */
function makeCigana(img){
  var IW=img.naturalWidth||480,IH=img.naturalHeight||640,k=IW/480;
  /* olhos na foto 480x640 */
  var EY=[{x:186.5,y:211.5,rx:16.5,ry:8.6},{x:277.5,y:208,rx:15.8,ry:8.2}];
  var PIV={x:240,y:400};
  /* camada da cabeça com borda suave */
  var hc=document.createElement('canvas');hc.width=IW;hc.height=IH;var hg=hc.getContext('2d');
  hg.drawImage(img,0,0,IW,IH);hg.globalCompositeOperation='destination-in';
  hg.save();hg.translate(240*k,200*k);hg.scale(1,1.45);var gr=hg.createRadialGradient(0,0,62*k,0,0,108*k);
  gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(.7,'rgba(0,0,0,.85)');gr.addColorStop(1,'rgba(0,0,0,0)');hg.fillStyle=gr;hg.fillRect(-300*k,-300*k,600*k,600*k);hg.restore();
  /* cor da pálpebra: média da pele logo acima de cada olho */
  var LC=EY.map(function(e){try{var c=document.createElement('canvas');c.width=IW;c.height=IH;var cg=c.getContext('2d');cg.drawImage(img,0,0,IW,IH);
    var d=cg.getImageData(Math.round((e.x-e.rx*.5)*k),Math.round((e.y+e.ry+9)*k),Math.max(1,Math.round(e.rx*k)),Math.max(1,Math.round(3*k))).data,r=0,gg=0,b=0,n=d.length/4;
    for(var j=0;j<d.length;j+=4){r+=d[j];gg+=d[j+1];b+=d[j+2];}return[r/n|0,gg/n|0,b/n|0];}catch(_){return[150,105,85];}});
  function drawLid(g,e,lid,sx,sy,c){var L=(e.x-e.rx-1)*sx,R=(e.x+e.rx+1)*sx,T=(e.y-e.ry-1)*sy,mx=e.x*sx;
    var mid=T+(e.ry*2+3.5)*sy*lid,cor=Math.min(mid,e.y*sy),ctl=2*mid-cor;
    var sk=function(f,a){return 'rgba('+(c[0]*f|0)+','+(c[1]*f*.97|0)+','+(c[2]*f*.95|0)+','+(a==null?1:a)+')';};
    g.save();g.beginPath();g.ellipse(e.x*sx,e.y*sy,(e.rx+.6)*sx,(e.ry+.9)*sy,0,0,Math.PI*2);g.clip();
    g.beginPath();g.moveTo(L,T-3*sy);g.lineTo(R,T-3*sy);g.lineTo(R,cor);g.quadraticCurveTo(mx,ctl,L,cor);g.closePath();
    var gr=g.createLinearGradient(0,T,0,mid+1);gr.addColorStop(0,sk(.7));gr.addColorStop(.4,sk(.95));gr.addColorStop(.85,sk(1.02));gr.addColorStop(1,sk(.78));
    if('filter' in g)g.filter='blur('+(.7*sx).toFixed(2)+'px)';g.fillStyle=gr;g.fill();
    var hl=g.createRadialGradient(mx,T+(mid-T)*.45,0,mx,T+(mid-T)*.45,e.rx*sx);hl.addColorStop(0,'rgba(255,235,215,.16)');hl.addColorStop(1,'rgba(255,235,215,0)');g.fillStyle=hl;g.fill();
    if('filter' in g)g.filter='none';
    g.beginPath();g.moveTo(R,cor);g.quadraticCurveTo(mx,ctl,L,cor);
    g.strokeStyle='rgba(28,16,12,'+(.3+.6*lid)+')';g.lineWidth=Math.max(1.2,1.8*sy);g.lineCap='round';g.stroke();g.restore();}
  /* estado */
  var S={gx:0,gy:0,tx:0,ty:0,nextLook:1.5,blinkT:-1,nextBlink:2.2,last:0};
  function rnd(a,b){return a+Math.random()*(b-a);}
  function almond(g,e,sx,sy){g.beginPath();g.ellipse(e.x*sx,e.y*sy,e.rx*sx,e.ry*sy,0,0,Math.PI*2);}
  var draw=function(g,W,H,t,talk){
    var dt=S.last?Math.min(.1,t-S.last):.016;S.last=t;
    /* olhar: pula para um ponto e fica um tempo (como gente) */
    if(t>S.nextLook){var r=Math.random();
      if(r<.45){S.tx=0;S.ty=0;}else{S.tx=rnd(-1,1);S.ty=rnd(-.5,.4);}
      S.nextLook=t+(S.tx===0?rnd(1.8,4):rnd(.7,2));}
    var sp=1-Math.pow(.0005,dt);S.gx+=(S.tx-S.gx)*sp;S.gy+=(S.ty-S.gy)*sp;
    /* piscar */
    if(t>S.nextBlink&&S.blinkT<0){S.blinkT=0;S.nextBlink=t+(Math.random()<.2?.35:rnd(2.5,5.5));}
    var lid=0;if(S.blinkT>=0){S.blinkT+=dt;var b=S.blinkT/.17;lid=b<.5?b*2:b<1?2-b*2:0;if(b>=1)S.blinkT=-1;lid=Math.max(0,Math.min(1,lid));}
    /* cabeça: balanço lento + acompanha o olhar + leve aceno quando fala */
    var ang=(Math.sin(t*.55)*.8+Math.sin(t*.23+1)*.45)*Math.PI/180+S.gx*.5*Math.PI/180;
    var hx=Math.sin(t*.4)*.8+S.gx*1.2,hy=Math.sin(t*.9)*.6+(talk?Math.sin(t*5.2)*.9:0);
    var br=1+Math.sin(t*1.1)*.004;
    /* desenha base (corpo respira) */
    var sx=W/480,sy=H/640;g.save();
    g.translate(W/2,H*.95);g.scale(1.06*br,1.06*br);g.translate(-W/2,-H*.95);
    g.drawImage(img,0,0,W,H);
    /* cabeça por cima, girando no pescoço */
    g.save();g.translate(PIV.x*sx+hx*sx,PIV.y*sy+hy*sy);g.rotate(ang);g.translate(-PIV.x*sx,-PIV.y*sy);
    g.drawImage(hc,0,0,W,H);
    /* olhos */
    for(var i=0;i<2;i++){var e=EY[i];
      g.save();almond(g,{x:e.x,y:e.y,rx:e.rx*.9,ry:e.ry*.92},sx,sy);g.clip();
      var dx=S.gx*e.rx*.22,dy=S.gy*e.ry*.28;
      var p=8;g.drawImage(img,(e.x-e.rx-p)*k,(e.y-e.ry-p)*k,(e.rx+p)*2*k,(e.ry+p)*2*k,(e.x-e.rx-p+dx)*sx,(e.y-e.ry-p+dy)*sy,(e.rx+p)*2*sx,(e.ry+p)*2*sy);
      g.restore();
      /* pálpebra descendo (cor da pálpebra amostrada da foto) */
      if(lid>0)drawLid(g,e,lid,sx,sy,LC[i]);
    }
    g.restore();g.restore();
  };
  draw.S=S;return draw;
}
