import * as THREE from 'three';
import { toonMaterial } from '../materials/toon-material.js';

const CUTOUT = 0.5;

/* Recorte por alpha, no transparencia: la hoja es opaca o no existe, que es
   como se comporta el pixel art y además evita problemas de ordenación. */
export function plantMaterial(map, wind, strength, anchorLift = 0) {
  const material = toonMaterial({
    map,
    alphaTest: CUTOUT,
    side: THREE.DoubleSide,
  });
  return wind ? wind.apply(material, strength, anchorLift) : material;
}
