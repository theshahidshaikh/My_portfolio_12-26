// Build-time conversion using the already installed Three.js TTF parser.
import {writeFile,mkdir} from 'node:fs/promises';
import {TTFLoader} from './node_modules/three165/examples/jsm/loaders/TTFLoader.js';
import {FontLoader} from './dist/vendor/FontLoader.js';
const origin='https://raw.githubusercontent.com/google/fonts/main/ofl/pacifico/';
const response=await fetch(`${origin}Pacifico-Regular.ttf`);if(!response.ok)throw Error(`Typeface: ${response.status}`);
const bytes=await response.arrayBuffer(),font=new TTFLoader().parse(bytes);
font.glyphs=Object.fromEntries([...new Set('Shahid? ')].map(c=>[c,font.glyphs[c]]).filter(([,g])=>g));
await mkdir('dist/assets/type',{recursive:true});
await writeFile('dist/assets/type/shahid-script.json',JSON.stringify(font));
const shapes=new FontLoader().parse(font).generateShapes('Shahid',100);
const points=shapes.flatMap(s=>s.getPoints(24));
const minX=Math.min(...points.map(p=>p.x)),maxX=Math.max(...points.map(p=>p.x)),minY=Math.min(...points.map(p=>p.y)),maxY=Math.max(...points.map(p=>p.y));
const outline=path=>path.getPoints(24).map((p,i)=>`${i?'L':'M'}${p.x.toFixed(2)},${(-p.y).toFixed(2)}`).join(' ')+'Z';
const paths=shapes.map(s=>`<path d="${[s,...s.holes].map(outline).join(' ')}"/>`).join('');
await writeFile('dist/assets/type/shahid-signature.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${minX-8} ${-maxY-8} ${maxX-minX+16} ${maxY-minY+16}"><defs><linearGradient id="glass" x2=".35" y2="1"><stop stop-color="#fff"/><stop offset=".38" stop-color="#6196ff"/><stop offset=".64" stop-color="#d2e6f4"/><stop offset=".8" stop-color="#fff8eb"/><stop offset="1" stop-color="#86a7c7"/></linearGradient></defs><g fill="url(#glass)" stroke="#ffffff" stroke-width=".6" fill-rule="evenodd">${paths}</g></svg>`);
const licence=await fetch(`${origin}OFL.txt`);if(!licence.ok)throw Error('Typeface licence unavailable');
await writeFile('dist/assets/type/Pacifico-OFL.txt',await licence.text());
console.log('Created local, subsetted Pacifico typeface for shahid; OFL retained.');
