import * as THREE from 'three';
import { PALETTE } from '../style/palette.js';

const BANDS = [PALETTE.skyZenith, PALETTE.skyMid, PALETTE.skyLow, PALETTE.skyHorizon];
const BAND_WIDTH = 8;
const BAND_HEIGHT = 16;

/* Cielo nocturno en bandas duras (sin degradado continuo): el filtrado
   Nearest deja los cortes visibles, como en un cielo de pixel art. */
export function nightSkyTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = BAND_WIDTH;
  canvas.height = BAND_HEIGHT * BANDS.length;
  const ctx = canvas.getContext('2d');
  BANDS.forEach((hex, i) => {
    ctx.fillStyle = '#' + hex.toString(16).padStart(6, '0');
    ctx.fillRect(0, i * BAND_HEIGHT, BAND_WIDTH, BAND_HEIGHT);
  });
  const texture = new THREE.CanvasTexture(canvas);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.encoding = THREE.sRGBEncoding;
  return texture;
}
