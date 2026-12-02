// One persistent studio continues through every chapter after the opening.
export function mountChapterGlass(reduce){
  const studio=document.createElement('div');
  studio.className='chapter-glass';studio.setAttribute('aria-hidden','true');
  studio.innerHTML='<div class="chapter-glass-object glass-long"></div><div class="chapter-glass-object glass-round"></div><div class="chapter-glass-object glass-edge"></div>';
  document.body.append(studio);
  const shapes=[...studio.children];let queued=false;
  const render=()=>{
    queued=false;const vh=innerHeight;
    const reveal=Math.min(1,Math.max(0,(scrollY-vh*.18)/(vh*.97)));
    const entrance=reduce?(reveal===1?1:0):Math.min(1,Math.max(0,(scrollY-vh*.88)/(vh*.55)));
    const ease=entrance*entrance*(3-2*entrance);
    const travel=Math.max(0,scrollY-vh*1.43);
    studio.style.opacity=String(ease);
    shapes.forEach((shape,i)=>{
      const depth=[.045,-.025,.065][i];
      const drift=reduce?0:Math.sin(travel*.0005+i)*65;
      const entryX=(1-ease)*[-440,420,360][i];
      shape.style.transform=`translate3d(${drift+entryX}px,${(1-ease)*(180+i*65)-Math.sin(travel*.0003)*travel*depth*.12}px,0) rotate(${[-42,24,28][i]+(reduce?0:travel*.0015*(i%2?-1:1))}deg) scale(${.88+ease*.12})`;
    });
  };
  addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(render)}},{passive:true});
  addEventListener('resize',render,{passive:true});render();
}
