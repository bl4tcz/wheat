import { pixelCanvas } from './pixel-canvas.js';
import { tilingTexture } from './tiling.js';
import { makeRng } from '../world/rng.js';

const TILE = 32;

/* Los suelos van en gris: el color se lo pone el tinte del material, que es
   lo que permite reutilizar el mismo dibujo para cuatro durezas de tierra.
   Muy poco contraste a propósito: el grano fino a distancia se convierte en
   ruido y ensucia toda la parcela. */
function grey(v) {
  const c = Math.max(0, Math.min(255, v | 0));
  return `rgb(${c},${c},${c})`;
}

/* Césped: manchas anchas y suaves, sin brizna suelta. */
export function grassGround(repeat) {
  const rng = makeRng(61);
  return tilingTexture(pixelCanvas(TILE, TILE, (ctx, w, h) => {
    ctx.fillStyle = grey(168);
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = grey(rng() > 0.5 ? 180 : 156);
      ctx.fillRect((rng() * w) | 0, (rng() * h) | 0, 5 + ((rng() * 7) | 0), 4 + ((rng() * 5) | 0));
    }
  }), repeat);
}

/* Tierra sin roturar: casi lisa, con algún terrón grande. */
export function dirtGround(repeat) {
  const rng = makeRng(67);
  return tilingTexture(pixelCanvas(TILE, TILE, (ctx, w, h) => {
    ctx.fillStyle = grey(172);
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 14; i++) {
      ctx.fillStyle = grey(rng() > 0.5 ? 184 : 160);
      ctx.fillRect((rng() * w) | 0, (rng() * h) | 0, 4 + ((rng() * 6) | 0), 3 + ((rng() * 4) | 0));
    }
  }), repeat);
}

/* Tierra arada: los surcos son la única señal, y son los que distinguen de un
   vistazo la parcela trabajada de la que no lo está. */
export function tilledGround(repeat) {
  return tilingTexture(pixelCanvas(TILE, TILE, (ctx, w, h) => {
    ctx.fillStyle = grey(178);
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 6) {
      ctx.fillStyle = grey(146);
      ctx.fillRect(0, y, w, 2);
      ctx.fillStyle = grey(202);
      ctx.fillRect(0, y + 2, w, 1);
    }
  }), repeat);
}

/* Roca facetada con alguna grieta. */
export function rockFace(repeat) {
  const rng = makeRng(79);
  return tilingTexture(pixelCanvas(16, 16, (ctx, w, h) => {
    ctx.fillStyle = grey(176);
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = grey(rng() > 0.5 ? 194 : 158);
      ctx.fillRect((rng() * w) | 0, (rng() * h) | 0, 4 + ((rng() * 5) | 0), 3 + ((rng() * 4) | 0));
    }
    ctx.fillStyle = grey(128);
    for (let k = 0; k < 8; k++) ctx.fillRect((3 + k) % w, (2 + ((k * 5) % h)) % h, 1, 1);
  }), repeat);
}
