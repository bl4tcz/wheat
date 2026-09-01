import { pixelCanvas } from './pixel-canvas.js';
import { tilingTexture as tiling } from './tiling.js';
import { makeRng } from '../world/rng.js';

const TILE = 16;

/* Chapa remachada: placas con junta oscura y un remache en cada esquina. */
export function rivetedPlate(repeat) {
  return tiling(pixelCanvas(TILE, TILE, (ctx, w, h) => {
    ctx.fillStyle = '#b0b6c8';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#8f95a8';
    ctx.fillRect(0, 0, w, 1);
    ctx.fillRect(0, h / 2, w, 1);
    ctx.fillRect(0, 0, 1, h);
    ctx.fillStyle = '#6d7286';
    ctx.fillRect(0, h - 1, w, 1);
    ctx.fillStyle = '#e0e4f0';
    for (const [x, y] of [[2, 2], [12, 2], [2, 10], [12, 10]]) ctx.fillRect(x, y, 2, 2);
    ctx.fillStyle = '#6d7286';
    for (const [x, y] of [[3, 3], [13, 3], [3, 11], [13, 11]]) ctx.fillRect(x, y, 1, 1);
  }), repeat);
}

/* Sillería: hiladas de bloques desplazadas media pieza. */
export function masonry(repeat, repeatY) {
  const rng = makeRng(17);
  return tiling(pixelCanvas(TILE, TILE, (ctx, w, h) => {
    ctx.fillStyle = '#9aa0b4';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#7c8298';
    for (let y = 0; y < h; y += 5) {
      ctx.fillRect(0, y, w, 1);
      const offset = (y / 5) % 2 === 0 ? 0 : 4;
      for (let x = offset; x < w; x += 8) ctx.fillRect(x, y, 1, 5);
    }
    ctx.fillStyle = '#b4bacc';
    for (let i = 0; i < 10; i++) ctx.fillRect((rng() * w) | 0, (rng() * h) | 0, 1, 1);
  }), repeat, repeatY);
}

/* Tablas horizontales con veta. */
export function planks(repeat) {
  const rng = makeRng(29);
  return tiling(pixelCanvas(TILE, TILE, (ctx, w, h) => {
    ctx.fillStyle = '#a98b6a';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#7d6448';
    for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1);
    ctx.fillStyle = '#c0a382';
    for (let i = 0; i < 14; i++) ctx.fillRect((rng() * w) | 0, (rng() * h) | 0, 2, 1);
  }), repeat);
}

/* Teja escamada para los tejados. */
export function shingles(repeat) {
  return tiling(pixelCanvas(TILE, TILE, (ctx, w, h) => {
    ctx.fillStyle = '#c98a72';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#9c6252';
    for (let y = 0; y < h; y += 4) {
      ctx.fillRect(0, y, w, 1);
      const offset = (y / 4) % 2 === 0 ? 0 : 3;
      for (let x = offset; x < w; x += 6) ctx.fillRect(x, y, 1, 4);
    }
    ctx.fillStyle = '#e0a68c';
    for (let y = 1; y < h; y += 4) ctx.fillRect(0, y, w, 1);
  }), repeat);
}

/* Toldo a rayas crema y rojo con la arandela de costura: la firma de un puesto
   de pan. Las panaderías lo llevan sobre la ventana del mostrador. */
export function awningStripes(repeat) {
  return tiling(pixelCanvas(TILE, TILE, (ctx, w, h) => {
    ctx.fillStyle = '#e8e2d0';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#b04a3a';
    for (let x = 0; x < w; x += 4) ctx.fillRect(x, 0, 2, h);
    ctx.fillStyle = '#c25c4a';
    ctx.fillRect(0, h - 1, w, 1);
    ctx.fillStyle = '#fbf6ea';
    for (const x of [0, 4, 8, 12]) ctx.fillRect(x, 0, 1, 1);
  }), repeat);
}

/* Toldo a rayas crema y rosa: la misma costura, en el color de la repostería.
   Es la firma de la pastelería, hermana del toldo del puesto de tortas. */
export function pasteleriaAwning(repeat) {
  return tiling(pixelCanvas(TILE, TILE, (ctx, w, h) => {
    ctx.fillStyle = '#fbf6ea';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#d06a8c';
    for (let x = 0; x < w; x += 4) ctx.fillRect(x, 0, 2, h);
    ctx.fillStyle = '#f29bb6';
    ctx.fillRect(0, h - 1, w, 1);
    ctx.fillStyle = '#fffaf0';
    for (const x of [0, 4, 8, 12]) ctx.fillRect(x, 0, 1, 1);
  }), repeat);
}
