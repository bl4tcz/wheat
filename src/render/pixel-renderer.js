import * as THREE from 'three';
import { pixelSize } from './pixel-size.js';

/* Renderer retro: sin antialias, sin tone mapping filmico, sombras duras y
   backing store a baja resolución. El escalado a pantalla lo hace el CSS
   (image-rendering:pixelated), que es un upscale por vecino más cercano. */
export function createPixelRenderer() {
  const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1);
  const { w, h } = pixelSize();
  renderer.setSize(w, h, false);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.BasicShadowMap;
  renderer.shadowMap.autoUpdate = true;
  return renderer;
}
