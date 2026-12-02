// Original outlined illustrations, not text labels on falling rectangles.
export function mountHeroParticles(canvas,state,reducedMotion){
  if(reducedMotion)return {burst(){}};
  const ctx=canvas.getContext('2d');if(!ctx)return {burst(){}};
  let w=0,h=0,last=0,lastSpawn=0,lastPoint=null,particles=[],serial=0;
  const resize=()=>{w=innerWidth;h=innerHeight;const dpr=Math.min(devicePixelRatio,1.5);canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);};
  resize();addEventListener('resize',resize,{passive:true});
  function spawn(x,y,burst=false){
    if(!state.hero||state.paused||particles.length>=(w<700?8:12))return;
    particles.push({x,y,vx:(Math.random()-.5)*(burst?150:65),vy:burst?-130:-25,age:0,life:2.6+Math.random()*.6,rotation:(Math.random()-.5)*.5,spin:(Math.random()-.5)*1.4,shape:serial++%5,size:(w<700?34:48)*(.85+Math.random()*.3)});
  }
  addEventListener('pointermove',event=>{
    const now=performance.now(),distance=lastPoint?Math.hypot(event.clientX-lastPoint.x,event.clientY-lastPoint.y):100;
    if(now-lastSpawn<145||distance<28)return;
    lastSpawn=now;lastPoint={x:event.clientX,y:event.clientY};spawn(event.clientX,event.clientY);
  },{passive:true});
  function burst(x,y){for(let i=0;i<4;i++)spawn(x+(Math.random()-.5)*35,y+(Math.random()-.5)*30,true);}
  function icon(shape){
    ctx.lineWidth=.035;ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle='#37627a';
    const fill=ctx.createLinearGradient(-.4,-.4,.4,.4);fill.addColorStop(0,'#ffffff');fill.addColorStop(1,'#9cc9e4');ctx.fillStyle=fill;
    if(shape===0){
      // Raised software cursor, with its own silhouette rather than a badge.
      ctx.beginPath();ctx.moveTo(-.28,-.45);ctx.lineTo(-.28,.35);ctx.lineTo(-.07,.17);ctx.lineTo(.10,.46);ctx.lineTo(.26,.37);ctx.lineTo(.10,.10);ctx.lineTo(.42,.06);ctx.closePath();ctx.fill();ctx.stroke();
    }else if(shape===1){
      // Connected AI nodes: free-floating, no enclosing card.
      const nodes=[[-.36,.25],[0,-.36],[.36,.22],[0,.36]];
      ctx.beginPath();for(const [a,b] of [[0,1],[1,2],[2,3],[3,0],[0,2]]){ctx.moveTo(...nodes[a]);ctx.lineTo(...nodes[b]);}ctx.stroke();
      for(const [x,y] of nodes){ctx.beginPath();ctx.arc(x,y,.10,0,Math.PI*2);ctx.fill();ctx.stroke();}
    }else if(shape===2){
      // Hand-drawn code chevrons and slash, outlined like a die-cut sticker.
      const paths=[[[-.19,-.28],[-.44,0],[-.19,.28]],[[.19,-.28],[.44,0],[.19,.28]],[[.09,-.37],[-.09,.37]]];
      for(const path of paths){ctx.beginPath();path.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle='#ffffff';ctx.lineWidth=.14;ctx.stroke();ctx.strokeStyle='#5488a7';ctx.lineWidth=.055;ctx.stroke();}
    }else if(shape===3){
      // A processor with visible pins and a nested silicon core.
      ctx.beginPath();for(const p of [-.23,0,.23]){ctx.moveTo(p,-.48);ctx.lineTo(p,-.30);ctx.moveTo(p,.30);ctx.lineTo(p,.48);ctx.moveTo(-.48,p);ctx.lineTo(-.30,p);ctx.moveTo(.30,p);ctx.lineTo(.48,p);}ctx.lineWidth=.055;ctx.stroke();
      ctx.beginPath();ctx.roundRect(-.32,-.32,.64,.64,.09);ctx.fill();ctx.stroke();ctx.fillStyle='#d4ff3f';ctx.beginPath();ctx.roundRect(-.16,-.16,.32,.32,.04);ctx.fill();ctx.lineWidth=.025;ctx.stroke();
    }else{
      // Isometric data cube, shaded on three faces.
      const face=(points,color)=>{ctx.fillStyle=color;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();ctx.stroke();};
      face([[0,-.44],[.39,-.21],[0,.02],[-.39,-.21]],'#f6fcff');face([[-.39,-.21],[0,.02],[0,.46],[-.39,.22]],'#a9cfe5');face([[0,.02],[.39,-.21],[.39,.22],[0,.46]],'#d4e9f4');
    }
  }
  function draw(time){
    requestAnimationFrame(draw);if(document.hidden){last=time;return;}
    if(time-last<1000/30)return;const dt=Math.min(.05,(time-last)*.001);last=time;
    ctx.clearRect(0,0,w,h);
    if(!state.hero){particles=[];canvas.dataset.particleCount='0';return;}
    const opacity=1-Math.max(0,(state.heroProgress-.65)/.35);
    for(const p of particles){
      if(!state.paused){p.age+=dt;p.vy+=115*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rotation+=p.spin*dt;}
      ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rotation);ctx.scale(p.size,p.size);
      ctx.globalAlpha=Math.min(1,(p.life-p.age)*2)*Math.min(1,p.age*10)*opacity;
      ctx.shadowColor='#315a6b22';ctx.shadowBlur=7;ctx.shadowOffsetY=3;icon(p.shape);ctx.restore();
    }
    particles=particles.filter(p=>p.age<p.life&&p.y<h+70);canvas.dataset.particleCount=String(particles.length);
  }
  requestAnimationFrame(draw);return {burst};
}
