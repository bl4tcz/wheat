import { pixelCanvas, paintRects } from './pixel-canvas.js';
import { addOutline } from './outline.js';

const INK = 0x1a1410;

/* El duende panadero: el mismo goblin trabajador que el duende granjero, pero
   con oficio de pan. Gorrito blanco de cocinero, delantal enharinado sobre la
   camisa y las manos metidas en el horno. Tres variantes: `hornea` (el ciclo
   de meter y sacar el pan, tres cuadros), `paso` (andar llevando pan al
   mostrador) y `descanso` (de pie, brazos caídos). */

export const PANADERO_FRAMES = { hornea: 3, paso: 3, descanso: 1 };

const P = {
  piel: '#7aa86a', pielLuz: '#8fbf7d', pielSombra: '#5d8a50',
  gorra: '#f2ede0', gorraLuz: '#fffaf0', gorraSombra: '#d8d2c4',
  camisa: '#6a5a48', camisaLuz: '#7a6a56',
  delantal: '#f0e6c8', delantalLuz: '#fbf3da', delantalSombra: '#d9cfae',
  pan: '#c08a4a', panLuz: '#d8a05e',
  pantalon: '#4a3a2a', botas: '#3a2c20',
  ojo: '#fff6e8',
};

const W = 24, H = 30;

/* Gorro de cocinero: bola ancha con pliegue y cinta. Ocupa el mismo sitio que
   el sombrero de paja del granjero, para no cambiar la silueta general. */
const GORRO = [
  [8, 0, 8, 2, P.gorraLuz],
  [6, 2, 12, 1, P.gorra],
  [5, 3, 14, 1, P.gorra],
  [5, 4, 14, 1, P.gorraSombra],
  [3, 5, 18, 1, P.gorra],
  [4, 5, 4, 1, P.gorraLuz],
];

const CABEZA = [
  [6, 6, 10, 7, P.piel], [6, 6, 4, 5, P.pielLuz],
  [2, 8, 4, 3, P.piel], [2, 7, 2, 2, P.pielLuz], [3, 9, 1, 2, P.pielSombra],
  [15, 8, 3, 3, P.piel], [16, 9, 1, 1, P.pielSombra],
  [10, 7, 3, 2, P.ojo], [12, 7, 1, 2, '#2a2420'], [11, 6, 2, 1, P.pielSombra],
  [13, 11, 2, 1, P.pielSombra],
];

/* Camisa de faena y delantal blanco encima; el pantalón asoma abajo. */
const TRONCO = [
  [7, 12, 8, 8, P.camisa], [7, 12, 3, 3, P.camisaLuz],
  [8, 14, 6, 5, P.delantal], [9, 15, 4, 4, P.delantalLuz],
  [8, 19, 6, 1, P.delantalSombra],
  [7, 20, 8, 2, P.pantalon],
];

/* Pierna apoyada o levantada, igual que el duende granjero. */
function pierna(ctx, x, levantada) {
  ctx.fillStyle = P.piel;
  ctx.fillRect(x, 22, 2, levantada ? 3 : 5);
  ctx.fillStyle = P.botas;
  ctx.fillRect(levantada ? x : x - 1, levantada ? 25 : 27, 3, 2);
}

/* Quieto: brazos caídos a los lados. */
function brazosDescanso(ctx) {
  ctx.fillStyle = P.piel;
  ctx.fillRect(4, 13, 2, 5); ctx.fillRect(14, 13, 2, 5);
  ctx.fillStyle = P.pielLuz;
  ctx.fillRect(4, 18, 2, 1); ctx.fillRect(14, 18, 2, 1);
}

/* Andando: los brazos contrapesan las piernas —pierna izquierda arriba, brazo
   derecho arriba y al revés. */
function brazosPaso(ctx, cuadro) {
  const izqArriba = cuadro === 1, derArriba = cuadro === 2;
  ctx.fillStyle = P.piel;
  ctx.fillRect(4, izqArriba ? 12 : 14, 2, 4);
  ctx.fillRect(14, derArriba ? 12 : 14, 2, 4);
  ctx.fillStyle = P.pielLuz;
  ctx.fillRect(4, izqArriba ? 16 : 18, 2, 1);
  ctx.fillRect(14, derArriba ? 16 : 18, 2, 1);
}

/* El ciclo del horno: 0 con el pan en las manos, 1 agachado metiéndolo, 2 de
   pie sacando una hogaza alzada. `drop` baja el cuerpo en el cuadro 1 para
   leer la agachada sin tocar las piernas. */
function brazosHornea(ctx, cuadro, drop) {
  if (cuadro === 0) {
    ctx.fillStyle = P.piel;
    ctx.fillRect(4, 12, 2, 4); ctx.fillRect(14, 12, 2, 4);
    ctx.fillStyle = P.pielLuz;
    ctx.fillRect(4, 16, 2, 1); ctx.fillRect(14, 16, 2, 1);
    ctx.fillStyle = P.pan;
    ctx.fillRect(10, 13 + drop, 4, 3);
    ctx.fillStyle = P.panLuz;
    ctx.fillRect(10, 13 + drop, 4, 1);
    return;
  }
  if (cuadro === 1) {
    ctx.fillStyle = P.piel;
    ctx.fillRect(4, 14 + drop, 2, 5); ctx.fillRect(14, 14 + drop, 2, 5);
    ctx.fillStyle = P.pielLuz;
    ctx.fillRect(4, 19 + drop, 2, 1); ctx.fillRect(14, 19 + drop, 2, 1);
    return;
  }
  ctx.fillStyle = P.piel;
  ctx.fillRect(4, 13 + drop, 2, 4); ctx.fillRect(14, 9 + drop, 2, 4);
  ctx.fillStyle = P.pielLuz;
  ctx.fillRect(4, 17 + drop, 2, 1); ctx.fillRect(14, 13 + drop, 2, 1);
  ctx.fillStyle = P.pan;
  ctx.fillRect(14, 6 + drop, 3, 3);
  ctx.fillStyle = P.panLuz;
  ctx.fillRect(14, 6 + drop, 3, 1);
}

function pintar(ctx, variante, cuadro) {
  const drop = variante === 'hornea' && cuadro === 1 ? 2 : 0;
  const shift = ([x, y, w, h, c]) => [x, y + drop, w, h, c];
  paintRects(ctx, GORRO.map(shift));
  paintRects(ctx, CABEZA.map(shift));
  paintRects(ctx, TRONCO.map(shift));
  if (variante === 'paso') {
    pierna(ctx, 9, cuadro === 1);
    pierna(ctx, 12, cuadro === 2);
    brazosPaso(ctx, cuadro);
  } else if (variante === 'hornea') {
    pierna(ctx, 9, false);
    pierna(ctx, 12, false);
    brazosHornea(ctx, cuadro, drop);
  } else {
    pierna(ctx, 9, false);
    pierna(ctx, 12, false);
    brazosDescanso(ctx);
  }
}

export function panaderoCanvas(variante, cuadro) {
  return addOutline(pixelCanvas(W, H, (ctx) => pintar(ctx, variante, cuadro)), INK);
}

export function panaderoAspect() {
  return W / H;
}