import * as THREE from 'three';

const SIZE = 16;
const CENTER = SIZE / 2;

/* Nube de píxeles con borde dentado, en vez del degradado radial suave que
   usaría un sprite convencional. Sirve para humo y vapor. */
export function puffTexture(color) {
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const d = Math.hypot(x + 0.5 - CENTER, y + 0.5 - CENTER) / CENTER;
      if (d > 1) continue;
      const dither = ((x + y) % 2) * 0.18;
      const alpha = d < 0.55 ? 1 : d < 0.8 ? 0.7 - dither : 0.35 - dither;
      if (alpha <= 0) continue;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.encoding = THREE.sRGBEncoding;
  return texture;
}
