import { STYLE } from '../style/settings.js';

/* Resolución interna del render: altura fija, ancho derivado del aspecto
   real de la ventana para conservar píxeles cuadrados. */
const FALLBACK_ASPECT = 16 / 9;

export function pixelSize() {
  const h = STYLE.render.height;
  // la ventana puede medir 0 si la pestaña aún no se ha compuesto
  const aspect = innerHeight > 0 ? innerWidth / innerHeight : 0;
  const w = Math.max(1, Math.round(h * (aspect || FALLBACK_ASPECT)));
  return { w, h };
}
