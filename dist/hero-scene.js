import * as T from './vendor/three.module.js';
import { createNameGeometry } from './hero-name.js?v=contact-text-2';
import { LensFlarePass, FluidPushPass } from './haoqi-study/reference-effects.js';
import { createHeroStickers } from './hero-stickers.js';
import { pendantScrollPose, swipeSpinVelocity, advanceSpinner } from './orbital-motion.js';
import { createPendant, studioEnvironment } from './hero-pendant.js';

// Reuses the verified reference rendering pipeline. Personal copy/artwork live separately.
const jsonAssets=new Map();
function loadJSON(path){
 const url=new URL(path,import.meta.url).href;
 if(!jsonAssets.has(url))jsonAssets.set(url,fetch(url).then(response=>{if(!response.ok)throw Error('Animation asset unavailable');return response.json()}));
 return jsonAssets.get(url);
}
let stickerTextures;
export async function mountSculpture(canvas,state,options={}){
 const text=options.text||'Shahid';
 const [shaders,flareShaders,fontData,nameTypeface,textures]=await Promise.all([
  loadJSON('./haoqi-study/shaders.json'),
  loadJSON('./haoqi-study/flare-shaders.json'),
  loadJSON('./assets/monogram-font.json'),
  loadJSON(options.typeface||'./assets/type/shahid-script.json'),
  stickerTextures||=createHeroStickers(T)
 ]);
 if(options.shouldAbort?.())throw Error('Opening animation skipped');
 options.onProgress?.('Preparing animation',.55);
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
 const modest=matchMedia('(pointer:coarse)').matches||navigator.hardwareConcurrency<=4;
 renderer.setPixelRatio(Math.min(devicePixelRatio,modest?1:1.5));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(45,1,.1,1000);camera.position.z=24;
 const quadScene=new T.Scene(),quadCamera=new T.OrthographicCamera(-1,1,1,-1,0,2),quad=new T.Mesh(new T.PlaneGeometry(2,2));quad.frustumCulled=false;quadScene.add(quad);
 const res=new T.Vector2(1,1),screenRes=new T.Vector2(),pos=new T.Vector2(.5,.5),target=new T.Vector2(.5,.5),time={value:0};
 const color=s=>{const c=new T.Color(s);return new T.Vector3(c.r,c.g,c.b)};
 const noise=new Uint8Array(128*128*4);for(let i=0;i<noise.length;i+=4){noise[i]=noise[i+1]=noise[i+2]=Math.random()*255;noise[i+3]=255}
 const noiseTex=new T.DataTexture(noise,128,128);noiseTex.wrapS=noiseTex.wrapT=T.RepeatWrapping;noiseTex.needsUpdate=true;
 function material(fragment,extra={}){return new T.ShaderMaterial({vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position,1.0);}',fragmentShader:fragment,uniforms:{tInput:{value:null},uResolution:{value:res},uTime:time,uPos:{value:pos},uMousePos:{value:pos},uTrackMouse:{value:1},...Object.fromEntries(Object.entries(extra).map(([k,v])=>[k,{value:v}]))},depthTest:false,depthWrite:false,toneMapped:false,blending:T.NoBlending})}
 const passes=[
  material(shaders.vignette,{uRadius:.354,uFalloff:1,uMix:1,uDisplace:0,uSkew:.54,uAngle:0,uEdgeIntensity:-.16,uVignetteColor:color('#6196ff'),uClearColor:color('#ffead6')}),
  material(shaders.swirl,{uRadius:.25,uAngle:.1,uPhase:0,uMix:.5}),
  material(shaders.sine,{uMixRadius:1,uFrequency:.35,uAmplitude:1.18,uRotation:0}),
  material(shaders.shatter,{uAmount:1,uSpread:.9,uAngle:-45/360,uSkew:.9,uCellScale:16,uMixRadius:1,uMixRadiusInvert:0,uEasing:1,uTrackMouse:0,uPos:new T.Vector2(.5,.5),uRoundness:.02}),
  material(shaders.bokeh,{tBlueNoise:noiseTex,uBlueNoiseResolution:new T.Vector2(128,128),uAmount:3.125*.754,uTilt:.5,uPos:new T.Vector2(.5,.5),uTrackMouse:0})
 ];
 const output=material(shaders.output,{uBgColor:color('#ffead6'),uOutputColor:color('#acffb9'),uLoaded:1,uOutputMix:.65});
 const backdrop=new T.Mesh(new T.PlaneGeometry(2,2),output);backdrop.frustumCulled=false;backdrop.renderOrder=-10;scene.add(backdrop);
 let read=new T.WebGLRenderTarget(1,1,{depthBuffer:false}),write=new T.WebGLRenderTarget(1,1,{depthBuffer:false});
 const refraction=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:true,minFilter:T.LinearFilter,magFilter:T.LinearFilter}),baseTarget=new T.WebGLRenderTarget(1,1,{type:T.UnsignedByteType,depthBuffer:true}),composedTarget=new T.WebGLRenderTarget(1,1,{depthBuffer:false});
 const flare=new LensFlarePass({flareDownsample:.5,starRays:6,intensity:.7,threshold:.99,streakScale:8,hotspotPower:32,gate:.88,tailColor:'#ffa300',flareFragmentShader:flareShaders.flare,compositeFragmentShader:flareShaders.composite});
 const fluid=new FluidPushPass({});fluid.renderToScreen=true;fluid.setPointerOverlayEnabled(false);
 // Growing hearts reveal the same bright reflective wall used by the intro.
 const whiteReveal=new T.ShaderMaterial({
  uniforms:{uProgress:{value:0},uResolution:{value:new T.Vector2(1,1)},uTime:time,uPointer:{value:pos}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}',
  fragmentShader:`precision highp float;
   varying vec2 vUv;uniform float uProgress;uniform vec2 uResolution;uniform float uTime;uniform vec2 uPointer;
   void main(){
    vec2 cellUV=fract(vUv/(vec2(14.0)/max(uResolution,vec2(1.0))));
    float size=.9*clamp(uProgress,0.0,1.0);
    vec2 heart=(cellUV-vec2(.5))/max(size,.001);
    heart.y+=.15;
    float q=dot(heart,heart)-1.0;
    float heartEdge=q*q*q-heart.x*heart.x*heart.y*heart.y*heart.y;
    float aa=max(fwidth(heartEdge),.00001);
    float coverage=uProgress<=0.0?0.0:1.0-smoothstep(-aa,aa,heartEdge);
    if(uProgress>=.999)coverage=1.0;
    vec2 panel=fract(vUv*vec2(4.0,2.0));
    vec2 seamDistance=min(panel,1.0-panel);
    float seamX=1.0-smoothstep(0.0,.004,seamDistance.x);
    float seamY=1.0-smoothstep(0.0,.004,seamDistance.y);
    float joint=1.0-smoothstep(.002,.012,length(seamDistance));
    float pointerRay=exp(-pow(vUv.y-(.16+vUv.x*.42+(uPointer.y-.5)*.12+sin(uTime*.38)*.025),2.0)/.012);
    float counterRay=exp(-pow(vUv.y-(.82-vUv.x*.28+(uPointer.x-.5)*.08),2.0)/.02);
    vec3 wall=vec3(.998)-vec3(.018)*(seamX+seamY)-vec3(.025)*joint-vec3(.012)*pointerRay+vec3(.008)*counterRay;
    gl_FragColor=vec4(vec3(.93011086),coverage);
    #include <colorspace_fragment>
   }`,transparent:true,depthTest:false,depthWrite:false,toneMapped:false
 });
 function glass(geometry,top='#009dff',bottom='#ffffff',range){
  geometry.computeBoundingBox();const y=range||[geometry.boundingBox.min.y,geometry.boundingBox.max.y];
  const uniforms={uTexture:refraction.texture,uIorR:1.15,uIorY:1.16,uIorG:1.18,uIorC:1.22,uIorB:1.22,uIorP:1.22,uRefractPower:.72,uChromaticAberration:.14,uSaturation:1.2,uShininess:120,uDiffuseness:.1,uFresnelPower:1,uBrightness:.78,uContrast:.9,uGamma:1,uSpecularStrength:1.2,uFresnelStrength:.24,uFresnelSideDir:new T.Vector3(-1,1,-1),uTintColorA:new T.Vector4(...color(top).toArray(),1),uTintColorB:new T.Vector4(...color(bottom).toArray(),1),uTintLocalYRange:new T.Vector2(...y),uTintEnabled:1,uTintMix:1,uTintThicknessMinAlpha:1,uTintThicknessMaxAlpha:.92,uDark:0,uLoop:3,uSceneRefractionEnabled:1,uRgbRefraction:1,uLight:new T.Vector3(4,9,.5),uScreenResolutionPx:screenRes};
  uniforms.uAlpha=1;
  const fragment='uniform float uAlpha;\n'+shaders.glass.replace('vec4(color, 1.0)','vec4(color, uAlpha)');
  const mesh=new T.Mesh(geometry,new T.ShaderMaterial({vertexShader:shaders.vertex,fragmentShader:fragment,uniforms:Object.fromEntries(Object.entries(uniforms).map(([k,v])=>[k,{value:v}])),toneMapped:false,transparent:true}));mesh.layers.set(10);return mesh;
 }
 const signature=glass(createNameGeometry(nameTypeface,text));signature.position.set(-.1,0,2);signature.rotation.y=T.MathUtils.degToRad(240);scene.add(signature);
 const environment=studioEnvironment(renderer);
 const {pendant,ring,dollar}=createPendant(fontData,environment);
 const glassMeshes=[signature];scene.add(pendant);camera.layers.enable(10);
 const fillLight=new T.HemisphereLight('#ffffff','#85632c',1);fillLight.layers.enable(12);fillLight.layers.enable(10);scene.add(fillLight);
 const jewelryLight=new T.DirectionalLight('#fff5de',2);jewelryLight.layers.enable(12);jewelryLight.layers.enable(10);jewelryLight.position.set(-4,8,10);scene.add(jewelryLight);
 const spinControl=options.spinControl||document.getElementById('pendantSpin');
 let previousPointer=null,pointerType='mouse',spinAngle=0,spinVelocity=0;
 spinControl.addEventListener('pointerenter',event=>{previousPointer={x:event.clientX,time:event.timeStamp};pointerType=event.pointerType});
 spinControl.addEventListener('pointermove',event=>{
  const previous=previousPointer;previousPointer={x:event.clientX,time:event.timeStamp};pointerType=event.pointerType;
  if(!previous||event.pointerType==='touch'||state.paused||!state.started)return;
  const dx=event.clientX-previous.x;
  if(Math.abs(dx)>.25)spinVelocity=swipeSpinVelocity(dx,event.timeStamp-previous.time);
 });
 spinControl.addEventListener('pointerleave',()=>previousPointer=null);
 spinControl.addEventListener('pointerdown',event=>{pointerType=event.pointerType});
 spinControl.addEventListener('click',event=>{if(!state.paused&&(event.detail===0||pointerType==='touch'))spinVelocity=10});
 spinControl.addEventListener('keydown',event=>{if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();if(!state.paused)spinVelocity=event.key==='ArrowLeft'?-10:10}});
 const projectControl=()=>{
  pendant.updateMatrixWorld(true);camera.updateMatrixWorld();
  const origin=pendant.getWorldPosition(new T.Vector3()),center=origin.clone().project(camera);
  const edge=origin.clone().add(new T.Vector3(1.9,1.9,0).multiplyScalar(pendant.scale.x)).project(camera);
  spinControl.style.left=`${(center.x*.5+.5)*renderWidth}px`;spinControl.style.top=`${(-center.y*.5+.5)*renderHeight}px`;
  spinControl.style.width=`${Math.max(44,Math.abs(edge.x-center.x)*renderWidth)}px`;spinControl.style.height=`${Math.max(44,Math.abs(edge.y-center.y)*renderHeight)}px`;
  spinControl.hidden=!state.hero||state.heroProgress>.95||state.introProgress>.1;
 };
 const stickers=[];let elapsed=0,frame=0,last=0,lightAngle=Math.atan2(9,4),renderWidth=0,renderHeight=0,small=false,inside=false,lastPointerMotion=0;
 const cameraOffset=new T.Vector3(),look=new T.Vector3(),lastPointer=new T.Vector2(-1,-1),pointerPixels=new T.Vector2(),pointerDelta=new T.Vector2(),raycaster=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,0,1),0),hit=new T.Vector3();
 function removeSticker(i){const p=stickers[i];scene.remove(p.mesh);p.mesh.geometry.dispose();p.mesh.material.dispose();stickers.splice(i,1)}
 function spawn(click=false,origin=new T.Vector3()){
  if(!state.hero||state.paused)return;
  const count=click?Math.min(2,Math.max(0,12-stickers.length)):small?4:7;
  for(let i=0;i<count;i++){const texture=textures[i%textures.length],mesh=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,toneMapped:false}));mesh.layers.set(11);mesh.scale.setScalar(1.25);mesh.position.set(origin.x+(Math.random()-.5)*(click?20:32),origin.y+(click?(Math.random()-.5)*14:17-i*(36/count)),-6+(Math.random()-.5)*4);mesh.rotation.z=Math.random()*Math.PI*2;scene.add(mesh);stickers.push({mesh,speed:1.8*(.85+.3*Math.random()),rotation:(Math.random()-.5)*.8,phase:Math.random()*Math.PI*2,wind:.3+Math.random()*.5,start:mesh.position.y,birth:elapsed+(click?i*.2:0),click})}
 }
 function burst(x=innerWidth*.72,y=innerHeight*.42){if(!state.hero||state.paused)return;raycaster.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),camera);if(raycaster.ray.intersectPlane(plane,hit))spawn(true,hit)}state.burst=burst;
 addEventListener('pointermove',()=>inside=true,{passive:true});document.addEventListener('pointerleave',()=>inside=false);
 (options.sceneElement||document.querySelector('.hero-scene')).addEventListener('click',e=>{if(e.target.closest('button,a')||small)return;burst(e.clientX,e.clientY)});
 function resize(){renderWidth=state.renderWidth;renderHeight=state.renderHeight;small=renderWidth<1024;renderer.setSize(renderWidth,renderHeight,false);camera.aspect=renderWidth/renderHeight;camera.fov=T.MathUtils.radToDeg(2*Math.atan(Math.tan(T.MathUtils.degToRad(small?38:60)/2)/camera.aspect));camera.updateProjectionMatrix();res.set(Math.max(1,Math.floor(renderWidth*.3)),Math.max(1,Math.floor(renderHeight*.3)));read.setSize(res.x,res.y);write.setSize(res.x,res.y);renderer.getDrawingBufferSize(screenRes);refraction.setSize(Math.floor(screenRes.x*.5),Math.floor(screenRes.y*.5));baseTarget.setSize(screenRes.x,screenRes.y);composedTarget.setSize(screenRes.x,screenRes.y);flare.setSize(screenRes.x,screenRes.y);flare.flareMaterial.uniforms.uStreakScale.value=8*renderWidth/1920*(small?2:1);fluid.setSize(screenRes.x,screenRes.y);fluid.setDisplayMetrics(renderWidth,renderHeight,renderer.getPixelRatio());signature.scale.setScalar(small?19:22);glassMeshes.forEach(m=>m.material.uniforms.uLoop.value=small?2:3);pendant.position.set(small?6.6:11.3,small?-5.4:-4,-2);pendant.scale.setScalar(small?.58:.8)}
 function ease(x){let t=x;for(let i=0;i<8;i++){const a=((2.95*t-3.93)*t+1.98)*t-x,b=(8.85*t-7.86)*t+1.98;if(Math.abs(a)<1e-7||Math.abs(b)<1e-7)break;t=T.MathUtils.clamp(t-a/b,0,1)}return(3-2*t)*t*t}
 resize();spawn();
 options.onProgress?.('Preparing graphics',.75);
 const originalLayers=camera.layers.mask;camera.layers.enable(11);camera.layers.enable(12);
 await renderer.compileAsync(scene,camera);camera.layers.mask=originalLayers;
 for(const pass of [...passes,output]){quad.material=pass;await renderer.compileAsync(quadScene,quadCamera);}
 if(options.shouldAbort?.()){renderer.dispose();throw Error('Opening animation skipped');}
 options.onProgress?.('Rendering animation',.95);
 let completeFirstFrame;
 const firstFrame=new Promise(resolve=>completeFirstFrame=resolve);
 canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();renderer.setAnimationLoop(null);canvas.parentElement.classList.remove('webgl-ready');if(!options.sceneElement)document.body.classList.remove('hero-webgl');});
 renderer.setAnimationLoop(now=>{
  if(options.shouldAbort?.()){renderer.setAnimationLoop(null);renderer.dispose();completeFirstFrame?.();return;}
  if(document.hidden||(!state.hero&&!completeFirstFrame)){spinControl.hidden=true;last=now;return;}
  if(now-last<1000/32)return;const dt=Math.min((now-last)/1000||.016,.08);last=now;
  if(renderWidth!==state.renderWidth||renderHeight!==state.renderHeight)resize();
  if(!state.started&&options.startWhen?.())state.started=true;
  if(!state.paused&&state.started)elapsed+=dt;time.value=elapsed;
  target.set(T.MathUtils.clamp(.5+state.pointerX*2,0,1),T.MathUtils.clamp(.5-state.pointerY*2,0,1));
  if(!state.paused){pos.lerp(small?new T.Vector2(.5,-.1):inside?target:new T.Vector2(.5,.5),inside?.1:.05);if(frame++%2===0){for(const pass of passes){pass.uniforms.tInput.value=read.texture;quad.material=pass;renderer.setRenderTarget(write);renderer.render(quadScene,quadCamera);[read,write]=[write,read]}output.uniforms.tInput.value=read.texture}}
  const mx=small?-state.pointerX*.6:(.5-target.x)*2,my=small?state.pointerY*.6:(.5-target.y)*2;
  cameraOffset.lerp(new T.Vector3(mx*1.4,my*1.4*.6,0),inside?.18:.05);look.lerp(new T.Vector3(-mx*1.4*.12,-my*1.4*.6*.12,0),inside?.18:.05);camera.position.set(cameraOffset.x,cameraOffset.y,32-8*ease(Math.min(1,elapsed/1.2)));camera.lookAt(look);
  const p=state.heroProgress,worldH=2*Math.tan(T.MathUtils.degToRad(camera.fov)/2)*22;
  const intro=state.introProgress||0;
  const transition=state.introFrame||{rings:0,heroOpacity:1,reveal:0};
  signature.position.set(-.1,p*worldH*.08+intro*worldH*.12+(options.signatureY||0)*worldH+(small?0:.12*Math.sin(elapsed*1.2)),2-intro*17);
  if(!options.startWhen||state.started)signature.rotation.y=T.MathUtils.damp(signature.rotation.y,T.MathUtils.degToRad(4+p*18-intro*12),6,dt);
  signature.visible=transition.heroOpacity>.002;signature.material.uniforms.uAlpha.value=transition.heroOpacity;signature.scale.setScalar((small?19:22)*(1-intro*.3));
  canvas.dataset.introProgress=intro.toFixed(3);canvas.dataset.heroOpacity=transition.heroOpacity.toFixed(3);
  if(options.startWhen)canvas.dataset.entranceStarted=String(state.started);
  const pendantPose=pendantScrollPose(p,worldH,small?(renderHeight<740?-3.6:-5.4):-4);
  pendant.position.y=pendantPose.y+(options.pendantLift||0)*worldH;pendant.rotation.set(pendantPose.x,pendantPose.rotationY,pendantPose.rotationZ);pendant.visible=p<.98&&intro<.55;
  if(!state.paused&&state.started){const spin=advanceSpinner(spinAngle,spinVelocity,dt);spinAngle=spin.angle;spinVelocity=spin.velocity}
  dollar.rotation.y=spinAngle;projectControl();
  canvas.dataset.spinVelocity=spinVelocity.toFixed(3);
  canvas.dataset.dollarRotation=dollar.rotation.y.toFixed(3);canvas.dataset.ringRotation=pendant.rotation.y.toFixed(3);canvas.dataset.pendantY=pendant.position.y.toFixed(3);
  if(inside&&!small&&!state.paused){const angle=Math.atan2(.5-target.y,.5-target.x);lightAngle+=Math.atan2(Math.sin(angle-lightAngle),Math.cos(angle-lightAngle))*(1-Math.exp(-6*dt));}
  const light=new T.Vector3(Math.hypot(4,9)*Math.cos(lightAngle),Math.hypot(4,9)*Math.sin(lightAngle),.5);glassMeshes.forEach(mesh=>mesh.material.uniforms.uLight.value.copy(light));
  for(let i=stickers.length-1;i>=0;i--){const s=stickers[i];s.mesh.visible=elapsed>=s.birth&&p<.9&&intro<.65;s.mesh.material.opacity=transition.heroOpacity;if(!s.mesh.visible||state.paused||!state.started)continue;s.mesh.position.y-=s.speed*dt;s.mesh.position.x+=Math.sin(elapsed*.3+s.phase)*s.wind*dt;s.mesh.rotation.z+=s.rotation*dt;s.mesh.scale.setScalar(1.25);if(s.mesh.position.y<-19){if(!s.click){s.mesh.position.set((Math.random()-.5)*32,18,-6);s.start=18;continue}removeSticker(i)}}
  const mask=camera.layers.mask;camera.layers.mask=1;renderer.setRenderTarget(refraction);renderer.render(scene,camera);camera.layers.mask=mask;renderer.setRenderTarget(baseTarget);renderer.render(scene,camera);flare.render(renderer,baseTarget,composedTarget);
  pointerPixels.set(target.x*screenRes.x,target.y*screenRes.y);pointerDelta.copy(pointerPixels).sub(lastPointer);if(lastPointer.x<0)pointerDelta.set(0,0);if(pointerDelta.lengthSq()>1)lastPointerMotion=now;lastPointer.copy(pointerPixels);fluid.setPointer(pointerPixels);fluid.setPointerDelta(pointerDelta);fluid.setEffectEnabled(inside&&!small&&!state.paused&&now-lastPointerMotion<600);fluid.render(renderer,composedTarget,null);renderer.setRenderTarget(null);
  // Matte particles bypass refraction, lens flare and fluid highlights entirely.
  const autoClear=renderer.autoClear;renderer.autoClear=false;renderer.clearDepth();camera.layers.set(12);renderer.render(scene,camera);camera.layers.set(11);renderer.render(scene,camera);camera.layers.mask=mask;
  whiteReveal.uniforms.uProgress.value=state.whiteReveal||0;
  whiteReveal.uniforms.uResolution.value.set(renderWidth,renderHeight);
  if(state.whiteReveal>0){quad.material=whiteReveal;renderer.render(quadScene,quadCamera);}
  renderer.autoClear=autoClear;canvas.dataset.whiteReveal=(state.whiteReveal||0).toFixed(3);
  canvas.dataset.signature=text;canvas.dataset.particleEffects='none';canvas.dataset.particleCount=String(stickers.filter(s=>s.mesh.visible).length);canvas.dataset.pendantMaterial='gold-diamond';state.impulse*=.94;
  if(completeFirstFrame){canvas.dataset.firstFrame='ready';completeFirstFrame();completeFirstFrame=null;}
 });
 await firstFrame;
 if(options.shouldAbort?.())throw Error('Opening animation skipped');
 if(!options.sceneElement)document.body.classList.add('hero-webgl');return renderer;
}
