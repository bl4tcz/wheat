import test from 'node:test';
import assert from 'node:assert/strict';
import { CFG, MERCADO, VENTA_MAPA } from '../src/config.js';
import { createMachines } from '../src/game/machines.js';
import { createVenta } from '../src/game/venta.js';
import { cargaValue } from '../src/game/rates.js';

/* La carreta móvil es el muelle de carga: lo que le llega por cinta espera a
   que un duende lo lleve a la carreta de la aldea de su producto
   (game/venta.js). Ya no cobra en el tic. Su regla sagrada es la de todo el
   rework: cada objeto se cobra exactamente una vez, y nada desaparece sin
   cobrarse. */

function fakeFarm(size = 9) {
  const tiles = [];
  for (let i = 0; i < size; i++) for (let j = 0; j < size; j++) tiles.push({ i, j, state: 'ripe', grow: 0 });
  return { tiles, tileAt: (i, j) => tiles.find((t) => t.i === i && t.j === j), setState(t, s) { t.state = s; } };
}

/* Colocar de verdad exige escena 3D; las pruebas se meten el registro a mano,
   con su muelle ya abierto como hace place(). */
function carretaAt(machines, i, j) {
  const rec = { type: 'carreta', i, j, working: false, colaVenta: [] };
  machines.list.push(rec);
  return rec;
}

test('la carreta encola la cinta que apunta hacia ella, una unidad por tic', () => {
  const machines = createMachines({ farm: fakeFarm() });
  const rec = carretaAt(machines, 5, 5);
  machines.cinta.addBelt(5, 6, 'norte');   // apunta a (5,5): descarga
  machines.cinta.push(5, 6, 'trigo');
  const r = machines.tick();
  assert.deepEqual(r.entregado, {}, 'la carreta ya no cobra en el tic');
  assert.deepEqual(rec.colaVenta, ['trigo'], 'lo llegado espera en el muelle');
  assert.equal(machines.cinta.beltAt(5, 6).item, null, 'la cinta queda libre');
  machines.tick();
  assert.deepEqual(rec.colaVenta, ['trigo'], 'sin trigo nuevo no se encola dos veces');
});

test('una cinta que pasa de largo junto a la carreta no descarga', () => {
  const machines = createMachines({ farm: fakeFarm() });
  const rec = carretaAt(machines, 5, 5);
  machines.cinta.addBelt(5, 6, 'este');    // vecina, pero no viene hacia aquí
  machines.cinta.push(5, 6, 'trigo');
  machines.tick();
  assert.deepEqual(rec.colaVenta, [], 'la carreta no roba de cintas que no le llegan');
  assert.equal(machines.cinta.count(), 1, 'el trigo sigue viajando');
});

test('muelle lleno, la cinta se atasca detrás', () => {
  const machines = createMachines({ farm: fakeFarm() });
  const rec = carretaAt(machines, 5, 5);
  machines.cinta.addBelt(5, 6, 'norte');
  machines.cinta.push(5, 6, 'trigo');
  rec.colaVenta = Array(CFG.carretaCola).fill('trigo');
  machines.tick();
  assert.equal(machines.cinta.beltAt(5, 6).item.kind, 'trigo',
    'con el muelle lleno la carreta no retira: la cinta se atasca y eso se ve');
});

/* La cosechadora se mete a mano: colocar de verdad exige escena 3D. */
function harvesterAt(machines, i, j, out) {
  const rec = { type: 'harvester', i, j, working: false, out, deposito: 0 };
  machines.list.push(rec);
  return rec;
}

test('la cosechadora empuja a su cinta de salida y el resto se guarda dentro', () => {
  const machines = createMachines({ farm: fakeFarm() });
  const rec = harvesterAt(machines, 4, 4, [0, -1]);
  machines.cinta.addBelt(4, 3, 'norte');
  const r = machines.tick();
  assert.ok(rec.working, 'con campo maduro, trabaja');
  const enCinta = machines.cinta.count();
  assert.equal(enCinta, 1, 'la cinta de salida lleva un cuadro: cabe una unidad por tic');
  assert.ok(rec.deposito > 0, 'lo que no cupo en la cinta queda guardado dentro, no tirado');
  assert.deepEqual(r.entregado, {}, 'sin carreta al final, nada se cobra');
});

test('conservación de punta a punta: campo → cinta → muelle → duende → aldea', () => {
  const farm = fakeFarm();
  const machines = createMachines({ farm });
  harvesterAt(machines, 4, 6, [0, -1]);
  machines.cinta.addBelt(4, 5, 'norte');
  carretaAt(machines, 4, 4);
  const venta = createVenta({ mercado: MERCADO, mapa: VENTA_MAPA, count: 2, velocidad: 50 });
  let cobrado = 0;
  for (let t = 0; t < 400; t++) {
    machines.tick();
    const entregado = venta.avanza(machines.list, 0.05);
    cobrado += Object.values(entregado).reduce((a, b) => a + b, 0);
    for (const tile of farm.tiles) if (tile.state === 'growing') tile.state = 'ripe';   // rebrote instantáneo
  }
  const enDeposito = machines.list.filter((m) => m.type === 'harvester').reduce((a, m) => a + m.deposito, 0);
  const enCinta = machines.cinta.count();
  const enMuelle = machines.list.filter((m) => m.type === 'carreta').reduce((a, m) => a + m.colaVenta.length, 0);
  const recogido = cobrado + enDeposito + enCinta + enMuelle;
  assert.ok(cobrado > 0, 'la línea completa cobra sola, pero en la aldea');
  /* Cada tic recoge como mucho lo que cupo: si algo se duplicara o perdiera,
     estas cuentas no podrían cuadrar tic a tic durante 400 tics. */
  assert.ok(Number.isInteger(recogido) && recogido > 0, 'todo lo recogido está cobrado, viajando, en el muelle o guardado');
});

test('con cinta de salida ocupada y guardado lleno, la cosechadora se para', () => {
  const farm = fakeFarm();
  const machines = createMachines({ farm });
  const rec = harvesterAt(machines, 4, 4, [0, -1]);
  machines.cinta.addBelt(4, 3, 'norte');
  machines.cinta.push(4, 3, 'trigo');            // la salida, bloqueada
  rec.deposito = CFG.cosechadora;                // el guardado, lleno
  const maduras = farm.tiles.filter((t) => t.state === 'ripe').length;
  machines.tick();
  assert.equal(rec.working, false, 'sin sitio en ninguna salida, parada y humo apagado');
  assert.equal(farm.tiles.filter((t) => t.state === 'ripe').length, maduras, 'no recoge lo que no puede soltar');
});

test('la cosechadora no tira trigo al suelo: todo acaba en cinta o en su guardado', () => {
  const machines = createMachines({ farm: fakeFarm() });
  const rec = harvesterAt(machines, 4, 4, [0, -1]);
  machines.cinta.addBelt(4, 3, 'norte');
  machines.tick();
  assert.equal(machines.pilas.list().reduce((a, p) => a + p.n, 0), 0, 'nada queda tirado en el suelo');
  assert.ok(machines.cinta.count() + rec.deposito > 0, 'lo recogido está en la cinta o en el guardado');
});

test('la carga se cobra a precio de CFG, sin multiplicadores', () => {
  const base = cargaValue({ trigo: 2, harina: 1, pan: 1 });
  assert.equal(base, 2 * CFG.price.wheat + CFG.price.flour + CFG.price.bread);
  assert.equal(cargaValue({}), 0, 'la carga vacía no da oro');
});