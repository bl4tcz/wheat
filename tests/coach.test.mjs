import test from 'node:test';
import assert from 'node:assert/strict';
import { CFG } from '../src/config.js';
import { COACH_STEPS } from '../src/ui/tutorial-steps.js';
import { stepDone, nextPending } from '../src/ui/coach.js';

/* La guía reactiva (historia 38) avanza sola mirando el estado de la partida.
   Aquí se comprueba la secuencia pura, sin DOM: cada paso se cumple con su
   gesto, la guía nunca retrocede y termina exactamente en el último paso. */

const META = CFG.mach.harvester + CFG.mach.cinta;
const nada = { sown: false, carrying: false, coins: 0, harvester: false, automated: false };

test('cada paso se da por hecho con su gesto', () => {
  assert.ok(!stepDone('sembrar', nada));
  assert.ok(stepDone('sembrar', { ...nada, sown: true }));
  assert.ok(stepDone('recoger', { ...nada, carrying: true }));
  assert.ok(!stepDone('vender', { ...nada, coins: META - 1 }), 'vender pide juntar para máquina y cinta');
  assert.ok(stepDone('vender', { ...nada, coins: META }));
  assert.ok(stepDone('cosechadora', { ...nada, harvester: true }));
  assert.ok(stepDone('cinta', { ...nada, automated: true }));
});

test('la guía sólo avanza, nunca retrocede, y termina en el último paso', () => {
  const casiTodo = { sown: true, carrying: true, coins: META, harvester: true, automated: false };
  assert.equal(nextPending(0, casiTodo), COACH_STEPS.length - 1, 'salta a la cinta, el único pendiente');
  assert.equal(nextPending(3, nada), 3, 'sin cumplir el paso actual, se queda ahí');
  assert.equal(nextPending(0, { ...casiTodo, automated: true }), COACH_STEPS.length, 'todo hecho: la guía termina');
});

test('paso a paso, el índice avanza uno a uno según el jugador cumple', () => {
  let i = 0;
  i = nextPending(i, { ...nada, sown: true }); assert.equal(i, 1);
  i = nextPending(i, { ...nada, carrying: true }); assert.equal(i, 2);
  i = nextPending(i, { ...nada, coins: META }); assert.equal(i, 3);
  i = nextPending(i, { ...nada, coins: META, harvester: true }); assert.equal(i, 4);
  i = nextPending(i, { ...nada, coins: META, harvester: true, automated: true });
  assert.equal(i, COACH_STEPS.length);
});
