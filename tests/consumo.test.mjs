import test from 'node:test';
import assert from 'node:assert/strict';
import { CFG } from '../src/config.js';
import { consumo } from '../src/game/produccion.js';
import { createMachines } from '../src/game/machines.js';

/* Historia 16: la ficha dice cuánto come la máquina. La regla madre es la
   coherencia — consumo y salida salen de las mismas tarifas, así que en las
   transformadoras uno a uno tienen que decir el mismo número. */

test('molino y panadería comen lo mismo que dan: conversión uno a uno', () => {
  const machines = createMachines({ farm: { tiles: [], tileAt: () => null } });
  for (const type of ['mill', 'bakery']) {
    const rec = { type, i: 5, j: 5 };
    const come = consumo(rec);
    const da = machines.rate(rec);
    assert.equal(come.n, da.n, `${type}: si come distinto de lo que da, un número miente`);
    assert.ok(come.unit.includes('por minuto'), `${type}: el consumo se dice por minuto`);
  }
});

test('los corrales comen trigo a su ritmo de reloj', () => {
  for (const type of ['gallinero', 'establo']) {
    const come = consumo({ type });
    assert.equal(come.n, Math.round(60 / CFG.vivo[type].tiempo * 10) / 10, `${type}: come al ritmo que cría`);
    assert.equal(come.unit, 'trigo por minuto');
  }
});

test('la pastelería declara el ritmo de cada una de sus bocas', () => {
  const come = consumo({ type: 'pasteleria' });
  assert.ok(come.n > 0);
  assert.ok(come.unit.includes('de cada boca'), 'sin decir que es por boca, el jugador sumaría mal');
});

test('las piezas que no comen no enseñan consumo', () => {
  for (const type of ['cinta', 'repartidor', 'harvester', 'granero', 'carreta']) {
    assert.equal(consumo({ type }), null, `${type} no come: la línea de consumo sobra`);
  }
});