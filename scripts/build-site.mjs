import {build,transform} from 'esbuild';
import {readFile,writeFile,mkdir,readdir,copyFile} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {mediaManifest} from '../dist/media-manifest.js';

const root=path.resolve('dist'),out=path.resolve('site');
const hash=bytes=>createHash('sha256').update(bytes).digest('hex').slice(0,8);
async function walk(folder){
 const entries=await readdir(folder,{withFileTypes:true});
 return (await Promise.all(entries.map(entry=>entry.isDirectory()?walk(path.join(folder,entry.name)):path.join(folder,entry.name)))).flat();
}
let html=await readFile(path.join(root,'index.html'),'utf8');
const styles=[...html.matchAll(/<link rel="stylesheet" href="([^"?]+)(?:\?[^\"]*)?">/g)].map(match=>match[1]).filter(file=>!file.startsWith('http'));
const sources=(await readdir(root)).filter(file=>/\.(js|css)$/.test(file));
const sourceText=html+'\n'+(await Promise.all(sources.map(file=>readFile(path.join(root,file),'utf8')))).join('\n');
const assets=(await walk(root)).filter(file=>file.endsWith('.txt')||(/\.(pdf|png|jpe?g|webp|svg|mp4|json|woff2)$/.test(file)&&sourceText.includes(path.basename(file))));
const replacements=new Map();let assetBytes=0;
await mkdir(out,{recursive:true});
for(const file of ['robots.txt','sitemap.xml'])await copyFile(path.join(root,file),path.join(out,file));
for(const file of [...assets,...['gsap.min.js','ScrollTrigger.min.js','lenis.min.js'].map(name=>path.join(root,'vendor',name))]){
 const relative=path.relative(root,file).split(path.sep).join('/');
 if(relative.startsWith('assets/field-notes/')&&mediaManifest[path.basename(file)])continue;
 const bytes=await readFile(file),extension=path.extname(file),name=path.basename(file,extension);
 const renamed=`${name}-${hash(bytes)}${extension}`;
 replacements.set(path.basename(file),renamed);
 const destination=path.join(out,path.dirname(relative),renamed);
 await mkdir(path.dirname(destination),{recursive:true});await copyFile(file,destination);assetBytes+=bytes.length;
}
function replaceAssets(text){for(const [oldName,newName] of replacements)text=text.replaceAll(oldName,newName);return text;}
const result=await build({
 entryPoints:[path.join(root,'portfolio.js')],outdir:out,bundle:true,splitting:true,format:'esm',target:'es2022',
 minify:true,treeShaking:true,entryNames:'[name]-[hash]',chunkNames:'chunk-[hash]',metafile:true,
 plugins:[{name:'local-assets',setup(builder){
  builder.onResolve({filter:/\?|^three$/},args=>({path:args.path==='three'?path.join(root,'vendor/three.module.js'):path.resolve(path.dirname(args.importer),args.path.split('?')[0])}));
  builder.onLoad({filter:/\.js$/},async args=>({contents:replaceAssets(await readFile(args.path,'utf8')),loader:'js'}));
 }}]
});
const outputs=Object.entries(result.metafile.outputs);
const entry=outputs.find(([,info])=>info.entryPoint?.replaceAll('\\','/').endsWith('/portfolio.js'))[0];
const hero=outputs.find(([,info])=>info.entryPoint?.replaceAll('\\','/').endsWith('/hero-scene.js'))?.[0];
const cssSource=replaceAssets((await Promise.all(styles.map(file=>readFile(path.join(root,file),'utf8')))).join('\n'));
const css=(await transform(cssSource,{loader:'css',minify:true,target:'es2022'})).code;
const cssName=`portfolio-${hash(css)}.css`;await writeFile(path.join(out,cssName),css);
let inserted=false;
html=html.replace(/<link rel="stylesheet" href="([^"?]+)(?:\?[^\"]*)?">/g,(tag,file)=>{
 if(file.startsWith('http'))return tag;
 if(inserted)return '';inserted=true;return `<link rel="stylesheet" href="${cssName}">`;
});
html=html.replace(/src="portfolio\.js[^\"]*"/,`src="${path.basename(entry)}"`);
if(hero)html=html.replaceAll('hero-scene.js?v=optimized-5',path.basename(hero));
html=html.replace(/\s*<script type="importmap">.*?<\/script>/,'');
html=replaceAssets(html);await writeFile(path.join(out,'index.html'),html);
await mkdir('tmp',{recursive:true});await writeFile('tmp/build-metafile.json',JSON.stringify(result.metafile));
console.log(`Built ${outputs.length} JavaScript chunks, one stylesheet, ${(assetBytes/1e6).toFixed(2)} MB of referenced media. Originals remain in dist/.`);
