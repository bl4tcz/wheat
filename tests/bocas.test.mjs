import test from 'node:test';
import assert from 'node:assert/strict';
import { bocas } from '../src/game/cobertura.js';
import { machDef } from '../src/game/definitions.js';

/* Las flechas de la vista previa dibujan lo que bocas() declara: si esta
   tabla miente, el jugador coloca máquinas al revés creyendo lo contrario. */

const ESPERADAS = {
  harvester: { total: 1, salidas: 1 },
  cinta: { total: 1, salidas: 1 },
  repartidor: { total: 4, salidas: 3 },
  carreta: { total: 4, salidas: 0 },
  granero: { total: 2, salidas: 1 },
  mill: { total: 2, salidas: 1 },
  bakery: { total: 2, salidas: 1 },
  /* corrales: el trigo entra por los tres lados libres (historia 15) */
  gallinero: { total: 4, salidas: 1 },
  establo: { total: 4, salidas: 1 },
  pasteleria: { total: 4, salidas: 1 },
  /* segundo acto: el huerto como la cosechadora; confitería y quesera como el
     molino; la mesa del Rey como la pastelería (historias 30–33) */
  huerto: { total: 1, salidas: 1 },
  confiteria: { total: 2, salidas: 1 },
  quesera: { total: 2, salidas: 1 },
  mesa: { total: 4, salidas: 1 },
};

test('cada pieza del taller declara sus bocas, y son las que son', () => {
  for (const { type } of machDef) {
    const def = ESPERADAS[type];
    assert.ok(def, `bocas esperadas de ${type} sin declarar en este contrato`);
    const lista = bocas(type, 0);
    assert.equal(lista.length, def.total, `${type}: ${lista.length} bocas, esperaba ${def.total}`);
    assert.equal(lista.filter((b) => b.out).length, def.salidas, `${type}: salidas mal contadas`);
  }
});

test('las bocas giran con la rueda igual que la pieza', () => {
  const salidaCon = (rot) => bocas('mill', rot).find((b) => b.out).d;
  assert.deepEqual(salidaCon(0), [0, -1], 'sin girar, la salida mira al norte');
  assert.deepEqual(salidaCon(Math.PI / 2), [-1, 0], 'un cuarto de vuelta la lleva al oeste');
  assert.deepEqual(salidaCon(Math.PI), [0, 1], 'media vuelta, al sur');
  const entradaCon = (rot) => bocas('mill', rot).find((b) => !b.out).d;
  assert.deepEqual(entradaCon(0), [0, 1], 'la entrada es siempre el lado contrario');
});

test('ninguna boca se pisa con otra de la misma pieza', () => {
  for (const type of Object.keys(ESPERADAS)) {
    const vistas = new Set();
    for (const { d } of bocas(type, 0)) {
      const clave = d.join(',');
      assert.ok(!vistas.has(clave), `${type} declara dos bocas en el mismo lado`);
      vistas.add(clave);
    }
  }
});
