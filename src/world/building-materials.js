import * as THREE from 'three';
import { toonMaterial } from '../materials/toon-material.js';
import { PALETTE } from '../style/palette.js';
import { fachwerk, plasterWall, roofTile, fieldstone, timberBeam } from '../art/building-art.js';

let cache = null;

/* Un único juego de materiales para casa, aldea y castillo: mismas texturas,
   misma densidad de téxel, y una sola compilación de shader por superficie. */
export function buildingMaterials() {
  if (cache) return cache;
  cache = {
    wall: toonMaterial({ map: fachwerk(2, 1) }),
    gable: toonMaterial({ map: plasterWall(3, 3), side: THREE.DoubleSide }),
    roof: toonMaterial({ map: roofTile(0.6, 0.6), flatShading: true }),
    stone: toonMaterial({ map: fieldstone(2, 1), flatShading: true }),
    timber: toonMaterial({ map: timberBeam(1, 2) }),
    plank: toonMaterial({ map: timberBeam(2, 1) }),
    glow: new THREE.MeshBasicMaterial({ color: PALETTE.pane }),
    dark: toonMaterial({ color: PALETTE.woodDark }),
  };
  return cache;
}
