import { pixelCanvas } from './pixel-canvas.js';
import { addOutline } from './outline.js';
import { makeRng } from '../world/rng.js';

const W = 56;
const H = 88;
const INK = 0x16281c;
const PIXELS_PER_METRE = 8;

/* Una sola especie —conífera— y ocho ejemplares distintos. El bosque tiene que
   leerse como un pinar, no como un catálogo de árboles: la variedad va en el
   porte y el tono, no en la forma. */
export const TREE_VARIANTS = 8;
export const TREE_QUAD = { width: W / PIXELS_PER_METRE, height: H / PIXELS_PER_METRE };

const FOLIAGE = [0x1e4632, 0x2b5d3c, 0x3c7449];
const BARK = [0x3d2c1e, 0x4e3a26, 0x2e2116];

function shade(hex, k) {
  const r = Math.min(255, (((hex >> 16) & 255) * k) | 0);
  const g = Math.min(255, (((hex >> 8) & 255) * k) | 0);
  const b = Math.min(255, ((hex & 255) * k) | 0);
  return `rgb(${r},${g},${b})`;
}

function trunk(ctx, cx, top, width, bark, rng) {
  for (let y = H - 1; y >= top; y--) {
    const t = (H - 1 - y) / Math.max(1, H - 1 - top);
    const w = Math.max(1, Math.round(width * (1 - t * 0.6)));
    ctx.fillStyle = bark[(rng() * bark.length) | 0];
    ctx.fillRect(cx - (w >> 1), y, w, 1);
  }
}

/* Piso de acículas: triángulo con el borde comido y las puntas colgando, para
   que el perfil no sea una figura geométrica limpia. */
function tier(ctx, cx, yTop, halfW, height, tones, rng) {
  for (let k = 0; k < height; k++) {
    const y = yTop + k;
    if (y < 0 || y >= H) continue;
    const w = Math.max(1, Math.round((halfW * (k + 1)) / height));
    for (let x = -w; x <= w; x++) {
      if (Math.abs(x) > w - 2 && rng() > 0.42) continue;
      const lit = k < height * 0.3 || rng() > 0.84;
      ctx.fillStyle = tones[lit ? 2 : rng() > 0.68 ? 0 : 1];
      ctx.fillRect(cx + x, y, 1, 1);
    }
  }
  // puntas que sobresalen del borde inferior del piso
  const base = yTop + height - 1;
  for (let i = 0; i < 5; i++) {
    const x = -halfW + ((rng() * halfW * 2) | 0);
    ctx.fillStyle = tones[1];
    ctx.fillRect(cx + x, base + 1, 1, 1 + ((rng() * 2) | 0));
  }
}

export function treeCanvas(variant, seed) {
  const rng = makeRng(seed);
  const lift = 0.86 + (variant % 4) * 0.09;
  const tones = FOLIAGE.map((hex) => shade(hex, lift));
  const bark = BARK.map((hex) => shade(hex, lift));
  const cx = W >> 1;
  const top = 4 + ((variant * 3) % 11);
  const tiers = 5 + (variant % 4);
  const wide = 15 + ((variant * 5) % 9);

  return addOutline(pixelCanvas(W, H, (ctx) => {
    trunk(ctx, cx, top + 12, 6, bark, rng);
    const span = H - 8 - top;
    for (let i = 0; i < tiers; i++) {
      const t = i / (tiers - 1);
      tier(ctx, cx, top + Math.round(t * span * 0.74),
        Math.round(4 + t * wide), Math.round((span / tiers) * 1.8), tones, rng);
    }
  }), INK);
}
