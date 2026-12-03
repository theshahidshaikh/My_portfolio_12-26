export function mountLifePhotoWall(wall,photos,reduce){
  const images=photos.filter(([file])=>!file.endsWith('.mp4'));
  const count=reduce?images.length:24;
  wall.innerHTML=Array.from({length:count},(_,index)=>{
    const [file,alt]=images[index%images.length];
    return `<figure class="life-photo-frame"${index>=images.length?' aria-hidden="true"':''}><img src="assets/field-notes/${file}" alt="${alt}" width="480" height="320" decoding="async" draggable="false"></figure>`;
  }).join('');
  if(reduce)return {render(){}};
  const section=wall.closest('#field-notes'),frames=[...wall.children];
  const backdrop=section.querySelector('.life-parallax');
  const clamp=value=>Math.max(0,Math.min(1,value));
  let positions=[],rowTravel=[];
  function layout(){
    const gap=innerWidth<=700?12:18,pad=innerWidth<=700?22:48;
    const height=Math.min(innerWidth<=700?200:220,(wall.clientHeight-gap)/2);
    const widths=[pad,pad+72];
    positions=frames.map((frame,index)=>{
      const row=index%2,image=frame.firstElementChild;
      const natural=image.naturalWidth/image.naturalHeight;
      const ratio=Number.isFinite(natural)&&natural>0?natural:1;
      const width=height*ratio,x=widths[row],y=row*(height+gap);
      widths[row]+=width+gap;
      frame.style.width=`${width}px`;frame.style.height=`${height}px`;
      return {x,y,row};
    });
    rowTravel=widths.map(width=>Math.max(0,width-innerWidth+pad));
  }
  function render(){
    const rect=section.getBoundingClientRect();
    const progress=clamp(-rect.top/Math.max(1,rect.height-innerHeight));
    frames.forEach((frame,index)=>{
      const {x,y,row}=positions[index];
      frame.style.transform=`translate(${x-rowTravel[row]*(1-progress)}px,${y}px)`;
    });
    backdrop.style.setProperty('--life-parallax',String(progress));
    const exit=clamp((progress-.83)/.17);
    wall.style.opacity=String(1-exit*exit*(3-2*exit));
    section.querySelector('.life-photo-heading').style.opacity=String(1-exit);
  }
  layout();
  Promise.all(frames.map(frame=>frame.firstElementChild.decode().catch(()=>{}))).then(()=>{layout();render()});
  addEventListener('resize',()=>{layout();render()},{passive:true});
  return {render};
}
