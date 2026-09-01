import test from 'node:test';
import assert from 'node:assert/strict';
import { unlocked } from '../src/game/desbloqueo.js';

/* El taller enseña una máquina cuando ya se puede usar. La cinta y el
   repartidor son la excepción desde la historia 38: salen libres para que el
   tutorial guiado pueda montar la primera línea. El resto sigue su cadena. */

/* count(tipo) simulado: cuántas de ese tipo hay puestas. */
const con = (have) => (type) => have[type] || 0;

test('la cinta y el repartidor están libres desde el inicio', () => {
  const vacio = con({});
  assert.ok(unlocked('cinta', vacio), 'la cinta sale desde la primera partida');
  assert.ok(unlocked('repartidor', vacio), 'el repartidor también');
});

test('la cosechadora, la carreta y la pastelería se ven desde el primer día', () => {
  const vacio = con({});
  for (const t of ['harvester', 'carreta', 'pasteleria']) assert.ok(unlocked(t, vacio), `${t} libre`);
});

test('el resto sigue su cadena de desbloqueo', () => {
  assert.ok(!unlocked('mill', con({})), 'el molino espera a una cosechadora');
  assert.ok(unlocked('mill', con({ harvester: 1 })));
  assert.ok(!unlocked('granero', con({ harvester: 1 })), 'el granero espera a un molino');
  assert.ok(unlocked('granero', con({ mill: 1 })));
  assert.ok(!unlocked('gallinero', con({ mill: 1 })), 'gallinero y establo esperan a una panadería');
  assert.ok(unlocked('establo', con({ bakery: 1 })));
  assert.ok(!unlocked('quesera', con({ bakery: 1 })), 'la quesera espera a un establo');
  assert.ok(unlocked('quesera', con({ establo: 1 })));
  assert.ok(!unlocked('huerto', con({})), 'el huerto espera a la pastelería');
  assert.ok(unlocked('huerto', con({ pasteleria: 1 })));
});
