import { CFG } from '../config.js';
import { worldXYZ } from '../world/farm.js';
import { SOIL_NAMES } from './definitions.js';
import { sweepRadius, harvestYield, canTill, tillCost } from './rates.js';
import { sfx } from '../audio.js';
import { flash } from '../ui/hud.js';

/* Los gestos manuales del viejo sobre la granja: arar, sembrar, recoger del
   campo o de una pila, y echar o sacar de una cinta. game.js sólo conecta;
   las reglas de cada gesto viven aquí. Devuelven el oro que cambia (arar
   cuesta) para que el estado siga en un solo sitio. */

const LLENO = 'No te cabe más — llévalo a la carreta';

export function createTrabajo({ farm, machines, manos, burst }) {

  /* Recoger de una pila: tantas unidades como quepan en las manos. */
  function pila(t) {
    const p = machines.pilas.at(t.i, t.j);
    if (!p || p.n <= 0) return false;
    const got = machines.pilas.take(p, manos.space());
    if (!got) { flash(LLENO, .9); sfx('low'); return true; }
    manos.add('trigo', got);
    sfx('reap'); flash(`+${got} trigo`, .5);
    burst.spawn(...worldXYZ(t.i, t.j, 0.8), 'reap');
    return true;
  }

  function recoger(t) {
    let got = 0, lleno = false;
    const R = sweepRadius;
    for (let di = -R; di <= R; di++) for (let dj = -R; dj <= R; dj++) {
      const n = farm.tileAt(t.i + di, t.j + dj);
      if (!n || n.state !== 'ripe' || machines.at(n.i, n.j)) continue;
      // la mata entra entera o se queda madura en el campo: nada se pierde
      if (manos.space() < harvestYield) { lleno = true; continue; }
      manos.add('trigo', harvestYield); got += harvestYield;
      farm.setState(n, 'tilled');
      burst.spawn(...worldXYZ(n.i, n.j, 0.8), 'reap');
    }
    if (got) { sfx('reap'); flash(`+${got} trigo`, .5); }
    if (lleno) { flash(LLENO, 1); sfx('low'); }
  }

  function sembrar(t) {
    let n = 0;
    const R = sweepRadius;
    for (let di = -R; di <= R; di++) for (let dj = -R; dj <= R; dj++) {
      const c = farm.tileAt(t.i + di, t.j + dj);
      if (!c || c.state !== 'tilled' || machines.at(c.i, c.j)) continue;
      farm.setState(c, 'growing'); n++;
      burst.spawn(...worldXYZ(c.i, c.j, 0.4), 'till', 0.7);
    }
    if (n) sfx('plant');
  }

  function arar(t, kingTool, coins) {
    if (!canTill(t, kingTool)) { flash(`${SOIL_NAMES[t.hardness]} — te hace falta una herramienta mejor`, 1.1); sfx('low'); return 0; }
    const cost = tillCost(kingTool);
    if (coins < cost) { flash('No te alcanza el oro', .6); sfx('low'); return 0; }
    farm.setState(t, 'tilled'); sfx('till');
    burst.spawn(...worldXYZ(t.i, t.j, 0.45), 'till', 1.2);
    return -cost;
  }

  /* Un clic sobre el cuadro apuntado. Devuelve el oro que cambió de manos. */
  function doWork(t, { kingTool, coins }) {
    if (pila(t)) return 0;
    if (t.state === 'ripe') { recoger(t); return 0; }
    if (t.state === 'tilled') { sembrar(t); return 0; }
    if (t.state === 'untreated') return arar(t, kingTool, coins);
    return 0;
  }

  /* Clic sobre una cinta: si lleva algo se recoge; si no, se le echa una
     unidad de lo que el viejo cargue. Una unidad por clic, como sembrar. */
  function cinta(rec) {
    const belt = machines.cinta.beltAt(rec.i, rec.j);
    if (!belt) return;
    if (belt.item) {
      if (!manos.add(belt.item.kind, 1)) { flash(LLENO, .9); sfx('low'); return; }
      machines.cinta.take(rec.i, rec.j);
      sfx('reap');
      return;
    }
    const kind = manos.takeOne();
    if (!kind) { flash('No llevas nada que echar', .7); sfx('low'); return; }
    machines.cinta.push(rec.i, rec.j, kind);
    sfx('plant');
  }

  /* Clic sobre un granero: con algo encima, lo guardas; con las manos
     vacías, sacas lo que te quepa. El orden de la cola no se toca. */
  function granero(rec) {
    if (manos.total() > 0) {
      let n = 0;
      while (manos.total() > 0 && rec.cola.length < CFG.granero) { rec.cola.push(manos.takeOne()); n++; }
      if (!n) { flash('El granero está lleno', .8); sfx('low'); return; }
      sfx('plant'); flash(`Guardas ${n} en el granero`, .7);
      return;
    }
    if (!rec.cola.length) { flash('El granero está vacío', .7); sfx('low'); return; }
    let n = 0;
    while (rec.cola.length && manos.space() > 0) { manos.add(rec.cola.shift(), 1); n++; }
    sfx('reap'); flash(`+${n} del granero`, .6);
  }

  /* Clic sobre un corral: con trigo encima se alimenta (una unidad, como
     sembrar); si no, se recoge lo puesto. Cada aviso dice qué faltó. */
  function vivo(rec) {
    if (manos.get('trigo') > 0 && rec.comedero < CFG.comedero) {
      manos.takeKind('trigo', 1);
      rec.comedero++;
      sfx('plant');
      return;
    }
    if (rec.nido > 0) {
      if (manos.space() <= 0) { flash(LLENO, .9); sfx('low'); return; }
      const kind = rec.type === 'gallinero' ? 'huevo' : 'leche';
      let n = 0;
      while (rec.nido > 0 && manos.space() > 0) { manos.add(kind, 1); rec.nido--; n++; }
      sfx('reap'); flash(`+${n} de ${kind}`, .6);
      return;
    }
    if (manos.get('trigo') > 0) { flash('El comedero está lleno', .8); sfx('low'); return; }
    flash('Tráeles trigo al comedero', .9); sfx('low');
  }

  /* Clic derecho sobre un cuadro sembrado: se arranca la mata, verde o
     madura, y el cuadro vuelve a arado. La madura no se pierde — va a las
     manos y, si no caben, cae en pila sobre el cuadro; sin sitio en ninguna,
     no se arranca. La verde aún no es trigo: no da nada. Clic derecho sobre
     un cuadro arado: se deshace el arado y vuelve a tierra sin arar — gratis,
     para deshacer un error o reubicar el campo. */
  function arrancar(t) {
    if (t.state === 'tilled') {
      /* Sobre una pila no se des-ara: el trigo tirado quedaría flotando en
         tierra sin arar y se perdería en silencio. */
      const p = machines.pilas.at(t.i, t.j);
      if (p && p.n > 0) return false;
      farm.setState(t, 'untreated');
      sfx('till');
      burst.spawn(...worldXYZ(t.i, t.j, 0.45), 'till', 1.2);
      return true;
    }
    if (t.state !== 'growing' && t.state !== 'ripe') return false;
    if (t.state === 'ripe') {
      const n = harvestYield;
      const pilaAqui = machines.pilas.ensure(t.i, t.j);
      if (manos.space() + machines.pilas.space(pilaAqui) < n) { sfx('low'); return false; }
      const aManos = manos.add('trigo', n);
      if (aManos < n) machines.pilas.add(pilaAqui, n - aManos);
    }
    farm.setState(t, 'tilled');
    sfx('till');
    burst.spawn(...worldXYZ(t.i, t.j, 0.5), 'till', 0.8);
    return true;
  }

  /* Al desarmar cualquier pieza, lo que retuviera (el objeto de una cinta,
     lo que un obrador tenía a medias) vuelve al jugador; si no le cabe, cae
     en pila sobre ese cuadro. Perderlo en silencio rompería la conservación.
     (La pila dibuja trigo aunque caiga harina: se revisará con más productos.) */
  function recuperar(rec) {
    for (const kind of machines.vaciar(rec)) {
      if (!manos.add(kind, 1)) machines.pilas.add(machines.pilas.ensure(rec.i, rec.j), 1);
    }
  }

  return { doWork, cinta, granero, vivo, arrancar, recuperar };
}
