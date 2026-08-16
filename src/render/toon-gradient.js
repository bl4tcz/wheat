import * as THREE from 'three';

/* Rampa de escalones para MeshToonMaterial: con filtrado Nearest produce
   saltos duros entre luz y sombra en vez de un degradado suave. */
export function toonGradient(steps) {
  const data = new Uint8Array(steps);
  for (let i = 0; i < steps; i++) data[i] = Math.round((255 * (i + 1)) / steps);
  const texture = new THREE.DataTexture(data, steps, 1, THREE.LuminanceFormat);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  return texture;
}
