export function mountAtmosphere(canvas, reducedMotion) {
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  let width=innerWidth,height=innerHeight,lastFrame=0,pointer={x:.5,y:.5};
  const resize=()=>{width=innerWidth;height=innerHeight;const ratio=Math.min(devicePixelRatio,1.5);canvas.width=width*ratio;canvas.height=height*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);};
  resize();addEventListener('resize',resize,{passive:true});
  addEventListener('pointermove',event=>{pointer.x=event.clientX/width;pointer.y=event.clientY/height;},{passive:true});
  const draw=time=>{
    if(!reducedMotion)requestAnimationFrame(draw);
    if(document.hidden||(!reducedMotion&&time-lastFrame<1000/28))return;
    if(document.body.classList.contains('olive-world')||document.body.classList.contains('contact-in-view')||document.querySelector('#chapterBackdrop').style.opacity==='1'||(document.body.dataset.scene==='hero'&&document.body.classList.contains('hero-webgl')))return;
    lastFrame=time;
    const light=true;
    const ink='132,102,174';
    const phase=reducedMotion?0:time*.00014;
    const scroll=scrollY*.0003;
    ctx.clearRect(0,0,width,height);
    // Flowing contour ribbons form a continuous field through the whole page.
    const ribbons=width<700?18:29;
    for(let line=0;line<ribbons;line++){
      ctx.beginPath();
      for(let step=0;step<=75;step++){
        const x=(step/75)*width;
        const n=x/width;
        const wave=Math.sin(n*4.6+phase+line*.10+scroll)*height*.11;
        const bend=Math.cos(n*7.1-phase*.65+line*.045)*height*.075;
        const pointerBend=Math.exp(-((n-pointer.x)**2)*14)*(pointer.y-.5)*height*.18;
        const y=height*.21+line*(height*.025)+wave+bend+pointerBend;
        if(step===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      }
      ctx.strokeStyle=`rgba(${ink},${light?.045:.08})`;ctx.lineWidth=line%6===0?.9:.5;ctx.stroke();
    }
    // Quiet tracking points give the field depth without sitting over the copy.
    for(let i=0;i<11;i++){
      const x=((i*.173+phase*.025)%1)*width;
      const y=(.15+((i*.291)% .7))*height+Math.sin(phase+i)*12;
      const r=i%3===0?2:1;
      ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=`rgba(${ink},${light?.13:.24})`;ctx.fill();
      if(i%3===0){ctx.beginPath();ctx.moveTo(x-7,y);ctx.lineTo(x+7,y);ctx.moveTo(x,y-7);ctx.lineTo(x,y+7);ctx.strokeStyle=`rgba(${ink},${light?.08:.12})`;ctx.lineWidth=.5;ctx.stroke();}
    }
  };
  requestAnimationFrame(draw);
  if(reducedMotion)addEventListener('scroll',()=>draw(0),{passive:true});
}
