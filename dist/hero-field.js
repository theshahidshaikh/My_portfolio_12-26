import * as THREE from './vendor/three.module.js';

// A lit backdrop inside the scene, so the real glass lettering refracts the
// same mouse-steered light shafts the visitor sees behind it.
export function createHeroField(scene,camera){
  const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d');
  const texture=new THREE.CanvasTexture(sheet);texture.colorSpace=THREE.SRGBColorSpace;
  const plane=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:texture,toneMapped:false}));
  plane.position.z=-3;plane.renderOrder=-10;plane.frustumCulled=false;plane.visible=false;scene.add(plane);
  let w=0,h=0,lastPaint=-1;
  return {plane,update(width,height,time,progress,px,py,impulse){
    if(width!==w||height!==h){
      w=width;h=height;const ratio=Math.min(w<700?1.4:1.25,1800/w);
      sheet.width=Math.round(w*ratio);sheet.height=Math.round(h*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);
      texture.dispose();texture.needsUpdate=true;
      const worldHeight=2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*(camera.position.z-plane.position.z);
      plane.scale.set(worldHeight*w/h,worldHeight,1);lastPaint=-1;
    }
    if(time-lastPaint<(w<700?.066:.045))return;lastPaint=time;
    ctx.fillStyle='#f4f9fb';ctx.fillRect(0,0,w,h);
    const atmosphere=ctx.createRadialGradient(w*(.58+px*.3),h*(.36+py*.3),0,w*.5,h*.5,w*.7);
    atmosphere.addColorStop(0,'#d1e9f2');atmosphere.addColorStop(.58,'#edf5f7');atmosphere.addColorStop(1,'#fffdf7');
    ctx.fillStyle=atmosphere;ctx.fillRect(0,0,w,h);
    ctx.save();
    ctx.translate(w*(.48+px*.45),h*(.45+py*.5));
    ctx.rotate(-.66+px*.62+Math.sin(time*.13)*.025);
    for(let i=-3;i<=3;i++){
      const x=i*w*.26+Math.sin(time*.13+i)*w*.025;
      const half=w*(.045+(i%2===0?.025:0))*(1+impulse*.12);
      const ray=ctx.createLinearGradient(x-half,0,x+half,0);
      ray.addColorStop(0,'rgba(255,255,255,0)');ray.addColorStop(.32,'rgba(255,255,249,.34)');ray.addColorStop(.5,'rgba(255,255,252,.94)');ray.addColorStop(.68,'rgba(255,255,249,.34)');ray.addColorStop(1,'rgba(255,255,255,0)');
      ctx.fillStyle=ray;ctx.fillRect(x-half,-h*2,half*2,h*4);
    }
    ctx.restore();
    // Quiet registration marks, not a full grid competing with the glass.
    ctx.strokeStyle='#2a53651b';ctx.lineWidth=.6;
    for(const [x,y] of [[w*.12,h*.23],[w*.87,h*.73],[w*.5,h*.85]]){
      ctx.beginPath();ctx.moveTo(x-6,y);ctx.lineTo(x+6,y);ctx.moveTo(x,y-6);ctx.lineTo(x,y+6);ctx.stroke();
    }
    texture.needsUpdate=true;
  }};
}
