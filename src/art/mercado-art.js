import { pixelCanvas, paintRects } from './pixel-canvas.js';
import { PALETTE } from '../style/palette.js';

/* Texturas del vestido de los puestos del mercado: el toldo listado que cuelga
   del alero, en la colorway de cada producto. Cada puesto cuelga la suya —
   trigo dorado, harina crema, tortas rosadas — para que la franja de color
   diga la mercancía de lejos, antes de acercarse a leer nada. */

export const TOLDO_COLORWAY = {
  trigo: PALETTE.toldoTrigo,
  harina: PALETTE.toldoHarina,
  torta: PALETTE.toldoTorta,
};

/* Lienzo de rayas verticales: cuatro téxeles por banda. Como el toldo es un
   tablero alargado, la repetición se lee como el rayado de los toldos de
   feria. */
export function toldoCanvas(kind) {
  const [claro, oscuro] = TOLDO_COLORWAY[kind];
  return pixelCanvas(32, 16, (ctx, w, h) => {
    const rects = [];
    for (let x = 0; x < w; x += 4) {
      rects.push([x, 0, 2, h, claro], [x + 2, 0, 2, h, oscuro]);
    }
    paintRects(ctx, rects);
  });
}