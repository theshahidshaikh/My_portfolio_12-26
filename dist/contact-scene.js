export function mountContactScene(section,reduce){
  if(reduce)return;
  const canvas=section.querySelector('canvas');
  const state={pointerX:0,pointerY:0,renderWidth:section.clientWidth,renderHeight:innerHeight,hero:false,heroProgress:0,impulse:0,paused:false,started:false};
  function measure(){state.renderWidth=section.clientWidth;state.renderHeight=section.querySelector('.contact-art').clientHeight;}
  measure();addEventListener('resize',measure,{passive:true});
  section.addEventListener('pointermove',event=>{const rect=section.querySelector('.contact-stage').getBoundingClientRect();state.pointerX=(event.clientX/rect.width-.5)*.5;state.pointerY=((event.clientY-rect.top)/state.renderHeight-.5)*.5;},{passive:true});
  let mounted=false;
  new IntersectionObserver(entries=>{
    state.hero=entries[0].isIntersecting;
    if(!state.hero||mounted)return;
    mounted=true;
    import('./hero-scene.js?v=contact-polish-4').then(({mountSculpture})=>mountSculpture(canvas,state,{text:"Let's work",typeface:'./assets/type/contact-script.json',signatureY:.03,pendantLift:.16,startWhen:()=>Number(section.dataset.reveal)>.35,spinControl:section.querySelector('.pendant-spin'),sceneElement:section})).then(()=>canvas.parentElement.classList.add('webgl-ready')).catch(()=>canvas.parentElement.classList.add('webgl-fallback'));
  },{rootMargin:'200px'}).observe(section);
}
