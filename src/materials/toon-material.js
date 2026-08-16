import * as THREE from 'three';
import { toonGradient } from '../render/toon-gradient.js';
import { STYLE } from '../style/settings.js';

let gradient = null;

/* Material base de toda la escena: difuso plano con pocos escalones, sin
   normal map ni roughness/metallic. Barato y con silueta muy marcada. */
export function toonMaterial(params = {}) {
  if (!gradient) gradient = toonGradient(STYLE.shading.toonSteps);
  return new THREE.MeshToonMaterial({ gradientMap: gradient, ...params });
}
