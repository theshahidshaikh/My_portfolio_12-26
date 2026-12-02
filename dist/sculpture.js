import * as THREE from './vendor/three.module.js';
import { FontLoader } from './vendor/FontLoader.js';
import { createHeroField } from './hero-field.js';
import { dollarFragmentPose } from './orbital-motion.js';
import { createGlassHelloGeometry } from './glass-hello.js';

export async function mountSculpture(canvas,state){
  const response=await fetch(new URL('./assets/monogram-font.json',import.meta.url));
  if(!response.ok)throw new Error('Sculpture typeface unavailable');
  const font=new FontLoader().parse(await response.json());
  const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setClearColor(0x000000,0);
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(35,1,.1,100);camera.position.z=8.2;
  const studio=new THREE.Scene();studio.background=new THREE.Color('#a8bdca');
  const panel=(color,x,y,z,sx,sy)=>{const mesh=new THREE.Mesh(new THREE.PlaneGeometry(sx,sy),new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide}));mesh.position.set(x,y,z);mesh.lookAt(0,0,0);studio.add(mesh);};
  panel('#ffffff',-3,4,3,4,7);panel('#d2eaf6',4,1,2,3,6);panel('#5d86a1',-4,-2,1,4,6);panel('#f5fbff',0,-4,-2,6,1);panel('#ffffff',0,3,-4,6,3);panel('#ffffff',1,1,4,2,.3);
  const pmrem=new THREE.PMREMGenerator(renderer),environment=pmrem.fromScene(studio,.025);
  scene.environment=environment.texture;pmrem.dispose();
  studio.traverse(node=>{if(node.isMesh){node.geometry.dispose();node.material.dispose();}});
  const field=createHeroField(scene,camera),fluidTime={value:0},fluidImpulse={value:0};
  const glass=new THREE.MeshPhysicalMaterial({color:'#d9edf9',metalness:0,roughness:.045,transmission:.90,thickness:.48,ior:1.45,dispersion:.025,clearcoat:1,envMapIntensity:1.15,attenuationColor:'#bcdff0',attenuationDistance:3,side:THREE.DoubleSide});
  const metal=new THREE.MeshPhysicalMaterial({color:'#e2eef4',metalness:.65,roughness:.20,clearcoat:1});
  for(const material of [glass,metal])material.onBeforeCompile=shader=>{
    shader.uniforms.uFluidTime=fluidTime;shader.uniforms.uFluidImpulse=fluidImpulse;
    shader.vertexShader=`uniform float uFluidTime,uFluidImpulse; varying vec3 vFluidPosition;\n${shader.vertexShader}`.replace('#include <begin_vertex>',`vec3 transformed=vec3(position);
      float wave=sin(position.x*5.+uFluidTime)*cos(position.y*4.-uFluidTime*.7);
      transformed+=normal*wave*(.003+uFluidImpulse*.007);vFluidPosition=position;`);
    shader.fragmentShader=`uniform float uFluidTime,uFluidImpulse; varying vec3 vFluidPosition;\n${shader.fragmentShader}`.replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
      vec2 flow=vec2(sin(vFluidPosition.y*7.+uFluidTime*1.2),cos(vFluidPosition.x*6.-uFluidTime));
      normal=normalize(normal+vec3(flow,0.)*(.012+uFluidImpulse*.025));`);
  };
  const helloGeometry=createGlassHelloGeometry();
  const helloSize=helloGeometry.boundingBox.getSize(new THREE.Vector3());
  const bottomTint=new THREE.Color('#e4f3fa'),topTint=new THREE.Color('#78b3e5');
  const tintAt=y=>bottomTint.clone().lerp(topTint,THREE.MathUtils.clamp((y-helloGeometry.boundingBox.min.y)/helloSize.y,0,1));
  const colors=[],wordPositions=helloGeometry.attributes.position;
  for(let i=0;i<wordPositions.count;i++){const tint=tintAt(wordPositions.getY(i));colors.push(tint.r,tint.g,tint.b);}
  helloGeometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  const wordGlass=glass.clone();wordGlass.color.set('#ffffff');wordGlass.vertexColors=true;wordGlass.transmission=.96;wordGlass.thickness=.42;wordGlass.roughness=.035;wordGlass.envMapIntensity=1.4;
  const hello=new THREE.Group();hello.add(new THREE.Mesh(helloGeometry,wordGlass));scene.add(hello);
  for(const center of helloGeometry.userData.capCenters){
    const capGlass=wordGlass.clone();capGlass.vertexColors=false;capGlass.color.copy(tintAt(center[1]));
    const cap=new THREE.Mesh(new THREE.IcosahedronGeometry(.135,3),capGlass);cap.position.fromArray(center);hello.add(cap);
  }
  const sculpture=new THREE.Group();scene.add(sculpture);
  const pieces=[];
  for(let i=0;i<8;i++){
    const segment=new THREE.Group();segment.rotation.z=i*Math.PI/4;
    const arc=new THREE.Mesh(new THREE.TorusGeometry(1.73,.125,16,32,Math.PI/4-.009),glass);
    const edge=new THREE.Mesh(new THREE.TorusGeometry(1.73,.018,8,32,Math.PI/4-.009),metal);edge.position.z=.12;
    segment.add(arc,edge);sculpture.add(segment);pieces.push(segment);
  }
  const glyph=new THREE.ExtrudeGeometry(font.generateShapes('$',2.8),{depth:.22,bevelEnabled:true,bevelThickness:.065,bevelSize:.045,bevelSegments:5,curveSegments:20});
  glyph.center();glyph.computeBoundingBox();
  const height=glyph.boundingBox.max.y-glyph.boundingBox.min.y;glyph.scale(2.65/height,2.65/height,1);
  // Partition actual triangles into three jagged fragments. They join exactly
  // at rest and separate on scroll; no clipping masks or duplicate full glyphs.
  const buckets=Array.from({length:3},()=>[[],[]]);
  const positions=glyph.attributes.position,normals=glyph.attributes.normal;
  for(const group of glyph.groups)for(let vertex=group.start;vertex<group.start+group.count;vertex+=3){
    const center=(positions.getY(vertex)+positions.getY(vertex+1)+positions.getY(vertex+2))/3;
    const bucket=buckets[Math.max(0,Math.min(2,Math.floor((center+1.325)/(.884))))][group.materialIndex];
    for(let j=0;j<3;j++)bucket.push(positions.getX(vertex+j),positions.getY(vertex+j),positions.getZ(vertex+j),normals.getX(vertex+j),normals.getY(vertex+j),normals.getZ(vertex+j));
  }
  for(const bucket of buckets){
    const geometry=new THREE.BufferGeometry(),vertices=[],normals=[];
    bucket.forEach((values,materialIndex)=>{
      const start=vertices.length/3;
      for(let i=0;i<values.length;i+=6){vertices.push(...values.slice(i,i+3));normals.push(...values.slice(i+3,i+6));}
      geometry.addGroup(start,vertices.length/3-start,materialIndex);
    });
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
    const piece=new THREE.Mesh(geometry,[glass,metal]);sculpture.add(piece);pieces.push(piece);
  }
  glyph.dispose();
  scene.add(new THREE.AmbientLight('#f4faff',1.0));
  const light=new THREE.DirectionalLight('#fffdf8',4);light.position.set(-3,3,4);scene.add(light);
  const rim=new THREE.PointLight('#cce9f8',13);rim.position.set(3,-1,3);scene.add(rim);
  let last=0,seconds=0,px=0,py=0,impulse=0,renderWidth=0,renderHeight=0;
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();renderer.setAnimationLoop(null);canvas.parentElement.classList.remove('webgl-ready');document.body.classList.remove('hero-webgl');});
  field.plane.visible=false;
  renderer.setAnimationLoop(time=>{
    // No rendering or object animation anywhere after the hero.
    if(document.hidden||!state.hero){last=time;return;}
    if(time-last<1000/32)return;
    if(!state.paused)seconds+=Math.min(.08,(time-last)*.001);last=time;
    if(renderWidth!==state.renderWidth||renderHeight!==state.renderHeight){
      renderWidth=state.renderWidth;renderHeight=state.renderHeight;
      renderer.setSize(renderWidth,renderHeight,false);camera.aspect=renderWidth/renderHeight;camera.updateProjectionMatrix();
    }
    px=THREE.MathUtils.lerp(px,state.pointerX,.06);py=THREE.MathUtils.lerp(py,state.pointerY,.06);
    impulse=THREE.MathUtils.lerp(impulse,state.impulse,.1);state.impulse*=.94;
    fluidTime.value=seconds;fluidImpulse.value=impulse;
    field.plane.visible=true;field.update(renderWidth,renderHeight,seconds,state.heroProgress,px,py,impulse);
    const worldHeight=2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*camera.position.z;
    const small=renderWidth<=700;
    const worldWidth=worldHeight*camera.aspect;
    const wordScale=Math.min(worldWidth*(small?.82:.76)/helloSize.x,worldHeight*.54/helloSize.y);
    hello.position.set(worldWidth*(small?-.015:.015),worldHeight*(small?.055:.035)-state.heroProgress*.7,.15);
    hello.scale.setScalar(wordScale*(1+state.heroProgress*.13+impulse*.025));
    hello.rotation.set(py*.3+Math.sin(seconds*.23)*.025+state.heroProgress*.30,px*.45,-.07+Math.sin(seconds*.18)*.018);
    light.position.set(-3+px*7,3-py*6,4);rim.position.set(3+px*5,-1+py*5,3);
    sculpture.position.set((small?.28:-.38)*worldWidth,(small?-.10:.08)*worldHeight,0);
    sculpture.rotation.set(py*.7+Math.sin(seconds*.35)*.06,px*.8+Math.sin(seconds*.3)*.12,-.11+Math.sin(seconds*.25)*.045);
    sculpture.scale.setScalar(state.meshScale*.38*(1+impulse*.055));
    pieces.forEach((piece,i)=>{
      const pose=dollarFragmentPose(state.heroProgress,i);
      piece.position.set(pose.x,pose.y,pose.z);piece.rotation.set(pose.tilt,0,(i<8?i*Math.PI/4:0)+pose.rotation);
      piece.scale.setScalar(1-Math.max(0,state.heroProgress-.75)*.5);
    });
    renderer.render(scene,camera);
  });
  document.body.classList.add('hero-webgl');return renderer;
}
