import test from 'node:test';
import assert from 'node:assert/strict';
import { CFG } from '../src/config.js';
import { createMachines } from '../src/game/machines.js';

/* El granero amortigua atascos. Sus reglas: capacidad dura, orden de llegada,
   y la conservación de siempre — lo guardado ni se duplica ni se esfuma. */


function fakeFarm(size = 9) {
  const tiles = [];
  for (let i = 0; i < size; i++) for (let j = 0; j < size; j++) tiles.push({ i, j, state: 'untreated', grow: 0 });
  return { tiles, tileAt: (i, j) => tiles.find((t) => t.i === i && t.j === j), setState(t, s) { t.state = s; } };
}

/* Un granero en (5,5) que come del sur y saca al norte. */
function graneroConLinea() {
  const machines = createMachines({ farm: fakeFarm() });
  machines.list.push({ type: 'granero', i: 5, j: 5, working: false, out: [0, -1], in: [0, 1], cola: [] });
  machines.cinta.addBelt(5, 6, 'norte');
  machines.cinta.addBelt(5, 4, 'norte');
  return machines;
}

test('el granero guarda hasta su capacidad y ni una unidad más', () => {
  const machines = graneroConLinea();
  const granero = machines.list[0];
  machines.cinta.push(5, 4, 'tapon');   // salida bloqueada: sólo puede guardar
  let metidos = 0;
  for (let t = 0; t < CFG.granero + 10; t++) {
    if (machines.cinta.push(5, 6, 'trigo')) metidos++;
    machines.tick();
  }
  assert.equal(granero.cola.length, CFG.granero, 'lleno exacto, jamás por encima');
  assert.equal(granero.estado, 'atascada', 'lleno y sin salida: el estado lo dice');
  assert.equal(metidos, CFG.granero + 1, 'lleno el granero, la cinta de entrada se paró (sólo cupo el de la cinta)');
});

test('saca en el orden en que llegó, sin filtrar tipos', () => {
  const machines = graneroConLinea();
  const llegada = ['trigo', 'harina', 'trigo', 'pan'];
  for (const kind of llegada) {
    machines.cinta.push(5, 6, kind);
    machines.tick();
  }
  const salida = [];
  for (let t = 0; t < 10 && salida.length < llegada.length; t++) {
    machines.tick();
    const item = machines.cinta.take(5, 4);
    if (item) salida.push(item.kind);
  }
  assert.deepEqual(salida, llegada, 'primero en entrar, primero en salir');
});

test('conservación entrada → almacén → salida, contada por el HUD', () => {
  const machines = graneroConLinea();
  const granero = machines.list[0];
  let metidos = 0, sacados = 0;
  for (let t = 0; t < 30; t++) {
    if (t % 2 === 0 && machines.cinta.push(5, 6, 'trigo')) metidos++;
    machines.tick();
    if (t % 3 === 0 && machines.cinta.take(5, 4)) sacados++;
  }
  const enCintas = machines.cinta.count();
  assert.equal(metidos, sacados + granero.cola.length + enCintas, 'cada trigo está en un solo sitio');
  assert.equal(machines.contenido().trigo || 0, granero.cola.length, 'el HUD suma lo que de verdad hay');
});

test('vaciar un granero devuelve todo su contenido', () => {
  const machines = graneroConLinea();
  const granero = machines.list[0];
  granero.cola.push('trigo', 'harina', 'trigo');
  const fuera = machines.vaciar(granero);
  assert.deepEqual(fuera, ['trigo', 'harina', 'trigo']);
  assert.equal(granero.cola.length, 0);
  assert.deepEqual(machines.contenido(), {}, 'el HUD queda a cero');
});

test('un granero vacío no inventa objetos', () => {
  const machines = graneroConLinea();
  for (let t = 0; t < 5; t++) machines.tick();
  assert.equal(machines.cinta.count(), 0, 'la cinta de salida va vacía');
});
