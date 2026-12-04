import { mountLifeExit } from './life-exit.js?v=footer-exit-8';
import { mediaManifest } from './media-manifest.js';
import { mountDeferredMedia } from './media-loading.js';

export function mountLifePhotoWall(wall,photos,reduce){
  const thoughts=[
    'Small steps still move you forward.',
    'Build a life you’re proud to live.',
    'Success grows from showing up.',
    'Make room for the moments that matter.'
  ];
  const media=[...photos];
  for(let i=media.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [media[i],media[j]]=[media[j],media[i]];
  }
  wall.innerHTML=media.map(([file,alt,,poster,width=1280,height=720],index)=>{
    const video=file.endsWith('.mp4');
    const image=mediaManifest[file];
    const variants=image?.variants;
    const content=video
      ?`<video data-src="assets/field-notes/${file}" data-poster="assets/field-notes/${poster}" aria-label="${alt}" width="${width}" height="${height}" muted loop controls playsinline preload="none"></video>`
      :`<img data-src="assets/field-notes/${variants?.[0][0]||file}"${variants?` data-srcset="${variants.map(([src,size])=>`assets/field-notes/${src} ${size}w`).join(', ')}" sizes="(max-width:700px) 45vw, (max-width:1100px) 30vw, 23vw"`:''} alt="${alt}" width="${image?.width||480}" height="${image?.height||320}" loading="lazy" decoding="async" draggable="false">`;
    const thought=index%7===4?`<blockquote class="life-photo-frame life-quote-card life-quote-card--${Math.floor(index/7)%2}"><p>${thoughts[Math.floor(index/7)]}</p></blockquote>`:'';
    return `<figure class="life-photo-frame${video&&width>height?' life-photo-frame--wide':''}">${content}</figure>${thought}`;
  }).join('');
  mountDeferredMedia(wall);
  const frames=[...wall.children];
  let bottomFrame;
  function finishBottom(){
    cancelAnimationFrame(bottomFrame);
    bottomFrame=requestAnimationFrame(()=>{
      wall.querySelectorAll('.life-bottom-quote').forEach(card=>card.remove());
      const style=getComputedStyle(wall),columns=style.gridTemplateColumns.split(' ').length;
      const gap=parseFloat(style.columnGap),columnWidth=(wall.clientWidth-gap*(columns-1))/columns;
      const ends=Array(columns).fill(1);
      frames.forEach(frame=>{
        const column=Math.round(frame.offsetLeft/(columnWidth+gap));
        const span=frame.classList.contains('life-photo-frame--wide')?2:1;
        const end=Math.ceil((frame.offsetTop+frame.offsetHeight+gap)/8)+1;
        for(let i=column;i<Math.min(columns,column+span);i++)ends[i]=Math.max(ends[i],end);
      });
      const end=Math.max(...ends);
      ends.forEach((start,column)=>{
        const height=(end-start)*8-gap;
        if(height<1)return;
        const quote=document.createElement('blockquote');
        quote.className='life-quote-card life-quote-card--1 life-bottom-quote';
        quote.style.cssText=`grid-column:${column+1};grid-row:${start}/${end};height:${height}px;padding:${height<110?0:20}px;border-radius:12px`;
        if(height>=28)quote.innerHTML=height>=110?`<p>${thoughts[column%thoughts.length]}</p>`:'<p style="font-size:12px;letter-spacing:.08em">KEEP GROWING.</p>';
        else quote.setAttribute('aria-hidden','true');
        wall.append(quote);
      });
    });
  }
  function size(frame){
    const item=frame.firstElementChild;
    const gap=parseFloat(getComputedStyle(wall).columnGap);
    const ratio=(item.naturalWidth||item.videoWidth||item.width)/(item.naturalHeight||item.videoHeight||item.height);
    const height=frame.classList.contains('life-quote-card')?frame.offsetHeight:frame.clientWidth/ratio+2;
    frame.style.gridRowEnd=`span ${Math.ceil((height+gap)/8)}`;
    finishBottom();
  }
  frames.forEach(frame=>{
    size(frame);
    frame.firstElementChild.addEventListener('load',()=>size(frame));
    frame.firstElementChild.addEventListener('loadedmetadata',()=>size(frame));
  });
  let lastWidth=0;
  new ResizeObserver(([entry])=>{
    if(Math.abs(entry.contentRect.width-lastWidth)<.5)return;
    lastWidth=entry.contentRect.width;
    wall.querySelectorAll('.life-bottom-quote').forEach(card=>card.remove());
    frames.forEach(size);
  }).observe(wall);
  document.fonts.ready.then(()=>frames.forEach(size));
  const section=wall.closest('#field-notes');
  let runway=0;
  function measure(){
    runway=reduce?0:innerHeight*(innerWidth<=700?.35:.75);
    section.style.setProperty('--life-zoom-runway',`${runway}px`);
  }
  if(!reduce){
    section.classList.add('life-zoom-gallery');
    const spacer=document.createElement('div');
    spacer.className='life-zoom-spacer';spacer.setAttribute('aria-hidden','true');
    section.append(spacer);
  }
  measure();
  addEventListener('resize',measure,{passive:true});
  const viewport=wall.closest('.life-viewport');
  const exit=mountLifeExit(section,viewport,reduce,()=>runway);
  const heading=section.querySelector('.life-photo-heading');
  let previousProgress=-1;
  let previousExit=false;
  function render(){
    const top=section.getBoundingClientRect().top;
    if(top>innerHeight+200&&!previousExit)return {exiting:false};
    const exitState=exit.render();
    previousExit=exitState.exiting;
    if(reduce)return exitState;
    const progress=Math.max(0,Math.min(1,-top/runway));
    const eased=progress*progress*(3-2*progress);
    if(progress!==previousProgress){
      wall.style.transform=`scale(${.76+.24*eased})`;
      heading.style.transform=`translateY(${16*(1-eased)}px)`;
      wall.style.willChange=progress<1?'transform':'auto';
      previousProgress=progress;
    }
    if(!exitState.exiting)viewport.style.transform=`translateY(${Math.max(0,Math.min(runway,-top))}px)`;
    return exitState;
  }
  return {render};
}
