export function mountLoadingScreen(reduce){
  const intro=document.querySelector('#intro');
  if(!intro)return {closed:true,update(){},finish(){}};
  const phase=intro.querySelector('#loadPhase'),count=intro.querySelector('#loadCount'),bar=intro.querySelector('.intro-bar');
  let closed=false,progress=0;
  document.body.classList.add('is-loading');
  function update(message,value){
    if(closed)return;
    progress=Math.max(progress,value);
    phase.textContent=message;
    count.textContent=`${Math.round(progress*100)}%`;
    bar.style.transform=`scaleX(${progress})`;
    intro.querySelector('[role="progressbar"]').setAttribute('aria-valuenow',String(Math.round(progress*100)));
  }
  function finish(fallback=false){
    if(closed)return;
    update(fallback?'Ready — animation unavailable':'Ready',1);
    closed=true;clearTimeout(timeout);
    document.body.classList.remove('is-loading');
    intro.classList.add('is-complete');
    intro.addEventListener('transitionend',event=>{if(event.target===intro&&event.propertyName==='transform')intro.remove();});
    setTimeout(()=>intro.remove(),reduce?0:1000);
    dispatchEvent(new Event('resize'));
  }
  const timeout=setTimeout(()=>{dispatchEvent(new Event('hero-fallback'));finish(true);},15000);
  update('Loading animation',.08);
  return {update,finish,get closed(){return closed;}};
}
