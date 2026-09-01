import * as THREE from 'three';
import { pixelCanvas } from '../art/pixel-canvas.js';
import { spriteTexture } from '../art/sprite-texture.js';

const SHADOW_SIZE = 10;
const SHADOW_OPACITY = 0.42;

/* Sombra elíptica en planta que acompaña a los sprites (animales, bichos,
   duendes). Un solo material compartido: el color es negro y la forma sale
   del mapa de alpha. */
let shadowMaterial = null;

export function groundShadow() {
  if (shadowMaterial) return shadowMaterial;
  const canvas = pixelCanvas(SHADOW_SIZE, SHADOW_SIZE, (ctx, w, h) => {
    const c = w / 2;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const d = Math.hypot((x + 0.5 - c) / c, (y + 0.5 - c) / c);
        if (d > 1) continue;
        ctx.fillStyle = '#000000';
        ctx.globalAlpha = d < 0.6 ? 1 : 0.55;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });
  shadowMaterial = new THREE.MeshBasicMaterial({
    map: spriteTexture(canvas), transparent: true, opacity: SHADOW_OPACITY, depthWrite: false,
  });
  return shadowMaterial;
}