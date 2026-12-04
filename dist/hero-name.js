import * as T from './vendor/three.module.js';
import {FontLoader} from './vendor/FontLoader.js';

export function createNameGeometry(typeface,text='Shahid'){
 const font=new FontLoader().parse(typeface);
 const geometry=new T.ExtrudeGeometry(font.generateShapes(text,1),{
  depth:.10,bevelEnabled:true,bevelThickness:.10,bevelSize:.045,
  bevelSegments:12,curveSegments:24,steps:1
 });
 geometry.computeBoundingBox();
 const width=geometry.boundingBox.max.x-geometry.boundingBox.min.x;
 geometry.scale(.70/width,.70/width,.70/width);
 geometry.center();geometry.computeBoundingBox();
 geometry.userData.text=text;
 return geometry;
}
