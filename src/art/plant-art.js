import { pixelCanvas } from './pixel-canvas.js';
import { addOutline } from './outline.js';
import { makeRng } from '../world/rng.js';

const INK = 0x131a12;
const GRASS_TONES = ['#3f7a3a', '#4f9445', '#65ad52'];
const STRAW_TONES = ['#7a6a2e', '#93803a'];
const GREEN_EAR = ['#6aa83c', '#84c44a'];
const RIPE_EAR = ['#d8a12a', '#f0c65a'];

function blade(ctx, x, base, height, tone) {
  let drift = 0;
  for (let i = 0; i < height; i++) {
    if (i > height * 0.5 && i % 3 === 0) drift += x > 8 ? 1 : -1;
    ctx.fillStyle = tone;
    ctx.fillRect(x + drift, base - i, 1, 1);
  }
}

/* Mata de hierba: hojas de altura y tono variables, con las puntas curvadas
   hacia fuera para que la silueta no sea un cepillo. */
export function grassTuftCanvas(seed) {
  const rng = makeRng(seed);
  return addOutline(pixelCanvas(16, 12, (ctx, w, h) => {
    for (let i = 0; i < 9; i++) {
      const x = 2 + ((rng() * (w - 4)) | 0);
      const height = 4 + ((rng() * 6) | 0);
      blade(ctx, x, h - 1, height, GRASS_TONES[(rng() * GRASS_TONES.length) | 0]);
    }
    ctx.fillStyle = GRASS_TONES[0];
    ctx.fillRect(3, h - 2, w - 6, 2);
  }), INK);
}

const EAR_LENGTH = 8;

/* Espiga de verdad: caña fina y grano en zigzag a los lados, no un bloque de
   color. Sin esto el trigo se lee como hierba alta. */
function ear(ctx, x, top, tones, fat) {
  for (let k = 0; k < EAR_LENGTH; k++) {
    const y = top - k;
    ctx.fillStyle = tones[k % tones.length];
    ctx.fillRect(x, y, 1, 1);
    if (k === EAR_LENGTH - 1) continue;
    const grain = fat && k % 3 === 0 ? 2 : 1;
    const left = k % 2 === 0;
    ctx.fillRect(left ? x - grain : x + 1, y, grain, 1);
  }
  ctx.fillStyle = tones[1];
  ctx.fillRect(x, top - EAR_LENGTH, 1, 2);
}

export function wheatCanvas(ripe) {
  const rng = makeRng(ripe ? 909 : 404);
  const stalk = ripe ? STRAW_TONES : GRASS_TONES;
  const tones = ripe ? RIPE_EAR : GREEN_EAR;
  return addOutline(pixelCanvas(18, 22, (ctx, w, h) => {
    for (let i = 0; i < 5; i++) {
      const x = 2 + i * 3 + ((rng() * 2) | 0);
      const top = 10 + ((rng() * 3) | 0);
      ctx.fillStyle = stalk[(rng() * stalk.length) | 0];
      ctx.fillRect(x, top, 1, h - 1 - top);
      ear(ctx, x, top, tones, ripe);
    }
  }), INK);
}


/* Flor: tallo fino y cuatro pétalos con corazón claro. */
export function flowerCanvas(petal, heart) {
  return addOutline(pixelCanvas(9, 12, (ctx, w, h) => {
    ctx.fillStyle = GRASS_TONES[0];
    ctx.fillRect(4, 5, 1, h - 5);
    ctx.fillStyle = GRASS_TONES[1];
    ctx.fillRect(2, 8, 2, 1);
    ctx.fillRect(5, 6, 2, 1);
    ctx.fillStyle = petal;
    ctx.fillRect(3, 2, 3, 3);
    ctx.fillRect(2, 3, 5, 1);
    ctx.fillRect(4, 1, 1, 5);
    ctx.fillStyle = heart;
    ctx.fillRect(4, 3, 1, 1);
  }), INK);
}
