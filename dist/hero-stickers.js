// Plain emoji and technology icons. No badge branding, glow, gradients or shadows.
export const stickerItems=[
 {emoji:'🤖',label:'Robot'},
 {kind:'python',label:'Python'},
 {emoji:'🧠',label:'AI brain'},
 {text:'</>',color:'#73549b',label:'Code'},
 {emoji:'🐍',label:'Python snake'},
 {emoji:'💻',label:'Laptop'},
 {kind:'ai',label:'AI chip'},
 {emoji:'☕',label:'Coffee'},
 {text:'{ }',color:'#147b92',label:'Braces'},
 {emoji:'⚙️',label:'Engineering'}
];
export async function createHeroStickers(T){
 return Promise.all(stickerItems.map(async item=>{
  let texture;
  if(item.kind==='python'){
   const svg='<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 128 128"><defs><path id="snake" d="M65 14c-21 0-22 8-22 18v12h32v6H30C16 50 10 60 10 74s7 24 21 24h12V80c0-14 10-21 24-21h18c12 0 20-8 20-20v-7c0-11-11-18-40-18Z"/></defs><use href="#snake" fill="#3776ab"/><use href="#snake" transform="rotate(180 64 64)" fill="#ffd343"/><circle cx="57" cy="27" r="4" fill="#fff"/><circle cx="71" cy="101" r="4" fill="#fff"/></svg>';
   texture=await new T.TextureLoader().loadAsync(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);
  }else{
   const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
   const ctx=canvas.getContext('2d');ctx.textAlign='center';ctx.textBaseline='middle';
   if(item.kind==='ai'){
    ctx.fillStyle='#73549b';
    for(let i=0;i<4;i++){const p=57+i*41;ctx.fillRect(p,13,16,30);ctx.fillRect(p,213,16,30);ctx.fillRect(13,p,30,16);ctx.fillRect(213,p,30,16)}
    ctx.fillStyle='#253246';ctx.beginPath();ctx.roundRect(37,37,182,182,22);ctx.fill();
    ctx.fillStyle='#d4ff3f';ctx.font='700 96px Arial,sans-serif';ctx.fillText('AI',128,133);
   }else if(item.emoji){
    ctx.font='164px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';ctx.fillText(item.emoji,128,137);
   }else{
    ctx.fillStyle=item.color;ctx.font='700 98px monospace';ctx.fillText(item.text,128,133);
   }
   texture=new T.CanvasTexture(canvas);
  }
  texture.colorSpace=T.SRGBColorSpace;texture.minFilter=T.LinearFilter;texture.userData.label=item.label;
  return texture;
 }));
}
