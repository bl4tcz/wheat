import test from 'node:test';
import assert from 'node:assert/strict';
import { CFG } from '../src/config.js';
import { tickLen, growTime, millRate, bakeRate, pasteleriaRate, harvestRate, MATAS_POR_COSECHADORA } from '../src/game/rates.js';
import { consumo } from '../src/game/produccion.js';
import { createMachines } from '../src/game/machines.js';

/* El rework de ratios: cada ritmo que enseña la ficha es par, sale de su
   fórmula real (nunca de un número inventado) y respeta la cadena eficiente —
   una cosechadora da para 3 molinos, un molino para 2 panaderías. Si un
   rebalanceo futuro rompe esto, el contrato lo caza en `npm test`. */

const par = (n) => Number.isInteger(n) && n % 2 === 0;

test('la cadena eficiente es exacta: 1 cosechadora → 3 molinos → 6 panaderías', () => {
  assert.equal(harvestRate, 3 * millRate, 'una cosechadora alimenta exactamente 3 molinos');
  assert.equal(millRate, 2 * bakeRate, 'un molino alimenta exactamente 2 panaderías');
  assert.equal(harvestRate, 6 * bakeRate, 'de una cosechadora salen 6 panaderías');
});

test('la cosechadora siega 8 matas, no 9: su cinta de salida ocupa un cuadro', () => {
  assert.equal(MATAS_POR_COSECHADORA, 8);
  assert.equal(harvestRate, Math.round(MATAS_POR_COSECHADORA * 60 / growTime));
});

test('todo ritmo mostrado en la ficha es par y sale de la fórmula real', () => {
  const machines = createMachines({ farm: { tiles: [], tileAt: () => null } });
  for (const type of ['cinta', 'repartidor']) {
    const r = machines.rate({ type });
    assert.equal(r.n, Math.round(60 / tickLen), `${type}: su tope es la cinta`);
    assert.ok(par(r.n), `${type}: ${r.n} tiene que ser par`);
  }
  for (const type of ['mill', 'bakery']) {
    const r = machines.rate({ type });
    const come = consumo({ type });
    assert.equal(r.n, come.n, `${type}: come lo mismo que da`);
    assert.ok(par(r.n), `${type}: ${r.n} tiene que ser par`);
  }
  const tartas = machines.rate({ type: 'pasteleria' });
  assert.equal(tartas.n, pasteleriaRate);
  assert.equal(consumo({ type: 'pasteleria' }).n, pasteleriaRate, 'la pastelería come lo mismo que hornea');
  for (const type of ['gallinero', 'establo']) {
    const come = consumo({ type });
    assert.equal(come.n, Math.round(60 / CFG.vivo[type].tiempo * 10) / 10, `${type}: come al ritmo que cría`);
    assert.ok(par(come.n), `${type}: ${come.n} tiene que ser par`);
  }
  assert.ok(par(harvestRate), `cosechadora: ${harvestRate} tiene que ser par`);
});

test('los corrales crían al mismo paso: 2 por minuto', () => {
  assert.equal(CFG.vivo.gallinero.tiempo, 30);
  assert.equal(CFG.vivo.establo.tiempo, 30);
  assert.equal(Math.round(60 / CFG.vivo.gallinero.tiempo), 2);
});