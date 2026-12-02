import { mkdir, writeFile } from 'node:fs/promises';
const origin='https://haoqi.design';
const root='reference-haoqi';
await mkdir(root,{recursive:true});
const html=await(await fetch(origin)).text();
await writeFile(`${root}/original.html`,html);
const paths=[...new Set([...html.matchAll(/(?:src|href)="([^"?#]+\.(?:js|css))(?:[^\"]*)"/g)].map(m=>m[1]))];
await Promise.all(paths.map(async path=>{
 const response=await fetch(new URL(path,origin));
 if(!response.ok)throw Error(`${path}: ${response.status}`);
 const source=await response.text();
 await writeFile(`${root}/${path.split('/').at(-1)}`,source);
 console.log(path,source.length);
}));
