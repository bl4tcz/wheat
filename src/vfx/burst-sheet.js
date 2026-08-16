import { STYLE } from '../style/settings.js';

const PARTICLES = 12;
const CORE_SIZE = 4;
const CORE_FRAMES = 2;

function hash(i) {
  const n = Math.sin(i * 127.1) * 43758.5453;
  return n - Math.floor(n);
}

/* Tira horizontal de cuadros de una explosión de píxeles. Los cuadros son
   pocos (STYLE.vfx.frames) y se reproducen a frame-rate limitado. */
export function burstSheet(kind) {
  const { cell, frames } = STYLE.vfx;
  const canvas = document.createElement('canvas');
  canvas.width = cell * frames;
  canvas.height = cell;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const center = cell / 2;

  for (let f = 0; f < frames; f++) {
    const offset = f * cell;
    const t = f / (frames - 1);
    const radius = 1.2 + t * (center - 2);
    const dot = t > 0.6 ? 1 : 2;
    for (let p = 0; p < PARTICLES; p++) {
      const angle = hash(p) * Math.PI * 2;
      const spread = 0.55 + hash(p + PARTICLES) * 0.6;
      const x = Math.round(center + Math.cos(angle) * radius * spread) + offset;
      const y = Math.round(center + Math.sin(angle) * radius * spread);
      ctx.fillStyle = hash(p + PARTICLES * 2) > 0.5 ? kind.core : kind.edge;
      ctx.fillRect(x, y, dot, dot);
    }
    if (f < CORE_FRAMES) {
      ctx.fillStyle = kind.core;
      ctx.fillRect(offset + center - CORE_SIZE / 2, center - CORE_SIZE / 2, CORE_SIZE, CORE_SIZE);
    }
  }
  return canvas;
}
