import * as THREE from 'three';

/* Textura de sprite: Nearest en ambos filtros y sin mipmaps, para que ni un
   solo téxel se interpole. */
export function spriteTexture(canvas) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.encoding = THREE.sRGBEncoding;
  return texture;
}
