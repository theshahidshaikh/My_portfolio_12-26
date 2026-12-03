export function mountExperience(section,gsap,ScrollTrigger,reduce){
  if(!gsap||!ScrollTrigger||reduce)return;
  const cards=[...section.querySelectorAll('.career-card')];
  const heading=section.querySelector('.career-heading');
  const media=gsap.matchMedia();
  media.add('(min-width:701px) and (min-height:650px), (max-width:700px) and (min-height:800px)',()=>{
    section.classList.add('experience--stacked');
    const timeline=gsap.timeline({scrollTrigger:{trigger:section,start:'top top',end:'bottom bottom',scrub:true,invalidateOnRefresh:true}});
    timeline.fromTo(heading,{y:140,opacity:0},{y:0,opacity:1,duration:.55,ease:'power2.out'},0);
    cards.forEach((card,i)=>{
      const entry=i===0?.25:i+.1;
      timeline.fromTo(card,{y:()=>innerHeight*.85,opacity:1,visibility:'visible'},{y:0,opacity:1,visibility:'visible',duration:.75,ease:'power2.out'},entry);
      for(let previous=0;previous<i;previous++){
        timeline.to(cards[previous],{scale:1-(i-previous)*.035,y:-(i-previous)*18,duration:.75,ease:'power2.out'},entry);
      }
    });
    timeline.to({}, {duration:.45});
    return()=>section.classList.remove('experience--stacked');
  });
}
