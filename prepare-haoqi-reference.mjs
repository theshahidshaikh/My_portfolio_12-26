// Local study only. Original artwork/shaders remain Haoqi Wen's work.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const root='dist/haoqi-study';
await mkdir(`${root}/assets`,{recursive:true});
const source=await readFile('reference-haoqi/4d3f3b68dbbde33a.js','utf8');
const strings=[...source.matchAll(/"(?:[^"\\]|\\.)*"/g)].map(m=>{try{return {text:JSON.parse(m[0]),offset:m.index};}catch{return null;}}).filter(Boolean);
const find=(start,test)=>{const match=strings.find(s=>s.offset>source.indexOf(start)&&test(s.text));if(!match)throw Error(`Missing shader: ${start}`);return match.text;};
const shaders={
 vertex:find('cp =',s=>s.startsWith('varying vec3 worldNormal;')),
 glass:find('cp =',s=>s.startsWith('uniform float uIorR;')),
 vignette:find('sz =',s=>s.includes('float uEdgeIntensity;')&&s.includes('gl_FragColor')),
 swirl:find('sz =',s=>s.includes('float uPhase;')&&s.includes('distanceToCenter')),
 sine:find('sz =',s=>s.includes('float waveX =')),
 shatter:find('sz =',s=>s.includes('float cornerSoft =')),
 bokeh:find('sz =',s=>s.includes('vec4 Bokeh(')),
 output:find('sz =',s=>s.includes('vec3 overlay(')&&s.includes('uLoaded')),
};
await writeFile(`${root}/shaders.json`,JSON.stringify(shaders));
const passBase=`import * as sy from 'three';\nconst cF='#c0fe04';\nconst cS='varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,1.,1.);}';\nclass StudyPass{constructor(){this.scene=new sy.Scene();this.camera=new sy.OrthographicCamera(-1,1,1,-1,0,2);this.mesh=new sy.Mesh(new sy.PlaneGeometry(2,2));this.mesh.frustumCulled=false;this.scene.add(this.mesh)}set fullscreenMaterial(material){this.mesh.material=material}}\n`;
const flare=source.slice(source.indexOf('class cT extends'),source.indexOf('var cD = cR;')).replace('extends cR.Pass','extends StudyPass');
const fluid=source.slice(source.indexOf('class cI {'),source.indexOf('let cG =')).replace('extends cD.Pass','extends StudyPass');
await writeFile(`${root}/reference-effects.js`, `// Local reference study. Adapted from Haoqi Wen's publicly delivered hero, not licensed for publication.\n${passBase}${flare}\n${fluid}\nexport {cT as LensFlarePass,cO as FluidPushPass};\n`);
const flareShader=find('let cG =',s=>s.startsWith('uniform sampler2D tDiffuse;')&&s.includes('uHotspotPower'));
const composite=find('let cG =',s=>s.startsWith('uniform sampler2D tBase;'));
await writeFile(`${root}/flare-shaders.json`,JSON.stringify({flare:flareShader,composite}));
const paths=['model/hello.gltf','model/cursor.glb','fonts/TikTokSans.ttf','fonts/GeistMono[wght].ttf','fonts/DepartureMono-Regular.otf','bgm.mp3',...Array.from({length:12},(_,i)=>`sticker_img/s_${String(i+1).padStart(2,'0')}.png`)];
const manifest=[];
await Promise.all(paths.map(async path=>{
 const response=await fetch(`https://haoqi.design/${path}`);if(!response.ok)throw Error(`${path}: ${response.status}`);
 const data=Buffer.from(await response.arrayBuffer());const file=path.split('/').at(-1);
 await writeFile(`${root}/assets/${file}`,data);
 manifest.push({url:`https://haoqi.design/${path}`,file,bytes:data.length,sha256:createHash('sha256').update(data).digest('hex')});
 console.log(file,data.length);
}));
await writeFile('reference-haoqi/asset-manifest.json',JSON.stringify(manifest,null,2));
// Three.js's official loader, matching the existing vendored Three.js release.
for(const [path,file] of [['loaders/GLTFLoader.js','GLTFLoader.js'],['utils/BufferGeometryUtils.js','BufferGeometryUtils.js']]){
 const response=await fetch(`https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/${path}`);if(!response.ok)throw Error(path);
 await writeFile(`${root}/${file}`,(await response.text()).replace('../utils/BufferGeometryUtils.js','./BufferGeometryUtils.js'));
}
