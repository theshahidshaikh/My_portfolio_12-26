import * as THREE from './vendor/three.module.js';

// A continuous handwritten stroke, modelled as a rounded glass tube. Unlike
// raster type with a gradient, every loop has real depth, normals and refraction.
export function createGlassHelloGeometry(){
  const points=[
    [-3,-.45],[-2.75,-.15],[-2.50,.55],[-2.25,1.35],[-2.03,1.65],[-1.91,1.43],[-2.08,.9],[-2.43,.38],[-2.69,-.55],
    [-2.38,.10],[-2.11,.35],[-1.88,.21],[-1.85,-.38],[-1.64,-.53],
    [-1.34,-.30],[-1.10,.06],[-1.18,.33],[-1.49,.31],[-1.53,.01],[-1.36,-.37],[-1.05,-.52],[-.78,-.32],
    [-.48,.43],[-.25,1.22],[-.21,1.58],[-.43,1.64],[-.67,1.22],[-.75,.48],[-.70,-.28],[-.46,-.52],[-.14,-.30],
    [.16,.43],[.40,1.22],[.44,1.58],[.22,1.64],[-.02,1.22],[-.10,.48],[-.05,-.28],[.20,-.52],[.52,-.29],
    [.64,.16],[.95,.38],[1.31,.30],[1.44,-.03],[1.27,-.39],[.91,-.52],[.65,-.30],[.66,.10],[.94,.34],[1.30,.34],[1.66,.24],[1.94,.26],[2.13,.36]
  ].map(([x,y],i)=>new THREE.Vector3(x,y,Math.sin(i*.6)*.025));
  const curve=new THREE.CatmullRomCurve3(points,false,'centripetal');
  const geometry=new THREE.TubeGeometry(curve,600,.135,20,false);
  geometry.computeBoundingBox();const center=geometry.boundingBox.getCenter(new THREE.Vector3());
  geometry.userData.capCenters=[curve.getPoint(0).sub(center).toArray(),curve.getPoint(1).sub(center).toArray()];
  geometry.center();geometry.computeBoundingBox();return geometry;
}
