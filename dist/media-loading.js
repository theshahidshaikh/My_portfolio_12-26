export function mountDeferredMedia(container){
  function load(item){
    if(!item.dataset.src)return;
    if(item.dataset.srcset){item.srcset=item.dataset.srcset;delete item.dataset.srcset;}
    if(item.dataset.poster){item.poster=item.dataset.poster;delete item.dataset.poster;}
    item.src=item.dataset.src;delete item.dataset.src;
    if(item.tagName==='VIDEO')item.load();
  }
  const near=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
    if(!isIntersecting)return;
    load(target);near.unobserve(target);
  }),{rootMargin:'700px'});
  container.querySelectorAll('[data-src]').forEach(item=>near.observe(item));
  const visible=new Set();
  function update(video){
    if(visible.has(video)&&!document.hidden){load(video);video.autoplay=true;video.play().catch(()=>{});}
    else {video.autoplay=false;video.pause();}
  }
  const playback=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
    if(isIntersecting)visible.add(target);else visible.delete(target);
    update(target);
  }),{threshold:.05});
  container.querySelectorAll('video').forEach(video=>playback.observe(video));
  document.addEventListener('visibilitychange',()=>container.querySelectorAll('video').forEach(update));
}
