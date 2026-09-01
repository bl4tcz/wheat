import { pixelCanvas, paintRects } from './pixel-canvas.js';
import { addOutline } from './outline.js';

const INK = 0x1a1410;

/* Cada criatura se compone de rectángulos sobre una rejilla pequeña. Las
   patas van aparte porque son lo único que cambia entre cuadros. El duende
   granjero ya no vive aquí: tiene su propio arte, más detallado, en
   duende-art.js. */
const SPECS = {
  cow: {
    w: 26, h: 19, legY: 12, legH: 6,
    body: [
      [4, 4, 17, 9, '#e4dfd2'], [6, 5, 5, 4, '#3b3630'], [13, 8, 5, 4, '#3b3630'],
      [19, 5, 6, 8, '#e4dfd2'], [23, 9, 3, 3, '#c98a8a'], [18, 4, 2, 2, '#e4dfd2'],
      [20, 2, 2, 2, '#d8d2c4'], [24, 2, 2, 2, '#d8d2c4'],
      [2, 4, 2, 8, '#e4dfd2'], [1, 10, 2, 3, '#3b3630'],
    ],
    legs: [[5, 3], [9, 3], [15, 3], [19, 3]],
    legColor: '#3b3630',
    details: [[19, 5, 1, 8, '#1a1410'], [21, 7, 1, 1, '#1a1410'], [23, 11, 2, 1, '#8a5a5a']],
  },
  sheep: {
    w: 22, h: 17, legY: 11, legH: 5,
    body: [
      [3, 4, 14, 8, '#e8e5dc'], [4, 2, 3, 3, '#e8e5dc'], [8, 2, 3, 3, '#e8e5dc'],
      [12, 2, 3, 3, '#e8e5dc'], [2, 6, 2, 4, '#e8e5dc'], [16, 5, 5, 6, '#3a352f'],
      [19, 8, 2, 2, '#2a2622'], [16, 3, 2, 2, '#3a352f'],
    ],
    legs: [[5, 2], [8, 2], [13, 2], [16, 2]],
    legColor: '#3a352f',
    details: [[18, 7, 1, 1, '#e8e5dc'], [20, 10, 2, 1, '#1a1410']],
  },
  pig: {
    w: 20, h: 14, legY: 9, legH: 4,
    body: [
      [2, 3, 13, 7, '#d59a92'], [14, 4, 5, 6, '#d59a92'], [17, 7, 3, 3, '#b06e68'],
      [13, 1, 3, 3, '#c08880'], [1, 3, 2, 2, '#c08880'], [0, 4, 2, 2, '#c08880'],
      [6, 5, 4, 2, '#c08880'],
    ],
    legs: [[3, 2], [6, 2], [10, 2], [13, 2]],
    legColor: '#a8635d',
    details: [[16, 6, 1, 1, '#1a1410'], [18, 8, 1, 1, '#7a4642'], [19, 8, 1, 1, '#7a4642']],
  },
  hen: {
    w: 13, h: 15, legY: 10, legH: 4,
    body: [
      [2, 5, 8, 6, '#eeeae0'], [7, 2, 4, 5, '#eeeae0'], [8, 0, 2, 2, '#c4432e'],
      [10, 4, 3, 2, '#e8b33c'], [3, 6, 5, 3, '#d5d0c4'], [0, 3, 3, 4, '#eeeae0'],
      [0, 2, 2, 2, '#d5d0c4'],
    ],
    legs: [[4, 1], [7, 1]],
    legColor: '#e8b33c',
    details: [[9, 3, 1, 1, '#1a1410']],
  },
  /* --- los tres bichos con nombre --- */
  mouse: {
    w: 17, h: 12, legY: 8, legH: 3,
    body: [
      [3, 3, 8, 6, '#9a9086'], [10, 4, 5, 5, '#9a9086'], [9, 1, 4, 4, '#b0a69a'],
      [10, 2, 2, 2, '#c99a9a'], [0, 4, 4, 1, '#9a9086'], [0, 3, 1, 2, '#9a9086'],
    ],
    legs: [[4, 2], [9, 2]],
    legColor: '#6d655c',
    details: [[13, 6, 1, 1, '#1a1410'], [15, 7, 2, 2, '#d99a9a']],
  },
  cat: {
    w: 24, h: 15, legY: 10, legH: 5,
    body: [
      [4, 4, 12, 7, '#e8dcc4'], [16, 3, 6, 6, '#e8dcc4'],
      [16, 0, 2, 3, '#e8dcc4'], [20, 0, 2, 3, '#e8dcc4'],
      [6, 4, 2, 4, '#c9b795'], [10, 4, 2, 4, '#c9b795'], [14, 4, 1, 4, '#c9b795'],
      [1, 2, 3, 1, '#e8dcc4'], [0, 2, 1, 5, '#e8dcc4'], [3, 5, 2, 1, '#e8dcc4'],
    ],
    legs: [[5, 2], [8, 2], [13, 2], [16, 2]],
    legColor: '#cbbb9c',
    details: [[18, 5, 1, 1, '#3a6b4a'], [21, 5, 1, 1, '#3a6b4a'], [20, 7, 2, 1, '#c99a9a']],
  },
  chick: {
    w: 12, h: 12, legY: 8, legH: 3,
    body: [
      [2, 4, 7, 5, '#f2d24a'], [4, 1, 5, 4, '#f7de6a'], [3, 5, 4, 3, '#e0bc35'],
    ],
    legs: [[4, 1], [6, 1]],
    legColor: '#e08a2a',
    details: [[7, 2, 1, 1, '#1a1410'], [9, 3, 2, 2, '#e08a2a']],
  },
};

/* frame 0/1 = paso; frame 2 = pastando (todo el cuerpo baja y la cabeza se
   hunde en la hierba). */
function drawAnimal(ctx, spec, frame) {
  const grazing = frame === 2;
  const drop = grazing ? 2 : 0;
  const shift = ([x, y, w, h, c]) => [x, y + drop, w, h, c];
  paintRects(ctx, spec.body.map(shift));
  spec.legs.forEach(([x, w], i) => {
    const lift = grazing ? 0 : (i % 2 === frame % 2 ? 1 : 0);
    ctx.fillStyle = spec.legColor;
    ctx.fillRect(x, spec.legY + drop, w, spec.legH - lift);
  });
  // ojo, morro y línea de cuello: sin ellos la silueta no se lee como un animal
  paintRects(ctx, spec.details.map(shift));
}

export function animalCanvas(kind, frame) {
  const spec = SPECS[kind];
  return addOutline(pixelCanvas(spec.w, spec.h, (ctx) => drawAnimal(ctx, spec, frame)), INK);
}

export function animalAspect(kind) {
  const spec = SPECS[kind];
  return spec.w / spec.h;
}
