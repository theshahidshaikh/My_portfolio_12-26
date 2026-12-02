import * as T from './vendor/three.module.js';
import {FontLoader} from './vendor/FontLoader.js';

export function createPendant(fontData,envMap){
 const pendant=new T.Group(),ring=new T.Group(),dollar=new T.Group();
 pendant.add(ring,dollar);ring.name='fixed-ring';dollar.name='spinning-dollar';
 const gold=new T.MeshPhysicalMaterial({color:'#e4b64b',metalness:1,roughness:.19,clearcoat:1,clearcoatRoughness:.08,envMap,envMapIntensity:1.6});
 const diamond=new T.MeshPhysicalMaterial({color:'#f4fbff',metalness:.15,roughness:.05,clearcoat:1,ior:2.42,flatShading:true,envMap,envMapIntensity:2.3});
 const add=(parent,geometry,material=gold,x=0,y=0,z=0)=>{const mesh=new T.Mesh(geometry,material);mesh.position.set(x,y,z);parent.add(mesh);return mesh;};
 add(ring,new T.TorusGeometry(1.73,.14,16,100));
 add(ring,new T.TorusGeometry(1.73,.045,12,100),gold,0,0,.13);
 add(ring,new T.TorusGeometry(.28,.075,12,36),gold,0,2.10,0);
 // Two fixed collars hold the vertical axle against the ring, like a real spinner.
 for(const y of [-1.61,1.61])add(ring,new T.CylinderGeometry(.13,.13,.24,16),gold,0,y);
 add(dollar,new T.CylinderGeometry(.055,.055,3.46,12));
 const font=new FontLoader().parse(fontData);
 const glyph=new T.ExtrudeGeometry(font.generateShapes('$',2.8),{depth:.22,bevelEnabled:true,bevelThickness:.065,bevelSize:.045,bevelSegments:5,curveSegments:20});
 glyph.center();glyph.computeBoundingBox();const scale=2.85/(glyph.boundingBox.max.y-glyph.boundingBox.min.y);glyph.scale(scale,scale,1);
 add(dollar,glyph);
 const gemGeometry=new T.LatheGeometry([new T.Vector2(0,-.11),new T.Vector2(.09,-.015),new T.Vector2(.09,.01),new T.Vector2(.05,.065),new T.Vector2(0,.065)],8);gemGeometry.rotateX(Math.PI/2);
 const gems=new T.InstancedMesh(gemGeometry,diamond,72),matrix=new T.Matrix4();
 for(let side=0;side<2;side++)for(let i=0;i<36;i++){const a=i/36*Math.PI*2;matrix.makeRotationZ(a);matrix.setPosition(Math.cos(a)*1.73,Math.sin(a)*1.73,side?-.15:.15);gems.setMatrixAt(side*36+i,matrix)}
 ring.add(gems);
 // Inset stones follow the dollar's actual front and reverse outlines.
 const shapes=font.generateShapes('$',2.8),outlineGeometry=new T.ShapeGeometry(shapes),originalBox=new T.Box3().setFromBufferAttribute(outlineGeometry.attributes.position);outlineGeometry.dispose();
 const center=originalBox.getCenter(new T.Vector3()),stonePoints=[];
 for(const shape of shapes){let previous=null;for(const point of shape.getPoints(60)){if(!previous||point.distanceTo(previous)>.24/scale){stonePoints.push(new T.Vector2((point.x-center.x)*scale,(point.y-center.y)*scale));previous=point;}}}
 const dollarStones=new T.InstancedMesh(gemGeometry,diamond,stonePoints.length*2);
 stonePoints.forEach((point,i)=>{for(let side=0;side<2;side++){matrix.makeScale(.62,.62,.62);matrix.setPosition(point.x,point.y,side?-.17:.17);dollarStones.setMatrixAt(i*2+side,matrix)}});dollar.add(dollarStones);
 pendant.traverse(object=>{if(object.isMesh)object.layers.set(12)});
 return {pendant,ring,dollar};
}

export function studioEnvironment(renderer){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256;
 const ctx=canvas.getContext('2d'),gradient=ctx.createLinearGradient(0,0,0,256);
 gradient.addColorStop(0,'#f3f6ff');gradient.addColorStop(.42,'#a9b5c4');gradient.addColorStop(.5,'#ffffff');gradient.addColorStop(.58,'#515365');gradient.addColorStop(1,'#d8c3a4');ctx.fillStyle=gradient;ctx.fillRect(0,0,512,256);
 for(const [x,w] of [[28,40],[155,18],[300,70],[450,20]]){ctx.fillStyle='#ffffff';ctx.fillRect(x,20,w,170);ctx.fillStyle='#303849';ctx.fillRect(x+w,10,12,220)}
 const texture=new T.CanvasTexture(canvas);texture.mapping=T.EquirectangularReflectionMapping;texture.colorSpace=T.SRGBColorSpace;
 const generator=new T.PMREMGenerator(renderer),target=generator.fromEquirectangular(texture);texture.dispose();generator.dispose();return target.texture;
}
