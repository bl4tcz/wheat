import { pixelCanvas, paintRects } from './pixel-canvas.js';
import { addOutline } from './outline.js';

const INK = 0x1a1410;

/* El duende granjero, ahora con cara de goblin trabajador: sombrero de paja
   ancho, orejas puntiagudas, nariz grande, camisa de faena, peto vaquero con
   bolsillo y botas. Tres variantes: `paso` (ciclo de cuatro cuadros, brazos
   en contrapaso), `descanso` (de pie, brazos caídos) y `carga` (los mismos
   cuatro cuadros de piernas con los brazos alzados sosteniendo el producto,
   que viaja como modelo 3D en el ancla `manos` del sprite). */

export const DUENDE_FRAMES = { paso: 4, descanso: 1, carga: 4 };

const P = {
  piel: '#7aa86a', pielLuz: '#8fbf7d', pielSombra: '#5d8a50',
  paja: '#c9a04a', pajaLuz: '#d8b460', pajaSombra: '#b08a3a',
  camisa: '#8a6a3a', camisaLuz: '#a08050',
  peto: '#55708f', petoLuz: '#6a86a8', petoSombra: '#4a6078',
  botas: '#3a2c20', botasSombra: '#2a1e14',
  cinturon: '#4a3a2a', ojo: '#fff6e8',
};

const W = 24, H = 30;

/* Sombrero y cabeza: la nariz y la oreja rompen la silueta del cráneo. */
const SOMBRERO = [
  [8, 0, 8, 4, P.paja], [9, 0, 2, 2, P.pajaLuz],
  [8, 4, 8, 1, P.pajaSombra],
  [2, 5, 20, 1, P.paja], [3, 5, 4, 1, P.pajaLuz], [21, 5, 1, 1, P.pajaSombra],
];

const CABEZA = [
  [6, 6, 10, 7, P.piel], [6, 6, 4, 5, P.pielLuz],
  [2, 8, 4, 3, P.piel], [2, 7, 2, 2, P.pielLuz], [3, 9, 1, 2, P.pielSombra],
  [15, 8, 3, 3, P.piel], [16, 9, 1, 1, P.pielSombra],
  [10, 7, 3, 2, P.ojo], [12, 7, 1, 2, '#2a2420'], [11, 6, 2, 1, P.pielSombra],
  [13, 11, 2, 1, P.pielSombra],
];

const TRONCO = [
  [7, 12, 8, 8, P.camisa], [7, 12, 3, 3, P.camisaLuz],
  [8, 12, 1, 4, P.peto], [12, 12, 1, 4, P.peto],
  [8, 15, 5, 4, P.peto], [9, 16, 3, 3, P.petoLuz], [9, 18, 3, 1, P.petoSombra],
  [7, 19, 8, 1, P.cinturon], [7, 20, 8, 2, P.peto],
];

/* Pierna apoyada o levantada: la levantada acorta el muslo y sube la bota. */
function pierna(ctx, x, levantada) {
  ctx.fillStyle = P.piel;
  ctx.fillRect(x, 22, 2, levantada ? 3 : 5);
  ctx.fillStyle = P.botas;
  ctx.fillRect(levantada ? x : x - 1, levantada ? 25 : 27, 3, 2);
}

/* Brazos por variante: en contrapaso al andar, caídos al descansar y alzados
   sosteniendo el producto cuando carga. */
function brazos(ctx, variante, cuadro) {
  if (variante === 'carga') {
    ctx.fillStyle = P.piel;
    ctx.fillRect(11, 11, 2, 4); ctx.fillRect(14, 11, 2, 4);
    ctx.fillStyle = P.pielLuz;
    ctx.fillRect(11, 9, 2, 2); ctx.fillRect(14, 9, 2, 2);
    return;
  }
  if (variante === 'descanso') {
    ctx.fillStyle = P.piel;
    ctx.fillRect(4, 13, 2, 5); ctx.fillRect(14, 13, 2, 5);
    ctx.fillStyle = P.pielLuz;
    ctx.fillRect(4, 18, 2, 1); ctx.fillRect(14, 18, 2, 1);
    return;
  }
  /* paso: los brazos se contrapesan —pierna delantera arriba, brazo trasero
     arriba y al revés— y las manos bombean con ellos. */
  const atrasArriba = cuadro === 1, delanteArriba = cuadro === 3;
  ctx.fillStyle = P.piel;
  ctx.fillRect(4, atrasArriba ? 12 : 14, 2, 4);
  ctx.fillRect(delanteArriba ? 15 : 14, delanteArriba ? 12 : 13, 2, delanteArriba ? 4 : 5);
  ctx.fillStyle = P.pielLuz;
  ctx.fillRect(4, atrasArriba ? 16 : 18, 2, 1);
  ctx.fillRect(delanteArriba ? 15 : 14, delanteArriba ? 16 : 18, 2, 1);
}

function pintar(ctx, variante, cuadro) {
  const frente = cuadro === 1;      // la pierna delantera se levanta
  const atras = cuadro === 3;       // la trasera
  paintRects(ctx, SOMBRERO);
  paintRects(ctx, CABEZA);
  paintRects(ctx, TRONCO);
  pierna(ctx, 9, frente);
  pierna(ctx, 12, atras);
  brazos(ctx, variante, cuadro);
}

export function duendeCanvas(variante, cuadro) {
  return addOutline(pixelCanvas(W, H, (ctx) => pintar(ctx, variante, cuadro)), INK);
}

export function duendeAspect() {
  return W / H;
}