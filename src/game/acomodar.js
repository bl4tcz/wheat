import { DIR_DELTA, PIEZAS_CINTA } from './cintas.js';

/* La cinta que muere sin continuación pero pasa junto a una boca de entrada
   se acomoda sola: gira hacia la máquina y la alimenta. Sólo giran las
   cintas simples (nunca el repartidor) y sólo cuando su frente no conecta
   con nada — una unión existente jamás se rompe. El giro queda como si lo
   hubiera hecho el jugador: quitar la máquina después no lo deshace. */

/* La rotación de malla que corresponde a cada dirección (inversa de
   dirFromRot: con rotación 0 se apunta al norte). Se exporta sólo para que
   el contrato demuestre la ida y vuelta. */
export const ROT_DE_DIR = { norte: 0, oeste: Math.PI / 2, sur: Math.PI, este: -Math.PI / 2 };

/* ¿La máquina `rec` come por el cuadro (i,j)? Se lee de sus campos: `in` en
   las de una boca, `entradas` en la pastelería; la carreta come por los
   cuatro lados. Las piezas de cinta no cuentan: sus uniones ya las decide
   conexionesDe. */
function bocaEn(rec, i, j) {
  if (!rec || PIEZAS_CINTA.has(rec.type)) return false;
  if (rec.type === 'carreta') return Math.abs(rec.i - i) + Math.abs(rec.j - j) === 1;
  const entradas = rec.entradas ? Object.values(rec.entradas) : rec.in ? [rec.in] : [];
  return entradas.some(([di, dj]) => rec.i + di === i && rec.j + dj === j);
}

/* El giro que le toca a la cinta de (i,j), o null si se queda como está.
   El orden de búsqueda es fijo (este, oeste, sur, norte): con dos bocas
   vecinas gana siempre la misma, para que el acomodo sea reproducible. */
export function giroDe(at, beltAt, i, j) {
  const cell = beltAt(i, j);
  if (!cell || cell.kind !== 'cinta') return null;
  const [di, dj] = DIR_DELTA[cell.dir];
  if (beltAt(i + di, j + dj)) return null;             // sigue en otra pieza
  if (bocaEn(at(i + di, j + dj), i, j)) return null;   // ya alimenta una boca
  for (const dir of Object.keys(DIR_DELTA)) {
    if (dir === cell.dir) continue;
    const [ni, nj] = DIR_DELTA[dir];
    if (bocaEn(at(i + ni, j + nj), i, j)) return dir;
  }
  return null;
}

/* Tras poner o quitar algo en (i,j): la cinta de ese cuadro y sus cuatro
   vecinas se acomodan si les toca. Devuelve los cuadros que giraron, para
   que quien dibuja refresque también sus uniones. */
export function acomodarCintas(at, cinta, i, j) {
  const giradas = [];
  for (const [di, dj] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const gi = i + di, gj = j + dj;
    const dir = giroDe(at, cinta.beltAt, gi, gj);
    if (!dir) continue;
    cinta.girar(gi, gj, dir);
    const rec = at(gi, gj);
    if (rec && rec.mesh) rec.mesh.rotation.y = ROT_DE_DIR[dir];
    giradas.push({ i: gi, j: gj });
  }
  return giradas;
}
