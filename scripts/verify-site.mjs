import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import path from 'node:path';
const root=path.resolve('site');
const html=await readFile(path.join(root,'index.html'),'utf8');
const config=JSON.parse(await readFile('vercel.json','utf8'));
assert.equal(config.outputDirectory,'site');assert.equal(config.buildCommand,'npm run build');
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(match=>match[1]);
assert.equal(new Set(ids).size,ids.length,'Unique IDs');
for(const [,id] of html.matchAll(/href="#([^"]+)"/g))assert(ids.includes(id),`Missing anchor ${id}`);
for(const [,url] of html.matchAll(/(?:href|src)="([^"#]+)"/g)){
 if(/^(https?:|mailto:|tel:|data:)/.test(url))continue;
 await access(path.join(root,url));
}
const css=[...html.matchAll(/rel="stylesheet" href="([^\"]+)"/g)].map(match=>match[1]).filter(url=>!url.startsWith('http'));
assert.equal(css.length,1,'One local production stylesheet');
const style=await readFile(path.join(root,css[0]),'utf8');
for(const [,url] of style.matchAll(/url\(["']?([^\)"']+)["']?\)/g))if(!/^(data:|%23|#)/.test(url))await access(path.join(root,url));
assert(html.includes('Use desktop for a better experience.'));
assert(html.includes('role="progressbar"'));
const metadata=JSON.parse(await readFile('tmp/build-metafile.json','utf8'));
const js=Object.keys(metadata.outputs).filter(name=>name.endsWith('.js'));
assert(js.length>=2&&js.length<=5,'Production code splitting');
console.log('PASS: built HTML/CSS asset references, unique IDs, anchors, loader accessibility, code splitting and Vercel production settings.');
