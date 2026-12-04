// The introduction keeps its scroll sequence while soft studio reflections
// move independently behind the live text and portrait.
export function mountIntroMotion(section, gsap, ScrollTrigger, reduce) {
  const stage = section.querySelector('.intro-stage');
  const viewport = stage.querySelector('.intro-viewport');
  const grid = document.createElement('div');
  grid.className = 'intro-wall-grid';
  grid.setAttribute('aria-hidden', 'true');
  const field = document.createElement('div');
  field.className = 'intro-light-field';
  field.setAttribute('aria-hidden', 'true');
  field.innerHTML = '<i class="intro-pointer-ray"></i><i class="intro-ray intro-ray-a"></i><i class="intro-ray intro-ray-b"></i><i class="intro-ray intro-ray-c"></i>';
  viewport.prepend(grid,field);
  if (reduce || !gsap || !ScrollTrigger) return;

  const media = gsap.matchMedia();
  media.add('(min-width:901px) and (min-height:620px)', () => {
    const track = viewport.querySelector('.intro-feature-track');
    const steps = track.childElementCount - 1;
    const distance = () => track.offsetHeight * steps;
    stage.classList.add('is-sequenced');
    gsap.set(stage, { '--intro-travel': `calc(var(--intro-step) * ${steps})` });

    // Move the entire column one pixel for each pixel of page scroll.
    gsap.to(track, {
      y: () => -distance(),
      ease: 'none',
      scrollTrigger: {
        trigger: stage,
        start: () => `top+=${innerHeight*.6} top`,
        end: () => `+=${distance()}`,
        scrub: true,
        invalidateOnRefresh: true
      }
    });
    // Keep the final card pinned while both columns leave horizontally.
    gsap.fromTo(stage,{'--intro-exit-photo':'0px','--intro-exit-card-x':'0px','--intro-exit-card-y':'0px'}, {
      '--intro-exit-photo':()=>`${-innerWidth*.75}px`,
      '--intro-exit-card-x':()=>`${-innerWidth*1.1}px`,
      '--intro-exit-card-y':()=>`${-innerHeight*.3}px`,
      ease:'none',scrollTrigger:{trigger:stage,start:()=>`top+=${distance()+innerHeight*.8} top`,end:()=>`+=${innerHeight}`,scrub:true,invalidateOnRefresh:true}
    });
    return () => stage.classList.remove('is-sequenced');
  });

  media.add({desktop:'(min-width:901px)',small:'(min-width:701px) and (max-width:900px)'}, context=>{
    const small = context.conditions.small;
    gsap.fromTo(section.querySelector('.about-portrait-scene'),
      {x:small?-80:-innerWidth*.65,y:small?60:30,scale:.98},
      {x:0,y:0,scale:1,ease:'power2.out',scrollTrigger:{trigger:section,start:'top -15%',end:'top -55%',scrub:true,invalidateOnRefresh:true}});

    gsap.fromTo(field,{yPercent:-5,scale:1.04},{yPercent:7,scale:1.08,ease:'none',scrollTrigger:{trigger:section,start:'top bottom',end:'bottom top',scrub:1.2,invalidateOnRefresh:true}});
  });
}
