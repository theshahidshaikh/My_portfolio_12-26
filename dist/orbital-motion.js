const clamp=n=>Math.max(0,Math.min(1,n));
// One reversible timeline drives both WebGL depth and the intro reveal.
export function introFrame(scroll,introTop,viewportHeight){
  const progress=clamp((scroll-introTop+viewportHeight*.7)/(viewportHeight*1.1));
  const ease=t=>t*t*(3-2*t);
  return {progress,rings:ease(clamp(progress/.78)),heroOpacity:1-ease(clamp((progress-.08)/.57)),reveal:ease(clamp((progress-.56)/.44))};
}
export function heroFrame(scroll,sectionHeight,viewportHeight){
  const travel=Math.max(1,sectionHeight-viewportHeight);
  // The canvas is clipped by its hero container while the next section enters.
  const progress=clamp(scroll/travel),active=scroll>=0&&scroll<sectionHeight;
  return {progress,active,opacity:active?1:0};
}
export function pendantScrollPose(progress,worldHeight,baseY){
  const p=clamp(progress);
  return {x:p*.45,y:baseY+p*worldHeight*.55,rotationY:p*Math.PI*2,rotationZ:-.12+p*.3};
}
export function swipeSpinVelocity(deltaX,deltaMs){
  return Math.max(-18,Math.min(18,deltaX*.018/(Math.max(8,deltaMs)/1000)));
}
export function advanceSpinner(angle,velocity,dt){
  const decay=Math.exp(-2.2*Math.max(0,dt));
  return {angle:angle+velocity*(1-decay)/2.2,velocity:Math.abs(velocity*decay)<.015?0:velocity*decay};
}
