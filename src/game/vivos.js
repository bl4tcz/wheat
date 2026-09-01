import { CFG } from '../config.js';

/* Los transformadores vivos: gallinero y establo. Comen trigo del comedero y
   producen a su ritmo, en segundos de reloj — a propósito, ninguna mejora de
   vapor los toca: la escala se consigue construyendo más corrales, nunca con
   gallinas más rápidas. Módulo puro, contratado en tests/vivos.test.mjs. */

export const VIVOS = new Set(['gallinero', 'establo']);

export const PRODUCTO = { gallinero: 'huevo', establo: 'leche' };

/* Un paso de cría de dt segundos. Devuelve true si nació un producto (para
   que el dibujo cuente la historia: la gallina se agacha, aparece el huevo).
   Sin trigo o con el nido lleno no pasa el tiempo del ciclo: parada visible,
   el mismo lenguaje que el humo apagado de las máquinas. */
export function criar(rec, dt, def = CFG.vivo[rec.type]) {
  if (rec.comedero <= 0 || rec.nido >= CFG.nido) return false;
  rec.ciclo += dt;
  if (rec.ciclo < def.tiempo) return false;
  rec.ciclo = 0;
  rec.comedero--;
  rec.nido++;
  return true;
}

/* El estado que enseña la ficha: el diagnóstico es siempre visible. */
export const estadoVivo = (rec) => (rec.nido >= CFG.nido ? 'atascada'
  : rec.comedero > 0 ? 'trabaja' : 'sinMaterial');
