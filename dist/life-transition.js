export function mountLifeTransition(section,reduce){
  section.classList.add('letter-transition');
  const dust=document.createElement('div');dust.className='life-dust';dust.setAttribute('aria-hidden','true');
  dust.innerHTML=Array.from({length:40},(_,i)=>`<i style="left:${(i*37+13)%100}%;top:${(i*53+7)%100}%;--dust-size:${i%4?1.3:2.2}px;--dust-time:${14+i%7}s;--dust-delay:${-i*.9}s"></i>`).join('');
  const life=document.querySelector('#field-notes');
  life.prepend(dust);
  if(reduce)return {measure(){},render(){document.body.classList.toggle('life-clear-header',section.getBoundingClientRect().top<=innerHeight*.1);return life.getBoundingClientRect().top<innerHeight*.6}};
  const scene=section.querySelector('.eclipse-scene');
  const copy=section.querySelector('.life-quote-copy');
  const letter=section.querySelector('.life-zoom-letter');
  const cue=section.querySelector('.life-quote-cue');
  const heading=copy.querySelector('h2'),caption=copy.querySelector('p');
  const ns='http://www.w3.org/2000/svg';
  const vector=document.createElementNS(ns,'svg');
  vector.classList.add('life-vector-quote');vector.setAttribute('aria-hidden','true');
  scene.append(vector);
  const glyphs=document.createElementNS(ns,'g');vector.append(glyphs);
  life.classList.add('life-arrival');
  const clamp=value=>Math.max(0,Math.min(1,value));
  const ease=value=>value*value*(3-2*value);
  let coverScale=1,focusScale=1,pointX=0,pointY=0,width=1,height=1;
  function measure(){
    const rect=letter.getBoundingClientRect(),frame=scene.getBoundingClientRect();
    pointX=rect.left-frame.left+rect.width*.5;pointY=rect.top-frame.top+rect.height*.52;
    width=frame.width;height=frame.height;
    glyphs.replaceChildren();
    glyphs.removeAttribute('transform');
    vector.setAttribute('viewBox',`0 0 ${width} ${height}`);
    // Scale vector glyphs inside a stable SVG viewport so font metrics stay fixed.
    heading.querySelectorAll('.life-quote-line').forEach(line=>{
      const probe=document.createElement('span');
      probe.style.cssText='display:inline-block;width:0;height:0;vertical-align:baseline';
      line.append(probe);const baseline=probe.getBoundingClientRect().top-frame.top;probe.remove();
      [...line.childNodes].forEach(part=>{
        const node=part.nodeType===Node.TEXT_NODE?part:part.firstChild;
        if(!node?.textContent)return;
        const range=document.createRange();range.selectNodeContents(node);
        const bounds=range.getBoundingClientRect(),style=getComputedStyle(part.nodeType===Node.TEXT_NODE?line:part);
        const glyph=document.createElementNS(ns,part===letter?'path':'text');
        glyph.setAttribute('x',String(bounds.left-frame.left));glyph.setAttribute('y',String(baseline));
        glyph.style.fontFamily=style.fontFamily;glyph.style.fontSize=style.fontSize;glyph.style.fontWeight=style.fontWeight;glyph.style.letterSpacing=style.letterSpacing;glyph.style.whiteSpace='pre';
        glyph.setAttribute('fill',style.color);
        if(part===letter){
          // Exact Anton T outline (100-unit em), kept as vectors at extreme zoom.
          const unit=parseFloat(style.fontSize)/100,x=bounds.left-frame.left;
          const outline=[[28.369140625,0],[11.181640625,0],[11.181640625,-69.43359375],[.9765625,-69.43359375],[.9765625,-85.9375],[38.57421875,-85.9375],[38.57421875,-69.43359375],[28.369140625,-69.43359375]];
          glyph.setAttribute('d',outline.map(([gx,gy],i)=>`${i?'L':'M'}${x+gx*unit},${baseline+gy*unit}`).join(' ')+'Z');
          glyph.setAttribute('data-life-t','');
        }else glyph.textContent=node.textContent.toUpperCase();
        glyphs.append(glyph);
      });
    });
    vector.setAttribute('preserveAspectRatio','none');
    updateAnchor();
  }
  function updateAnchor(){
    const ink=vector.querySelector('[data-life-t]').getBBox();
    pointX=ink.x+ink.width*.5;pointY=ink.y+ink.height*.52;
    coverScale=Math.max(width/(ink.width*.22),height/(ink.height*.36))*1.08;
    focusScale=Math.min(coverScale,width*.56/(ink.width*.34));
  }
  function render(progress){
    document.body.classList.toggle('life-clear-header',section.getBoundingClientRect().top<=innerHeight*.1);
    // Preserve the T timing while removing the gallery's pinned scroll runway.
    progress*=.55;
    const focus=ease(clamp((progress-.08)/.24));
    const fill=ease(clamp((progress-.34)/.12));
    const scale=progress<.34?Math.exp(Math.log(focusScale)*focus):focusScale*Math.exp(Math.log(coverScale/focusScale)*fill);
    const centerX=pointX+(width*.5-pointX)*focus,centerY=pointY+(height*.5-pointY)*focus;
    glyphs.setAttribute('transform',`matrix(${scale} 0 0 ${scale} ${centerX-pointX*scale} ${centerY-pointY*scale})`);
    vector.style.visibility=progress>0&&progress<.485?'visible':'hidden';
    vector.style.opacity=String(1-ease(clamp((progress-.46)/.025)));
    heading.style.opacity=progress>0?'0':'1';
    caption.style.opacity=String(1-clamp(progress/.12));
    cue.style.opacity=String(1-clamp(progress/.12));
    const entrance=ease(clamp((progress-.46)/.09));
    life.style.opacity=String(entrance);
    life.style.setProperty('--life-enter',String(entrance));
    life.style.pointerEvents=entrance>0?'':'none';
    document.documentElement.style.setProperty('--life-atmosphere',String(ease(clamp((progress-.46)/.035))));
    return progress>=.46;
  }
  return {measure,render};
}
