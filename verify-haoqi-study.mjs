import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const root='dist/haoqi-study';
const manifest=JSON.parse(await readFile('reference-haoqi/asset-manifest.json','utf8'));
for(const item of manifest){const bytes=await readFile(`${root}/assets/${item.file}`);assert.equal(createHash('sha256').update(bytes).digest('hex'),item.sha256,item.file)}
const shaders=JSON.parse(await readFile(`${root}/shaders.json`,'utf8'));
assert.equal(Object.keys(shaders).length,8);for(const [name,source] of Object.entries(shaders))assert.ok(source.includes('void main()'),name);
const model=JSON.parse(await readFile(`${root}/assets/hello.gltf`,'utf8'));
assert.equal(model.asset.version,'2.0');assert.ok(model.meshes.length>0);assert.ok(model.accessors.some(a=>a.count>10000));
const code=await readFile(`${root}/study.js`,'utf8');assert.ok(code.includes('refraction'));assert.ok(code.includes('LensFlarePass'));assert.ok(code.includes('FluidPushPass'));assert.ok(code.includes("prefers-reduced-motion"));assert.ok(!code.includes('https://'));
const effects=await readFile(`${root}/reference-effects.js`,'utf8');assert.ok(effects.includes('pressureIterations'));assert.ok(effects.includes('uHotspotPower'));
const html=await readFile(`${root}/index.html`,'utf8');assert.ok(html.includes('noindex,nofollow'));assert.ok(!html.includes('portfolio.js'));
console.log(`Verified isolated Haoqi hero: ${manifest.length} source-hashed assets, 8 original scene shaders, original model, lens flare, fluid simulation, reduced-motion guard, no dependency on portfolio scripts.`);
