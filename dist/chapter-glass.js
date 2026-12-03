// One persistent studio continues through every chapter after the opening.
export function mountChapterGlass(reduce){
  const studio=document.createElement('div');
  studio.className='chapter-glass';studio.setAttribute('aria-hidden','true');
  studio.innerHTML='<div class="chapter-glass-object glass-long"></div><div class="chapter-glass-object glass-round"></div><div class="chapter-glass-object glass-edge"></div><div class="chapter-glass-object glass-middle"></div>';
  document.body.append(studio);
  const shapes=[...studio.children],work=document.querySelector('#work'),experience=document.querySelector('#experience');let queued=false;
  const render=()=>{
    queued=false;const vh=innerHeight;
    const workRect=work?.getBoundingClientRect();
    const experienceRect=experience?.getBoundingClientRect();
    const clamp=value=>Math.min(1,Math.max(0,value));
    const contentPresence=workRect?clamp((vh*.8-workRect.top)/(vh*.6)):0;
    const handoffProgress=reduce||!experienceRect?0:clamp((vh*.15-experienceRect.top)/(vh*.6));
    const handoff=handoffProgress*handoffProgress*(3-2*handoffProgress);
    const sweep=Math.sin(handoff*Math.PI);
    const reveal=Math.min(1,Math.max(0,(scrollY-vh*.18)/(vh*.97)));
    const entrance=reduce?(reveal===1?1:0):Math.min(1,Math.max(0,(scrollY-vh*.88)/(vh*.55)));
    const ease=entrance*entrance*(3-2*entrance);
    const travel=Math.max(0,scrollY-vh*1.43)*.7;
    studio.style.opacity=String(ease);
    shapes.forEach((shape,i)=>{
      const speed=[-.4,.28,-.48,.34,-.3][i];
      const span=vh*3.6;
      const floatingY=reduce?0:((travel*speed+span*.5)%span+span)%span-span*.5;
      const drift=reduce?0:Math.sin(travel*.001+i)*110;
      // Keep glass in view from Work onward, including Experience and Skills.
      const contentPhase=travel*.0003+i+handoff*2.4;
      const contentY=reduce?0:vh*([0,.12,-.3,.3][i]+Math.sin(contentPhase)*.07);
      const contentX=reduce?0:Math.sin(contentPhase)*45;
      const shapeY=floatingY+(contentY-floatingY)*contentPresence;
      const shapeX=drift+(contentX-drift)*contentPresence;
      const sweepX=sweep*innerWidth*[.11,-.10,-.08,.13][i];
      const sweepY=sweep*vh*[-.12,.18,-.14,-.16][i];
      const sweepTurn=sweep*[12,-16,14,-10][i];
      const entryX=(1-ease)*[-440,420,360,500,-450][i];
      shape.style.transform=`translate3d(${shapeX+entryX+sweepX}px,${(1-ease)*(180+i*65)+shapeY+sweepY}px,0) rotate(${[-42,24,28,-30,38][i]+sweepTurn+(reduce?0:Math.sin(travel*.0008+i)*12)}deg) scale(${.88+ease*.12})`;
    });
  };
  addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(render)}},{passive:true});
  addEventListener('resize',render,{passive:true});render();
}
