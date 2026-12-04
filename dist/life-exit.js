export function mountLifeExit(section,viewport,reduce,getZoomRunway){
  const contact=document.querySelector('#contact');
  if(reduce)return {render(){return {exiting:contact.getBoundingClientRect().top<=100}}};
  const spacer=document.createElement('div');
  spacer.className='life-exit-spacer';spacer.setAttribute('aria-hidden','true');
  const placeholder=document.createElement('div');
  placeholder.hidden=true;placeholder.setAttribute('aria-hidden','true');
  viewport.after(placeholder);
  const panel=document.createElement('div');
  panel.className='life-exit-panel';panel.hidden=true;
  section.append(spacer,panel);
  let active=false,runway=1,dust;
  function measure(){
    runway=Math.max(1,innerHeight*.7);
    // Pin Contact underneath Life for the short reveal, then resume normal scrolling.
    const bottomPadding=parseFloat(getComputedStyle(section).paddingBottom);
    spacer.style.height=`${Math.max(0,runway+40-bottomPadding)}px`;
    contact.style.marginTop=`${-runway-innerHeight}px`;
    contact.style.setProperty('--contact-reveal-runway',`${runway}px`);
  }
  measure();addEventListener('resize',measure,{passive:true});
  function render(){
    const height=viewport.offsetHeight;
    if(active)placeholder.style.height=`${height}px`;
    const top=section.getBoundingClientRect().top+scrollY;
    const padding=parseFloat(getComputedStyle(section).paddingTop);
    const start=top+padding+getZoomRunway()+height+40-innerHeight;
    const lift=Math.max(0,Math.min(runway,scrollY-start));
    const exiting=scrollY>=start;
    if(exiting&&!active){
      placeholder.style.height=`${height}px`;placeholder.hidden=false;
      panel.hidden=false;panel.append(viewport);
      dust=document.querySelector('.life-dust');
      if(dust)panel.prepend(dust);
      active=true;
    }else if(!exiting&&active){
      section.insertBefore(viewport,placeholder);placeholder.hidden=true;
      if(dust)section.prepend(dust);
      panel.hidden=true;active=false;
      viewport.style.removeProperty('top');
    }
    document.body.classList.toggle('life-exit-active',exiting);
    const progress=lift/runway;
    contact.dataset.reveal=exiting?String(progress):'0';
    if(exiting){
      const shrink=Math.min(1,progress/.45);
      const radius=56*shrink*shrink*(3-2*shrink);
      const scale=1-.1*shrink*shrink*(3-2*shrink);
      const panelHeight=innerHeight*(1-progress)/scale;
      panel.style.height=`${panelHeight}px`;
      panel.style.transformOrigin='50% 0';
      panel.style.transform=`scale(${scale})`;
      panel.style.visibility=progress>=1?'hidden':'visible';
      panel.style.borderRadius=`0 0 ${radius}px ${radius}px`;
      panel.style.clipPath=`inset(0 round 0 0 ${radius}px ${radius}px)`;
      viewport.style.top=`${panelHeight-height-40}px`;
      viewport.style.transform='none';
    }
    document.body.classList.toggle('contact-in-view',exiting&&innerHeight*(1-progress)<=80);
    return {exiting};
  }
  return {render};
}
