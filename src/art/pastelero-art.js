import { pixelCanvas, paintRects } from './pixel-canvas.js';
import { addOutline } from './outline.js';

const INK = 0x1a1410;

/* El duende pastelero: el mismo goblin trabajador que el panadero, con oficio
   de repostería. Gorro de cocinero con cinta rosa, delantal rosa sobre la
   camisa y manga de pastelero en la mano. Tres variantes: `decorar` (el ciclo
   de aplicar crema a una tarta con la manga), `paso` (andar llevando una tarta
   al mostrador) y `descanso` (de pie, brazos caídos). El rosa es el color de
   la repostería: dice pastelería sin leer nada. */

export const PASTELERO_FRAMES = { decorar: 3, paso: 3, descanso: 1 };

const P = {
  piel: '#7aa86a', pielLuz: '#8fbf7d', pielSombra: '#5d8a50',
  gorra: '#f2ede0', gorraLuz: '#fffaf0', gorraSombra: '#d8d2c4', banda: '#e88aa8',
  camisa: '#6a5a48', camisaLuz: '#7a6a56',
  delantal: '#e88aa8', delantalLuz: '#f7b7c9', delantalSombra: '#c96a86',
  pantalon: '#4a3a2a', botas: '#3a2c20',
  ojo: '#fff6e8',
  tartaRosa: '#e06a8a', tartaRosaLuz: '#f29bb6',
  crema: '#fff1da', cremaSombra: '#e8c9a8',
  cereza: '#c9332c',
  manga: '#f2ede0', mangaLuz: '#fffaf0',
};

const W = 24, H = 30;

/* Gorro de cocinero con la cinta rosa de la repostería: bola ancha con pliegue
   y cinta, como el del panadero pero en el color del oficio. */
const GORRO = [
  [8, 0, 8, 2, P.gorraLuz],
  [6, 2, 12, 1, P.gorra],
  [5, 3, 14, 1, P.gorra],
  [5, 4, 14, 1, P.gorraSombra],
  [3, 5, 18, 1, P.banda],
];

const CABEZA = [
  [6, 6, 10, 7, P.piel], [6, 6, 4, 5, P.pielLuz],
  [2, 8, 4, 3, P.piel], [2, 7, 2, 2, P.pielLuz], [3, 9, 1, 2, P.pielSombra],
  [15, 8, 3, 3, P.piel], [16, 9, 1, 1, P.pielSombra],
  [10, 7, 3, 2, P.ojo], [12, 7, 1, 2, '#2a2420'], [11, 6, 2, 1, P.pielSombra],
  [13, 11, 2, 1, P.pielSombra],
];

/* Camisa de faena y delantal rosa encima; el pantalón asoma abajo. */
const TRONCO = [
  [7, 12, 8, 8, P.camisa], [7, 12, 3, 3, P.camisaLuz],
  [8, 14, 6, 5, P.delantal], [9, 15, 4, 4, P.delantalLuz],
  [8, 19, 6, 1, P.delantalSombra],
  [7, 20, 8, 2, P.pantalon],
];

/* Pierna apoyada o levantada, igual que el panadero. */
function pierna(ctx, x, levantada) {
  ctx.fillStyle = P.piel;
  ctx.fillRect(x, 22, 2, levantada ? 3 : 5);
  ctx.fillStyle = P.botas;
  ctx.fillRect(levantada ? x : x - 1, levantada ? 25 : 27, 3, 2);
}

/* Una tarta de dos capas sobre el mostrador: rosa abajo, crema arriba, y la
   cereza cuando está rematada. */
function tarta(ctx, x, y, conCereza) {
  ctx.fillStyle = P.tartaRosa;
  ctx.fillRect(x, y + 2, 5, 3);
  ctx.fillStyle = P.tartaRosaLuz;
  ctx.fillRect(x, y + 2, 5, 1);
  ctx.fillStyle = P.crema;
  ctx.fillRect(x, y, 5, 2);
  ctx.fillStyle = P.cremaSombra;
  ctx.fillRect(x, y + 1, 5, 1);
  if (conCereza) {
    ctx.fillStyle = P.cereza;
    ctx.fillRect(x + 2, y - 1, 1, 1);
  }
}

/* La manga de pastelero: cuerpo arriba y punta abajo; al aplicar, deja un
   remolino de crema bajo la punta. */
function manga(ctx, x, y, aplicando) {
  ctx.fillStyle = P.manga;
  ctx.fillRect(x, y, 2, 4);
  ctx.fillRect(x + 1, y - 1, 1, 1);
  ctx.fillStyle = P.mangaLuz;
  ctx.fillRect(x, y, 2, 1);
  if (aplicando) {
    ctx.fillStyle = P.crema;
    ctx.fillRect(x - 1, y + 4, 4, 1);
  }
}

/* Quieto: brazos caídos a los lados. */
function brazosDescanso(ctx) {
  ctx.fillStyle = P.piel;
  ctx.fillRect(4, 13, 2, 5); ctx.fillRect(14, 13, 2, 5);
  ctx.fillStyle = P.pielLuz;
  ctx.fillRect(4, 18, 2, 1); ctx.fillRect(14, 18, 2, 1);
}

/* El ciclo de decorar: la manga baja sobre la tarta, aplica el remolino y
   sube con la cereza puesta. El cuerpo se inclina hacia la tarta en el
   cuadro del medio; la tarta queda quieta sobre el mostrador. */
function brazosDecorar(ctx, cuadro) {
  if (cuadro === 0) {
    ctx.fillStyle = P.piel;
    ctx.fillRect(4, 12, 2, 4); ctx.fillRect(14, 12, 2, 4);
    ctx.fillStyle = P.pielLuz;
    ctx.fillRect(4, 16, 2, 1); ctx.fillRect(14, 16, 2, 1);
    tarta(ctx, 9, 13, false);
    manga(ctx, 12, 8, false);
    return;
  }
  if (cuadro === 1) {
    ctx.fillStyle = P.piel;
    ctx.fillRect(4, 14, 2, 5); ctx.fillRect(14, 14, 2, 5);
    ctx.fillStyle = P.pielLuz;
    ctx.fillRect(4, 19, 2, 1); ctx.fillRect(14, 19, 2, 1);
    tarta(ctx, 9, 13, false);
    manga(ctx, 12, 10, true);
    return;
  }
  ctx.fillStyle = P.piel;
  ctx.fillRect(4, 13, 2, 4); ctx.fillRect(14, 9, 2, 4);
  ctx.fillStyle = P.pielLuz;
  ctx.fillRect(4, 17, 2, 1); ctx.fillRect(14, 13, 2, 1);
  tarta(ctx, 9, 13, true);
  manga(ctx, 12, 7, false);
}

/* Andando: los brazos contrapesan las piernas y llevan una tarta firme al
   frente, que no se bambolea con el paso. */
function brazosPaso(ctx, cuadro) {
  const izqArriba = cuadro === 1, derArriba = cuadro === 2;
  ctx.fillStyle = P.piel;
  ctx.fillRect(4, izqArriba ? 12 : 14, 2, 4);
  ctx.fillRect(14, derArriba ? 12 : 14, 2, 4);
  ctx.fillStyle = P.pielLuz;
  ctx.fillRect(4, izqArriba ? 16 : 18, 2, 1);
  ctx.fillRect(14, derArriba ? 16 : 18, 2, 1);
  tarta(ctx, 9, 12, false);
}

function pintar(ctx, variante, cuadro) {
  paintRects(ctx, GORRO);
  paintRects(ctx, CABEZA);
  paintRects(ctx, TRONCO);
  if (variante === 'paso') {
    pierna(ctx, 9, cuadro === 1);
    pierna(ctx, 12, cuadro === 2);
    brazosPaso(ctx, cuadro);
  } else if (variante === 'decorar') {
    pierna(ctx, 9, false);
    pierna(ctx, 12, false);
    brazosDecorar(ctx, cuadro);
  } else {
    pierna(ctx, 9, false);
    pierna(ctx, 12, false);
    brazosDescanso(ctx);
  }
}

export function pasteleroCanvas(variante, cuadro) {
  return addOutline(pixelCanvas(W, H, (ctx) => pintar(ctx, variante, cuadro)), INK);
}

export function pasteleroAspect() {
  return W / H;
}