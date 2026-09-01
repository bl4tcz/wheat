import { PALETTE } from '../style/palette.js';
import { DIR_DELTA, dirFromRot, PIEZAS_CINTA } from './cintas.js';
import { RECETAS } from './produccion.js';
import { VIVOS } from './vivos.js';

/* Los cuadros que una pieza va a trabajar, dichos con suelo antes de
   soltarla: entradas en dorado (lo que la máquina come) y salidas en verde
   (lo que da). Es la única explicación de puertos que no exige leer. */

const marca = (farm, i, j, c) => { const n = farm.tileAt(i, j); return n && { i: n.i, j: n.j, c }; };

/* Las bocas de cada pieza según su rotación: por dónde entra (out:false) y
   por dónde sale (out:true). Es la verdad que las flechas de la vista previa
   dibujan — la carreta come por los cuatro lados. */
export function bocas(type, rot) {
  const [oi, oj] = DIR_DELTA[dirFromRot(rot || 0)];
  // el +0 mata los -0 de negar: los contratos comparan deltas exactos
  const izq = [oj + 0, -oi + 0], der = [-oj + 0, oi + 0], atras = [-oi + 0, -oj + 0], frente = [oi, oj];
  if (type === 'cinta' || type === 'harvester' || type === 'huerto') return [{ d: frente, out: true }];
  if (type === 'repartidor') return [{ d: atras, out: false }, { d: izq, out: true }, { d: der, out: true }, { d: frente, out: true }];
  /* Convergencia y corrales comen por sus tres lados: los corrales trigo
     (historia 15), la pastelería sus tres insumos por cualquiera (28) y la
     mesa del Rey lo mismo (historia 33). */
  if (type === 'pasteleria' || type === 'mesa' || VIVOS.has(type)) {
    return [{ d: frente, out: true }, { d: atras, out: false }, { d: izq, out: false }, { d: der, out: false }];
  }
  if (type === 'carreta') return [frente, atras, izq, der].map((d) => ({ d, out: false }));
  if (RECETAS[type] || type === 'granero') return [{ d: frente, out: true }, { d: atras, out: false }];
  return [];
}

export function coverage(farm, at, type, tile, rot) {
  const [oi, oj] = DIR_DELTA[dirFromRot(rot || 0)];
  if (PIEZAS_CINTA.has(type)) {
    const lados = [[oj, -oi], [-oj, oi]];
    const bocas = type === 'cinta' ? [[oi, oj, PALETTE.preview]]
      : [[-oi, -oj, PALETTE.previewWarm], ...lados.map(([a, b]) => [a, b, PALETTE.preview]),
        [oi, oj, PALETTE.preview]];
    return bocas.map(([a, b, c]) => marca(farm, tile.i + a, tile.j + b, c)).filter(Boolean);
  }
  if (type === 'harvester' || type === 'huerto') {
    const list9 = [];
    for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) {
      // el campo del que come, en dorado; el cuadro de salida, en verde
      const m = marca(farm, tile.i + di, tile.j + dj, di === oi && dj === oj ? PALETTE.preview : PALETTE.previewWarm);
      if (m) list9.push(m);
    }
    return list9;
  }
  if (VIVOS.has(type) || type === 'pasteleria' || type === 'mesa') {
    /* salida en verde y las tres bocas en dorado: da igual cuál (los
       corrales comen trigo por las tres; la pastelería y la mesa del Rey,
       sus tres insumos por cualquiera — historias 28 y 33) */
    return [[oi, oj, PALETTE.preview], [-oi, -oj, PALETTE.previewWarm],
      [oj, -oi, PALETTE.previewWarm], [-oj, oi, PALETTE.previewWarm]]
      .map(([a, b, c]) => marca(farm, tile.i + a, tile.j + b, c)).filter(Boolean);
  }
  if (RECETAS[type] || type === 'granero') {
    return [marca(farm, tile.i + oi, tile.j + oj, PALETTE.preview),
      marca(farm, tile.i - oi, tile.j - oj, PALETTE.previewWarm)].filter(Boolean);
  }
  return [];
}
