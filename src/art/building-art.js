import { pixelCanvas } from './pixel-canvas.js';
import { tilingTexture } from './tiling.js';
import { makeRng } from '../world/rng.js';

const PANEL = 32;
const TILE = 16;
const PLASTER = '#ddd4b8';
const PLASTER_DIM = '#c8bfa2';
const BEAM = '#4a3526';
const BEAM_LIT = '#5e4634';

function speckle(ctx, w, h, color, count, rng) {
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) ctx.fillRect((rng() * w) | 0, (rng() * h) | 0, 1, 1);
}

/* Entramado de madera (Fachwerk): postes, durmiente, carrera y una tornapunta
   en diagonal sobre el relleno de yeso. Es la fachada de la Colonia Tovar. */
export function fachwerk(repeatX, repeatY) {
  const rng = makeRng(5);
  return tilingTexture(pixelCanvas(PANEL, PANEL, (ctx, w, h) => {
    ctx.fillStyle = PLASTER;
    ctx.fillRect(0, 0, w, h);
    speckle(ctx, w, h, PLASTER_DIM, 90, rng);
    ctx.fillStyle = BEAM;
    ctx.fillRect(0, 0, w, 3);          // carrera superior
    ctx.fillRect(0, h - 4, w, 4);      // durmiente
    ctx.fillRect(0, 0, 3, h);          // poste izquierdo
    ctx.fillRect(w - 3, 0, 3, h);      // poste derecho
    ctx.fillRect(w / 2 - 1, 0, 3, h);  // poste central
    // tornapuntas: dos diagonales que cierran el aspa característica
    for (let i = 0; i < h; i++) {
      const t = i / h;
      ctx.fillRect(2 + ((t * (w / 2 - 4)) | 0), h - 1 - i, 3, 1);
      ctx.fillRect(w - 5 - ((t * (w / 2 - 4)) | 0), h - 1 - i, 3, 1);
    }
    ctx.fillStyle = BEAM_LIT;
    ctx.fillRect(0, 0, w, 1);
    ctx.fillRect(0, h - 4, w, 1);
  }), repeatX, repeatY);
}

/* Yeso liso para hastiales y muros sin entramado. */
export function plasterWall(repeatX, repeatY) {
  const rng = makeRng(11);
  return tilingTexture(pixelCanvas(TILE, TILE, (ctx, w, h) => {
    ctx.fillStyle = PLASTER;
    ctx.fillRect(0, 0, w, h);
    speckle(ctx, w, h, PLASTER_DIM, 26, rng);
    speckle(ctx, w, h, '#efe7cf', 14, rng);
  }), repeatX, repeatY);
}

/* Teja curva oscura, muy solapada: los tejados de la Colonia son empinados. */
export function roofTile(repeatX, repeatY) {
  return tilingTexture(pixelCanvas(TILE, TILE, (ctx, w, h) => {
    ctx.fillStyle = '#7c3a2e';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 4) {
      const offset = (y / 4) % 2 === 0 ? 0 : 4;
      ctx.fillStyle = '#4e211b';
      ctx.fillRect(0, y, w, 1);
      for (let x = offset; x < w; x += 8) ctx.fillRect(x, y, 1, 4);
      ctx.fillStyle = '#9c5040';
      ctx.fillRect(0, y + 1, w, 1);
    }
  }), repeatX, repeatY);
}

/* Mampostería irregular de canto rodado para zócalos y pozos. */
export function fieldstone(repeatX, repeatY) {
  const rng = makeRng(23);
  return tilingTexture(pixelCanvas(TILE, TILE, (ctx, w, h) => {
    ctx.fillStyle = '#6f6a60';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 12; i++) {
      const x = (rng() * w) | 0;
      const y = (rng() * h) | 0;
      const sw = 3 + ((rng() * 3) | 0);
      const sh = 2 + ((rng() * 3) | 0);
      ctx.fillStyle = rng() > 0.5 ? '#8d887c' : '#7d786d';
      ctx.fillRect(x, y, sw, sh);
      ctx.fillStyle = '#a19c90';
      ctx.fillRect(x, y, sw - 1, 1);
    }
  }), repeatX, repeatY);
}

/* Viga oscura con veta vertical, para postes, vallas y barandas. */
export function timberBeam(repeatX, repeatY) {
  const rng = makeRng(37);
  return tilingTexture(pixelCanvas(8, TILE, (ctx, w, h) => {
    ctx.fillStyle = '#5b4230';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#42301f';
    for (let x = 1; x < w; x += 3) ctx.fillRect(x, 0, 1, h);
    ctx.fillStyle = '#6f5340';
    for (let i = 0; i < 10; i++) ctx.fillRect((rng() * w) | 0, (rng() * h) | 0, 1, 2);
  }), repeatX, repeatY);
}

/* Adoquín redondeado para el camino real. */
export function cobble(repeatX, repeatY) {
  const rng = makeRng(43);
  return tilingTexture(pixelCanvas(TILE, TILE, (ctx, w, h) => {
    ctx.fillStyle = '#544a41';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 4) {
      const offset = (y / 4) % 2 === 0 ? 0 : 2;
      for (let x = offset; x < w; x += 4) {
        ctx.fillStyle = rng() > 0.5 ? '#6d6156' : '#7c6f62';
        ctx.fillRect(x, y, 3, 3);
        ctx.fillStyle = '#897c6d';
        ctx.fillRect(x, y, 2, 1);
      }
    }
  }), repeatX, repeatY);
}
