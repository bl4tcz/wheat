import { DIR_DELTA } from './cintas.js';
import { VIVOS } from './vivos.js';

/* El aviso de la boca atascada: si una línea dejó ante una boca algo que la
   máquina no come nunca, la ficha lo dice con nombres. Desde la historia 28
   los tres insumos de la pastelería entran por cualquier boca, así que sólo
   queda un caso de atasco mudo: lo que no es insumo (y en los corrales, lo
   que no es trigo). Módulo puro, contratado en tests/aviso-boca.test.mjs. */

const NOMBRE = { pan: 'el pan', leche: 'la leche', huevo: 'el huevo', trigo: 'el trigo', harina: 'la harina', tarta: 'la tarta' };
const nombre = (kind) => NOMBRE[kind] || `el ${kind}`;

/* ¿La celda retiene su objeto PARA esta máquina? Una cinta que sólo pasa de
   largo junto a la boca lo lleva a otra parte: no cuenta. Cuenta la cinta
   que apunta a la máquina y la celda boca del motor (retiene sin dirección). */
function retienePara(cell, di, dj) {
  if (cell.kind === 'boca') return true;
  const [fi, fj] = DIR_DELTA[cell.dir];
  return di + fi === 0 && dj + fj === 0;   // la flecha de la cinta apunta a la máquina
}

export function avisoBoca(machine, beltAt) {
  if (!machine.entradas) return null;
  for (const [di, dj] of Object.values(machine.entradas)) {
    const cell = beltAt(machine.i + di, machine.j + dj);
    if (!cell || !cell.item || !retienePara(cell, di, dj)) continue;
    const espera = cell.item.kind;
    if (VIVOS.has(machine.type)) {
      if (espera === 'trigo') continue;
      return `Ojo: ${nombre(espera)} espera ante el comedero, y los corrales sólo comen trigo.`;
    }
    /* Un insumo que espera es almacén lleno, no error: sin aviso. */
    if (machine.tiene && machine.tiene[espera] !== undefined) continue;
    return `Ojo: ${nombre(espera)} espera en una boca de la pastelería, y ella sólo come pan, leche y huevo.`;
  }
  return null;
}
