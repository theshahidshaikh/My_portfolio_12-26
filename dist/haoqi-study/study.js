// Isolated, local reconstruction from the publicly delivered hero. No portfolio data is changed.
import * as T from 'three';
import {GLTFLoader} from './GLTFLoader.js';
import {mergeGeometries} from './BufferGeometryUtils.js';
import {LensFlarePass,FluidPushPass} from './reference-effects.js';
const shaders=await fetch('./shaders.json').then(r=>r.json());
const flareShaders=await fetch('./flare-shaders.json').then(r=>r.json());
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
const renderer=new T.WebGLRenderer({antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;
document.querySelector('#scene').append(renderer.domElement);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(45,1,.1,1000);camera.position.z=24;
const quadScene=new T.Scene(),quadCamera=new T.OrthographicCamera(-1,1,1,-1,0,1),quad=new T.Mesh(new T.PlaneGeometry(2,2));quadScene.add(quad);
const vertex='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position,1.0);}';
const res=new T.Vector2(1,1),pos=new T.Vector2(.5,.5),target=new T.Vector2(.5,.5),time={value:0};
let inside=false,small=innerWidth<1024,dark=false,paused=false;
const baseTarget=new T.WebGLRenderTarget(1,1,{type:T.UnsignedByteType,depthBuffer:true});
const composedTarget=new T.WebGLRenderTarget(1,1,{type:T.UnsignedByteType,depthBuffer:false});
const flare=new LensFlarePass({flareDownsample:.5,starRays:6,intensity:.7,threshold:.99,streakScale:8*innerWidth/1920*(small?2:1),hotspotPower:32,gate:.88,tailColor:'#ffa300',flareFragmentShader:flareShaders.flare,compositeFragmentShader:flareShaders.composite});
const fluid=new FluidPushPass({});fluid.renderToScreen=true;fluid.setPointerOverlayEnabled(false);
const lastPointer=new T.Vector2(-1,-1),pointerPixels=new T.Vector2(),pointerDelta=new T.Vector2();let lastPointerMotion=0;
const color=s=>{let c=new T.Color(s);return new T.Vector3(c.r,c.g,c.b)};
const noise=new Uint8Array(128*128*4);for(let i=0;i<noise.length;i+=4){noise[i]=noise[i+1]=noise[i+2]=Math.random()*255;noise[i+3]=255}
const noiseTex=new T.DataTexture(noise,128,128);noiseTex.wrapS=noiseTex.wrapT=T.RepeatWrapping;noiseTex.needsUpdate=true;
function material(fragment,extra={}){return new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,uniforms:{tInput:{value:null},uResolution:{value:res},uTime:time,uPos:{value:pos},uMousePos:{value:pos},uTrackMouse:{value:1},...Object.fromEntries(Object.entries(extra).map(([k,v])=>[k,{value:v}]))},depthTest:false,depthWrite:false,toneMapped:false,blending:T.NoBlending})}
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
const refraction=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:true,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
const screenRes=new T.Vector2(),loader=new GLTFLoader();
async function loadGeometry(file){const gltf=await loader.loadAsync(`./assets/${file}`);gltf.scene.updateMatrixWorld(true);const geometries=[];gltf.scene.traverse(o=>{if(o.isMesh)geometries.push(o.geometry.clone().applyMatrix4(o.matrixWorld))});const geometry=mergeGeometries(geometries,true);geometry.center();geometry.computeBoundingBox();return geometry;}
function glass(geometry,top='#009dff',bottom='#ffffff'){
 const uniforms={uTexture:refraction.texture,uIorR:1.15,uIorY:1.16,uIorG:1.18,uIorC:1.22,uIorB:1.22,uIorP:1.22,uRefractPower:.72,uChromaticAberration:.14,uSaturation:1.2,uShininess:120,uDiffuseness:.1,uFresnelPower:1,uBrightness:.78,uContrast:.9,uGamma:1,uSpecularStrength:1.2,uFresnelStrength:.24,uFresnelSideDir:new T.Vector3(-1,1,-1),uTintColorA:new T.Vector4(...color(top).toArray(),1),uTintColorB:new T.Vector4(...color(bottom).toArray(),1),uTintLocalYRange:new T.Vector2(geometry.boundingBox.min.y,geometry.boundingBox.max.y),uTintEnabled:1,uTintMix:1,uTintThicknessMinAlpha:1,uTintThicknessMaxAlpha:.92,uDark:0,uLoop:small?2:3,uSceneRefractionEnabled:1,uRgbRefraction:1,uLight:new T.Vector3(4,9,.5),uScreenResolutionPx:screenRes};
 const mat=new T.ShaderMaterial({vertexShader:shaders.vertex,fragmentShader:shaders.glass,uniforms:Object.fromEntries(Object.entries(uniforms).map(([k,v])=>[k,{value:v}])),toneMapped:false,transparent:true});
 const mesh=new T.Mesh(geometry,mat);mesh.layers.set(10);return mesh;
}
let hello,cursor;
try{const [h,c]=await Promise.all([loadGeometry('hello.gltf'),loadGeometry('cursor.glb')]);hello=glass(h);hello.scale.setScalar(small?19:22);hello.position.set(-.1,0,2);scene.add(hello);cursor=glass(c,'#009dff','#009dff');cursor.scale.setScalar(.1);scene.add(cursor);camera.layers.enable(10);}catch(error){document.querySelector('#status').textContent='The 3D study could not load. Please refresh.';throw error}
const textures=await Promise.all(Array.from({length:12},(_,i)=>new T.TextureLoader().loadAsync(`./assets/s_${String(i+1).padStart(2,'0')}.png`)));
textures.forEach(t=>{t.colorSpace=T.SRGBColorSpace;t.minFilter=T.LinearFilter});
const stickers=[];
function spawn(click=false,origin=new T.Vector3()){
 while(stickers.length>372){const old=stickers.shift();scene.remove(old.mesh);old.mesh.geometry.dispose();old.mesh.material.dispose()}
 for(let i=0;i<12;i++){
 const mesh=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({map:textures[i],transparent:true,depthWrite:false,toneMapped:false}));
 const aspect=textures[i].image.width/textures[i].image.height;mesh.scale.set(1.4*aspect,1.4,1);
 mesh.position.set(origin.x+(Math.random()-.5)*(click?24:32),origin.y+(click?(Math.random()-.5)*16:24+Math.random()*24),-6+(Math.random()-.5)*4);
 mesh.rotation.z=Math.random()*Math.PI*2;scene.add(mesh);stickers.push({mesh,speed:1.8*(.6+.8*Math.random()),rotation:(Math.random()-.5)*1.6,phase:Math.random()*Math.PI*2,wind:.3+Math.random()*1.8,start:mesh.position.y,birth:performance.now()/1000+(click?i*.06:0),click});
 }
}
if(!reduced)spawn();
const pointer=new T.Vector2(),raycaster=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,0,1),0),hit=new T.Vector3();
addEventListener('pointermove',e=>{target.set(e.clientX/innerWidth,1-e.clientY/innerHeight);inside=true;document.querySelector('#coordinates').textContent=`${String(Math.round(e.clientX)).padStart(4,'0')} X ${String(Math.round(e.clientY)).padStart(4,'0')} Y`},{passive:true});
document.addEventListener('pointerleave',()=>inside=false);
addEventListener('click',e=>{if(e.target.closest('button,a')||reduced||small)return;pointer.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);raycaster.setFromCamera(pointer,camera);if(raycaster.ray.intersectPlane(plane,hit))spawn(true,hit)});
function resize(){small=innerWidth<1024;renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.fov=T.MathUtils.radToDeg(2*Math.atan(Math.tan(T.MathUtils.degToRad(small?38:60)/2)/camera.aspect));camera.updateProjectionMatrix();res.set(Math.floor(innerWidth*.3),Math.floor(innerHeight*.3));read.setSize(res.x,res.y);write.setSize(res.x,res.y);renderer.getDrawingBufferSize(screenRes);refraction.setSize(Math.floor(screenRes.x*.5),Math.floor(screenRes.y*.5));baseTarget.setSize(screenRes.x,screenRes.y);composedTarget.setSize(screenRes.x,screenRes.y);flare.setSize(screenRes.x,screenRes.y);flare.flareMaterial.uniforms.uStreakScale.value=8*innerWidth/1920*(small?2:1);fluid.setSize(screenRes.x,screenRes.y);fluid.setDisplayMetrics(innerWidth,innerHeight,renderer.getPixelRatio());hello.scale.setScalar(small?19:22);hello.material.uniforms.uLoop.value=small?2:3;cursor.position.set(small?6.6:11.6,small?-5.6:-4.2,-3)}
resize();addEventListener('resize',resize);
hello.rotation.y=T.MathUtils.degToRad(reduced?4:240);
let last=0,elapsed=0,frame=0,lightAngle=Math.atan2(9,4);const cameraOffset=new T.Vector3(),look=new T.Vector3();
// The original entry camera uses cubic-bezier(.66,0,.01,1).
function entryEase(x){let t=x;for(let i=0;i<8;i++){const a=((2.95*t-3.93)*t+1.98)*t-x,b=(8.85*t-7.86)*t+1.98;if(Math.abs(a)<1e-7)break;if(Math.abs(b)<1e-7)break;t=T.MathUtils.clamp(t-a/b,0,1)}return(3-2*t)*t*t}
function draw(now){requestAnimationFrame(draw);if(document.hidden)return;const dt=Math.min((now-last)/1000||.016,.1);last=now;if(!paused&&!reduced)elapsed+=dt;time.value=elapsed;
 pos.lerp(small?new T.Vector2(.5,-.1):inside?target:new T.Vector2(.5,.5),inside?.1:.05);
 if(!paused&&(frame++%2===0||reduced)){
 for(const pass of passes){pass.uniforms.tInput.value=read.texture;quad.material=pass;renderer.setRenderTarget(write);renderer.render(quadScene,quadCamera);[read,write]=[write,read]}output.uniforms.tInput.value=read.texture;
 }
 const mx=small?0:(.5-target.x)*2,my=small?0:(.5-target.y)*2;
 cameraOffset.lerp(new T.Vector3(mx*1.4,my*1.4*.6,0),inside?.18:.05);look.lerp(new T.Vector3(-mx*1.4*.12,-my*1.4*.6*.12,0),inside?.18:.05);camera.position.set(cameraOffset.x,cameraOffset.y,reduced?24:32-8*entryEase(Math.min(1,elapsed/1.2)));camera.lookAt(look);
 const scroll=Math.min(scrollY/innerHeight,1),worldH=2*Math.tan(T.MathUtils.degToRad(camera.fov)/2)*(24-2);
 hello.position.y=scroll*worldH*.72+(small||reduced?0:.18*Math.sin(elapsed*1.2)+.06*Math.sin(elapsed*.6));hello.rotation.y=T.MathUtils.damp(hello.rotation.y,T.MathUtils.degToRad(4+86*scroll),6,dt);cursor.rotation.set(0,T.MathUtils.degToRad(720*scroll),0);
 if(inside&&!small){const angle=Math.atan2(.5-target.y,.5-target.x);lightAngle+=Math.atan2(Math.sin(angle-lightAngle),Math.cos(angle-lightAngle))*(1-Math.exp(-6*dt));}
 const light=new T.Vector3(Math.hypot(4,9)*Math.cos(lightAngle),Math.hypot(4,9)*Math.sin(lightAngle),.5);hello.material.uniforms.uLight.value.copy(light);cursor.material.uniforms.uLight.value.copy(light);
 for(let i=stickers.length-1;i>=0;i--){const p=stickers[i];p.mesh.visible=now/1000>=p.birth;if(!p.mesh.visible||paused||reduced)continue;p.mesh.position.y-=p.speed*dt;p.mesh.position.x+=Math.sin(elapsed*.3+p.phase)*p.wind*dt;p.mesh.rotation.z+=p.rotation*dt;if(p.mesh.position.y<p.start-48){if(!p.click){p.mesh.position.set((Math.random()-.5)*32,24+Math.random()*24,-6+(Math.random()-.5)*4);p.start=p.mesh.position.y;continue}scene.remove(p.mesh);p.mesh.geometry.dispose();p.mesh.material.dispose();stickers.splice(i,1)}}if(!stickers.length&&!reduced)spawn();
 const mask=camera.layers.mask;camera.layers.mask=1;renderer.setRenderTarget(refraction);renderer.render(scene,camera);camera.layers.mask=mask;renderer.setRenderTarget(baseTarget);renderer.render(scene,camera);
 flare.render(renderer,baseTarget,composedTarget);
 pointerPixels.set(target.x*screenRes.x,target.y*screenRes.y);pointerDelta.copy(pointerPixels).sub(lastPointer);if(lastPointer.x<0)pointerDelta.set(0,0);if(pointerDelta.lengthSq()>1)lastPointerMotion=now;lastPointer.copy(pointerPixels);fluid.setPointer(pointerPixels);fluid.setPointerDelta(pointerDelta);fluid.setEffectEnabled(inside&&!small&&!reduced&&now-lastPointerMotion<600);fluid.render(renderer,composedTarget,null);renderer.setRenderTarget(null);
 document.body.dataset.ready='true';document.querySelector('#status').classList.add('ready');
}
requestAnimationFrame(draw);
document.querySelector('#theme').onclick=()=>{dark=!dark;document.body.classList.toggle('dark',dark);document.querySelector('#theme').textContent=dark?'THEME[D]':'THEME[L]';passes[0].uniforms.uClearColor.value.copy(color(dark?'#2c4bd5':'#ffead6'));passes[0].uniforms.uVignetteColor.value.copy(color(dark?'#00000d':'#6196ff'));passes[0].uniforms.uEdgeIntensity.value=dark?-.82:-.16;output.uniforms.uBgColor.value.copy(color(dark?'#2c4bd5':'#ffead6'));output.uniforms.uOutputColor.value.copy(color(dark?'#00344C':'#acffb9'));output.uniforms.uOutputMix.value=dark?.95:.65;for(const mesh of [hello,cursor]){const u=mesh.material.uniforms;u.uDark.value=+dark;u.uBrightness.value=dark?.6:.78;u.uContrast.value=dark?.98:.9;u.uShininess.value=dark?100:120;u.uFresnelPower.value=dark?3:1;u.uFresnelStrength.value=dark?.72:.24;}}
const audio=new Audio('./assets/bgm.mp3');audio.loop=true;audio.volume=.35;
document.querySelector('#sound').onclick=async()=>{if(audio.paused){try{await audio.play()}catch{return}}else audio.pause();document.querySelector('#sound').textContent=audio.paused?'SOUND[|]':'SOUND[/]';document.querySelector('#sound').setAttribute('aria-pressed',String(!audio.paused))};
document.querySelector('#work').onclick=()=>window.scrollTo({top:innerHeight*.45,behavior:reduced?'instant':'smooth'});document.querySelector('#contact').onclick=()=>window.scrollTo({top:0,behavior:reduced?'instant':'smooth'});
document.querySelector('.menu').onclick=()=>{const n=document.querySelector('nav');n.style.display=n.style.display==='flex'?'':'flex'};
const clock=()=>{document.querySelector('#clock').textContent=`${small?'':'GMT+8 CN '}${new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Shanghai',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date())} 21°C`};clock();setInterval(clock,60000);
addEventListener('resize',clock);
const globe=document.querySelector('footer svg');globe.innerHTML='<ellipse cx="24" cy="12" rx="22" ry="11"/><path d="M2 12H46"/>'+Array.from({length:6},(_,i)=>`<g transform="translate(24 12)"><g><animateTransform attributeName="transform" type="scale" dur="2600ms" repeatCount="indefinite" values="1 1;-1 1" keyTimes="0;1" calcMode="spline" keySplines="0.42 0 0.58 1" begin="-${i*2600/6}ms"/><path d="M24 23C11.8497 23 2 18.0751 2 12C2 5.92487 11.8497 1 24 1" transform="translate(-24 -12)"/></g></g>`).join('');
document.querySelector('#theme').addEventListener('click',()=>{for(const [i,mesh] of [hello,cursor].entries()){const u=mesh.material.uniforms;u.uDiffuseness.value=dark?.05:.1;u.uTintColorA.value.set(...color(dark?'#64c3ff':'#009dff').toArray(),1);u.uTintColorB.value.set(...color(dark?(i?'#64c3ff':'#8e9dc4'):(i?'#009dff':'#ffffff')).toArray(),1);u.uTintThicknessMaxAlpha.value=dark?.4:.92}flare.flareMaterial.uniforms.uTailColor.value.set(dark?'#1600ff':'#ffa300')});
if(!reduced){
 const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*+-=?/<>[]{}';
 for(const [line,element] of [...document.querySelectorAll('h1 span')].entries()){
 const text=element.textContent;const chars=[...text].map(char=>{const span=document.createElement('span');span.style.display='inline';span.style.opacity='0';span.textContent=char;return span});element.replaceChildren(...chars);const start=performance.now()+300+line*200;
 const timer=setInterval(()=>{const age=performance.now()-start;chars.forEach((span,i)=>{const local=age-i*80;span.style.opacity=local<0?'0':'1';span.textContent=text[i]===' '?' ':local<320?alphabet[Math.floor(Math.random()*alphabet.length)]:text[i];span.style.color=local>=0&&local<320?(local<160?'#c0fe04':'#607f02'):''});if(age>text.length*80+320)clearInterval(timer)},40);
 }
}
