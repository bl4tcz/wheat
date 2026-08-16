import * as THREE from 'three';

/* Textura que se repite sobre una superficie: Nearest de cerca, para que el
   téxel siga siendo un píxel, y mipmaps Nearest de lejos. Sin mipmaps una
   superficie grande centellea y el suelo se convierte en un damero. */
export function tilingTexture(canvas, repeatX, repeatY = repeatX) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestMipmapNearestFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 1;
  texture.encoding = THREE.sRGBEncoding;
  return texture;
}
